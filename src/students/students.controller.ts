import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, Query } from '@nestjs/common';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { ApiResponseCreated } from '../common/decorators/api-response-created.decorator';
import { ApiResponseFindAll } from '../common/decorators/api-response-find-all.decorator';
import { PaginationDto } from '../common/dtos/pagination/pagination.dto';
import { ApiResponseFindOne } from '../common/decorators/api-response-find-one.decorator';
import { ApiResponseUpdated } from '../common/decorators/api-response-updated.decorator';
import { ApiResponseDeleted } from '../common/decorators/api-response-deleted.decorator';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) { }

  @Post()
  @ApiResponseCreated(CreateStudentDto, 'students')
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  @ApiResponseFindAll('students')
  findAll(@Query() paginationDto: PaginationDto) {
    return this.studentsService.findAll(paginationDto);
  }

  @Get(':id')
  @ApiResponseFindOne('students')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.studentsService.findOne(id);
  }

  @Patch(':id')
  @ApiResponseUpdated(UpdateStudentDto, 'students')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Delete(':id')
  @ApiResponseDeleted('students')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.studentsService.remove(id);
  }
}
