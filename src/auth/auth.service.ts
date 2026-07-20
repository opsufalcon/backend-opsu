import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { CreateAuthDto } from './dto/create-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { UsersService } from '../users/users.service';
import { ManagerError } from './../common/errors/manager.error';
import { OmitPassword } from '../common/types/users/omit-password.user';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async comparePassword(passwordPlain: string, passwordHash: string): Promise<boolean> {
    return await bcrypt.compare(passwordPlain, passwordHash);
  }

  register(createAuthDto: CreateAuthDto) {
    return 'This action adds a new auth';
  }

  async login(
    loginAuthDto: LoginAuthDto,
  ): Promise<{ user: OmitPassword; token: string }> {
    const { email, password } = loginAuthDto;
    try {
      const user = await this.usersService.findOneByEmail(email);

      const comparedPasswords = await this.comparePassword(password, user.password)

      if (!comparedPasswords) {
        throw new ManagerError({
          type: 'BAD_REQUEST',
          message: 'Credencials not valid!',
        });
      }
      const { password: destructuring, ...rest } = user;
      const token = this.jwtService.sign(rest, {
        secret: process.env.JWT_SECRET,
      });
      if (!token) {
        throw new ManagerError({
          type: 'INTERNAL_SERVER_ERROR',
          message: 'Internal server error',
        });
      }
      return { user: rest, token };
    } catch (error) {
      if (error instanceof Error) {
        throw ManagerError.createSignatureError(error.message);
      }
    }
  }
}
