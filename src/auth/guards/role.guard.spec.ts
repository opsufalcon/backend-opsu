import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, HttpException } from '@nestjs/common'; 
import { Reflector } from '@nestjs/core';
import { RoleGuard } from './role.guard';
import { UserRole } from '../../common/enums/user-role.enum';
import { ADMIN_KEY, PUBLIC_KEY, ROLES_KEY } from '../../common/constants/keys-roles.constant';

const mockReflector = {
  get: jest.fn(),
};

describe('RoleGuard', () => {
  let guard: RoleGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleGuard,
        { provide: Reflector, useValue: mockReflector },
      ],
    }).compile();

    guard = module.get<RoleGuard>(RoleGuard);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const createMockContext = (user: any = { role: UserRole.ANALYST }, handler: any = {}) => {
    const request = { user } as any;
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
      getHandler: () => handler,
    } as ExecutionContext;
  };

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    it('should return true if route is public', async () => {
      const context = createMockContext();
      mockReflector.get.mockImplementation((key) => {
        if (key === PUBLIC_KEY) return true;
        return undefined;
      });

      const result = await guard.canActivate(context);
      expect(result).toBe(true);
      expect(mockReflector.get).toHaveBeenCalledWith(PUBLIC_KEY, context.getHandler());
    });

    it('should return true if user role matches ADMIN_KEY and no ROLES_KEY defined', async () => {
      const context = createMockContext({ role: UserRole.ADMIN });
      mockReflector.get.mockImplementation((key) => {
        if (key === ADMIN_KEY) return UserRole.ADMIN;
        if (key === ROLES_KEY) return undefined;
        return undefined;
      });

      const result = await guard.canActivate(context);
      expect(result).toBe(true);
    });

    it('should throw Unauthorized if user role does not match ADMIN_KEY and no ROLES_KEY defined', async () => {
      const context = createMockContext({ role: UserRole.ANALYST });
      mockReflector.get.mockImplementation((key) => {
        if (key === ADMIN_KEY) return UserRole.ADMIN;
        if (key === ROLES_KEY) return undefined;
        return undefined;
      });

      await expect(guard.canActivate(context)).rejects.toThrow(HttpException);
    });

    it('should return true if user is ADMIN (overrides roles list)', async () => {
      const context = createMockContext({ role: UserRole.ADMIN });
      mockReflector.get.mockImplementation((key) => {
        if (key === ROLES_KEY) return [UserRole.ANALYST];
        return undefined;
      });

      const result = await guard.canActivate(context);
      expect(result).toBe(true);
    });

    it('should return true if user role is included in ROLES_KEY', async () => {
      const context = createMockContext({ role: UserRole.ANALYST });
      mockReflector.get.mockImplementation((key) => {
        if (key === ROLES_KEY) return [UserRole.ANALYST, UserRole.ADMIN];
        return undefined;
      });

      const result = await guard.canActivate(context);
      expect(result).toBe(true);
    });

    it('should throw Unauthorized if user role is not included in ROLES_KEY', async () => {
      const context = createMockContext({ role: UserRole.ANALYST });
      mockReflector.get.mockImplementation((key) => {
        if (key === ROLES_KEY) return [UserRole.ADMIN]; 
        return undefined;
      });

      await expect(guard.canActivate(context)).rejects.toThrow(HttpException);
    });

  });
});