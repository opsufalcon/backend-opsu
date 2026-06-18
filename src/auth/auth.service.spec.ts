import { Test, TestingModule } from '@nestjs/testing';
import { HttpException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { ManagerError } from '../common/errors/manager.error';
import { LoginAuthDto } from './dto/login-auth.dto';

const mockUsersService = {
  findOneByEmail: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should return a fixed message', () => {
      const result = service.register({} as any);
      expect(result).toBe('This action adds a new auth');
    });
  });

  describe('login', () => {
    const loginDto: LoginAuthDto = {
      email: 'test@test.com',
      password: 'secret123',
    };

    const userFromDb = {
      id: 'user-id',
      email: 'test@test.com',
      password: 'secret123',
      role: 'USER',
      name: 'Test',
    };

    it('should return user (without password) and token on success', async () => {
      mockUsersService.findOneByEmail.mockResolvedValue(userFromDb);
      mockJwtService.sign.mockReturnValue('jwt-token');

      const result = await service.login(loginDto);

      expect(mockUsersService.findOneByEmail).toHaveBeenCalledWith(loginDto.email);
      expect(mockJwtService.sign).toHaveBeenCalledWith(
        { id: userFromDb.id, email: userFromDb.email, role: userFromDb.role, name: userFromDb.name },
        { secret: process.env.JWT_SECRET },
      );
      expect(result).toEqual({
        user: { id: userFromDb.id, email: userFromDb.email, role: userFromDb.role, name: userFromDb.name },
        token: 'jwt-token',
      });
    });

    it('should throw BAD_REQUEST if password does not match', async () => {
      const wrongPasswordDto = { ...loginDto, password: 'wrong' };
      mockUsersService.findOneByEmail.mockResolvedValue(userFromDb);

      await expect(service.login(wrongPasswordDto)).rejects.toThrow(HttpException);
      try {
        await service.login(wrongPasswordDto);
      } catch (error) {
        if (error instanceof ManagerError) {
        expect(error.name).toBe(400);
        expect(error.message).toContain('Credencials not valid!');
        }
      }
    });

    it('should throw INTERNAL_SERVER_ERROR if token generation fails', async () => {
      mockUsersService.findOneByEmail.mockResolvedValue(userFromDb);
      mockJwtService.sign.mockReturnValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(HttpException);
      try {
        await service.login(loginDto);
      } catch (error) {
        if (error instanceof ManagerError) {
          expect(error.name).toBe(500);
        expect(error.message).toContain('Internal server error');
        }
      }
    });

    it('should catch any error and rethrow using ManagerError.createSignatureError', async () => {
      const error = new Error('DB connection lost');
      mockUsersService.findOneByEmail.mockRejectedValue(error);

      const spyCreate = jest.spyOn(ManagerError, 'createSignatureError');
      spyCreate.mockImplementation((msg) => new HttpException(msg, 500));

      await expect(service.login(loginDto)).rejects.toThrow(HttpException);
      expect(spyCreate).toHaveBeenCalledWith('DB connection lost');
      spyCreate.mockRestore();
    });
  });
});