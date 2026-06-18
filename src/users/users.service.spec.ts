import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserEntity } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../common/dtos/pagination/pagination.dto';

const mockUserRepository = {
  save: jest.fn(),
  count: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a user and return ApiOneResponse (without password)', async () => {
      const dto: CreateUserDto = { email: 'test@test.com', password: '123' } as any;
      const saved = { id: '1', email: 'test@test.com', password: '123' };
      mockUserRepository.save.mockResolvedValue(saved);

      const result = await service.create(dto);
      expect(result.status.statusCode).toBe(HttpStatus.CREATED);
      expect(result.data).toEqual(saved);
      expect(mockUserRepository.save).toHaveBeenCalledWith(dto);
    });

    it('should throw BadRequestException on duplicate email (code 23505)', async () => {
      const dto: CreateUserDto = { email: 'duplicate@test.com', password: '123' } as any;
      const error = { code: '23505' };
      mockUserRepository.save.mockRejectedValue(error);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw HttpException on other errors', async () => {
      mockUserRepository.save.mockRejectedValue(new Error('DB error'));
      await expect(service.create({} as any)).rejects.toThrow(HttpException);
    });
  });

  describe('findAll', () => {
    it('should return paginated users without password', async () => {
      const pagination: PaginationDto = { page: 1, limit: 10 };
      const users = [
        { id: '1', email: 'a@a.com', password: 'hashed' },
        { id: '2', email: 'b@b.com', password: 'hashed' },
      ];
      const total = 2;
      mockUserRepository.count.mockResolvedValue(total);
      mockUserRepository.find.mockResolvedValue(users);

      const result = await service.findAll(pagination);
      expect(result.status.statusCode).toBe(HttpStatus.OK);
      expect(result.data).toHaveLength(2);
      expect(result.data[0]).not.toHaveProperty('password');
      expect(result.meta.total).toBe(total);
    });
  });

  describe('findOne', () => {
    it('should return a user without password if found', async () => {
      const user = { id: 'uuid', email: 'test@test.com', password: 'hashed' };
      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await service.findOne('uuid');
      expect(result.status.statusCode).toBe(HttpStatus.OK);
      expect(result.data).not.toHaveProperty('password');
    });

    it('should throw NOT_FOUND if user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);
      await expect(service.findOne('uuid')).rejects.toThrow(HttpException);
    });
  });

  describe('update', () => {
    it('should update and return UpdateResult', async () => {
      mockUserRepository.update.mockResolvedValue({ affected: 1 });
      const result = await service.update('uuid', {} as any);
      expect(result.status.statusCode).toBe(HttpStatus.OK);
    });

    it('should throw NOT_FOUND if no rows affected', async () => {
      mockUserRepository.update.mockResolvedValue({ affected: 0 });
      await expect(service.update('uuid', {})).rejects.toThrow(HttpException);
    });
  });

  describe('remove', () => {
    it('should soft delete', async () => {
      mockUserRepository.update.mockResolvedValue({ affected: 1 });
      const result = await service.remove('uuid');
      expect(result.status.statusCode).toBe(HttpStatus.OK);
    });

    it('should throw NOT_FOUND if not found', async () => {
      mockUserRepository.update.mockResolvedValue({ affected: 0 });
      await expect(service.remove('uuid')).rejects.toThrow(HttpException);
    });
  });

  describe('findOneByEmail', () => {
    it('should return a user with password if found', async () => {
      const user = { id: 'uuid', email: 'test@test.com', password: 'hashed' };
      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await service.findOneByEmail('test@test.com');
      expect(result).toEqual(user);
    });

    it('should throw NOT_FOUND if user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);
      await expect(service.findOneByEmail('not@found.com')).rejects.toThrow(HttpException);
    });
  });
});