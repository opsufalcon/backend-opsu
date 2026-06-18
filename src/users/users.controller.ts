import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseUUIDPipe, } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from './../common/dtos/pagination/pagination.dto';
import { ApiResponseCreated } from '../common/decorators/api-response-created.decorator';
import { Auth } from '../common/decorators/auth.decorator';
import { ApiResponseFindAll } from '../common/decorators/api-response-find-all.decorator';
import { ApiResponseFindOne } from '../common/decorators/api-response-find-one.decorator';
import { ApiResponseUpdated } from '../common/decorators/api-response-updated.decorator';
import { ApiResponseDeleted } from '../common/decorators/api-response-deleted.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post()
  @ApiResponseCreated(CreateUserDto, 'users')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiResponseFindAll('users')
  findAll(@Query() paginationDto: PaginationDto) {
    return this.usersService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiResponseFindOne('users')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiResponseUpdated(UpdateUserDto, 'users')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiResponseDeleted('users')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }
}
