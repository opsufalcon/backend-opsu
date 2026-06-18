import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, HttpException } from '@nestjs/common'; 
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from './auth.guard';
import { UsersService } from '../../users/users.service';
import { ManagerError } from '../../common/errors/manager.error';
import { Request } from 'express';

const mockJwtService = {
  verifyAsync: jest.fn(),
};

const mockUsersService = {
  findOne: jest.fn(),
};

describe('AuthGuard', () => {
  let guard: AuthGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthGuard,
        { provide: JwtService, useValue: mockJwtService },
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    guard = module.get<AuthGuard>(AuthGuard);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const createMockExecutionContext = (headers: any = {}): ExecutionContext => {
    const request = { headers, ...headers } as Request;
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as ExecutionContext;
  };

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    it('should throw Unauthorized if no token is provided', async () => {
      const context = createMockExecutionContext({ authorization: undefined });
      await expect(guard.canActivate(context)).rejects.toThrow(ManagerError);
      expect(mockJwtService.verifyAsync).not.toHaveBeenCalled();
    });

    it('should throw Unauthorized if token format is invalid (not Bearer)', async () => {
      const context = createMockExecutionContext({
        authorization: 'Basic token',
      });
      await expect(guard.canActivate(context)).rejects.toThrow(ManagerError);
      expect(mockJwtService.verifyAsync).not.toHaveBeenCalled();
    });

    it('should throw Unauthorized if token verification fails', async () => {
      const context = createMockExecutionContext({
        authorization: 'Bearer invalid-token',
      });
      mockJwtService.verifyAsync.mockRejectedValue(new Error('Invalid token'));

      await expect(guard.canActivate(context)).rejects.toThrow(HttpException);
      expect(mockJwtService.verifyAsync).toHaveBeenCalledWith('invalid-token', {
        secret: process.env.JWT_SECRET,
      });
      expect(mockUsersService.findOne).not.toHaveBeenCalled();
    });

    it('should throw Unauthorized if token payload has no id', async () => {
      const context = createMockExecutionContext({
        authorization: 'Bearer token-without-id',
      });
      mockJwtService.verifyAsync.mockResolvedValue({ email: 'test@test.com' });

      await expect(guard.canActivate(context)).rejects.toThrow(HttpException);
      expect(mockUsersService.findOne).not.toHaveBeenCalled();
    });

    it('should throw Unauthorized if user does not exist', async () => {
      const context = createMockExecutionContext({
        authorization: 'Bearer valid-token',
      });
      const payload = { id: 'user-id', email: 'test@test.com' };
      mockJwtService.verifyAsync.mockResolvedValue(payload);
      mockUsersService.findOne.mockResolvedValue(null);

      await expect(guard.canActivate(context)).rejects.toThrow(HttpException);
      expect(mockUsersService.findOne).toHaveBeenCalledWith('user-id');
    });

    it('should return true and attach user to request if everything is valid', async () => {
      const context = createMockExecutionContext({
        authorization: 'Bearer valid-token',
      });
      const payload = { id: 'user-id', email: 'test@test.com', role: 'USER' };
      const userResponse = { data: { id: 'user-id', email: 'test@test.com' } };
      mockJwtService.verifyAsync.mockResolvedValue(payload);
      mockUsersService.findOne.mockResolvedValue(userResponse);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      const request = context.switchToHttp().getRequest();
      expect(request['user']).toEqual(payload);
      expect(mockJwtService.verifyAsync).toHaveBeenCalledWith('valid-token', {
        secret: process.env.JWT_SECRET,
      });
      expect(mockUsersService.findOne).toHaveBeenCalledWith('user-id');
    });

    it('should catch and rethrow errors using ManagerError.createSignatureError', async () => {
      const context = createMockExecutionContext({
        authorization: 'Bearer valid-token',
      });
      const error = new Error('Some DB error');
      mockJwtService.verifyAsync.mockResolvedValue({ id: 'user-id' });
      mockUsersService.findOne.mockRejectedValue(error);

      const spyCreate = jest.spyOn(ManagerError, 'createSignatureError');
      spyCreate.mockImplementation((msg) => new HttpException(msg, 500));

      await expect(guard.canActivate(context)).rejects.toThrow(HttpException);
      expect(spyCreate).toHaveBeenCalledWith('Some DB error');
      spyCreate.mockRestore();
    });
  });
});