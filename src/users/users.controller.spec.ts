import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from '../common/dtos/pagination/pagination.dto';

const mockUsersService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.create', async () => {
      const dto: CreateUserDto = { email: 'test@test.com', password: '123' } as any;
      const expected = { data: { id: '1', ...dto } };
      mockUsersService.create.mockResolvedValue(expected);
      const result = await controller.create(dto);
      expect(result).toEqual(expected);
      expect(mockUsersService.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should call service.findAll with pagination', async () => {
      const pagination: PaginationDto = { page: 1, limit: 10 };
      const expected = { data: [], meta: {} };
      mockUsersService.findAll.mockResolvedValue(expected);
      const result = await controller.findAll(pagination);
      expect(result).toEqual(expected);
      expect(mockUsersService.findAll).toHaveBeenCalledWith(pagination);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne', async () => {
      const id = 'uuid';
      const expected = { data: { id } };
      mockUsersService.findOne.mockResolvedValue(expected);
      const result = await controller.findOne(id);
      expect(result).toEqual(expected);
      expect(mockUsersService.findOne).toHaveBeenCalledWith(id);
    });
  });

  describe('update', () => {
    it('should call service.update', async () => {
      const id = 'uuid';
      const dto: UpdateUserDto = { email: 'updated@test.com' };
      const expected = { data: {} };
      mockUsersService.update.mockResolvedValue(expected);
      const result = await controller.update(id, dto);
      expect(result).toEqual(expected);
      expect(mockUsersService.update).toHaveBeenCalledWith(id, dto);
    });
  });

  describe('remove', () => {
    it('should call service.remove', async () => {
      const id = 'uuid';
      const expected = { data: {} };
      mockUsersService.remove.mockResolvedValue(expected);
      const result = await controller.remove(id);
      expect(result).toEqual(expected);
      expect(mockUsersService.remove).toHaveBeenCalledWith(id);
    });
  });
});