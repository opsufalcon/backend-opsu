import { HttpStatus, Injectable } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { StudentEntity } from './entities/student.entity';
import { Repository, UpdateResult } from 'typeorm';
import { ApiAllResponse, ApiOneResponse } from '../common/interfaces/api-response.interface';
import { ManagerError } from '../common/errors/manager.error';
import { PaginationDto } from '../common/dtos/pagination/pagination.dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(StudentEntity)
    private readonly studentRepository: Repository<StudentEntity>,
  ) {}

  async create(
    createStudentDto: CreateStudentDto,
  ): Promise<ApiOneResponse<StudentEntity>> {
    try {
      const student = await this.studentRepository.save(createStudentDto);
      if (!student) {
        throw new ManagerError({
          type: 'CONFLICT',
          message: 'student not created!',
        });
      }
      return {
        status: {
          statusMsg: 'CREATED',
          statusCode: HttpStatus.CREATED,
          error: null,
        },
        data: student,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw ManagerError.createSignatureError(error.message);
      }
    }
  }

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<ApiAllResponse<StudentEntity>> {
    const { limit, page } = paginationDto;
    const skip = (page - 1) * limit;
    try {
      const [total, data] = await Promise.all([
        this.studentRepository.count({ where: { isActive: true } }),
        this.studentRepository.find({
          where: { isActive: true },
          take: limit,
          skip: skip,
        }),
      ]);

      const lastPage = Math.ceil(total / limit);

      const students = data.map((student) => {
        const {password, ...rest} = student
        return rest
      })

      return {
        status: {
          statusMsg: 'OK',
          statusCode: HttpStatus.OK,
          error: null,
        },
        meta: {
          page,
          limit,
          lastPage,
          total,
        },
        data: students,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw ManagerError.createSignatureError(error.message);
      }
    }
  }

  async findOne(id: string): Promise<ApiOneResponse<StudentEntity>> {
    try {
      const findstudent = await this.studentRepository.findOne({
        where: { id: id, isActive: true },
      });
      if (!findstudent) {
        throw new ManagerError({
          type: 'NOT_FOUND',
          message: 'student not found',
        });
      }

      const {password, ...student} = findstudent

      return {
        status: {
          statusMsg: 'OK',
          statusCode: HttpStatus.OK,
          error: null,
        },
        data: student,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw ManagerError.createSignatureError(error.message);
      }
    }
  }

  async update(
    id: string,
    updateStudentDto: UpdateStudentDto,
  ): Promise<ApiOneResponse<UpdateResult>> {
    try {
      const student = await this.studentRepository.update(
        { id, isActive: true },
        updateStudentDto,
      );
      if (student.affected === 0) {
        throw new ManagerError({
          type: 'NOT_FOUND',
          message: 'student not found',
        });
      }

      return {
        status: {
          statusMsg: 'OK',
          statusCode: HttpStatus.OK,
          error: null,
        },
        data: student,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw ManagerError.createSignatureError(error.message);
      }
    }
  }

  async remove(id: string): Promise<ApiOneResponse<UpdateResult>> {
    try {
      const student = await this.studentRepository.update(
        { id, isActive: true },
        { isActive: false },
      );
      if (student.affected === 0) {
        throw new ManagerError({
          type: 'NOT_FOUND',
          message: 'student not found',
        });
      }

      return {
        status: {
          statusMsg: 'OK',
          statusCode: HttpStatus.OK,
          error: null,
        },
        data: student,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw ManagerError.createSignatureError(error.message);
      }
    }
  }

  async findOneByEmail(email: string): Promise<StudentEntity> {
    try {
      const student = await this.studentRepository.findOne({
        where: { email, isActive: true },
      });
      if (!student) {
        throw new ManagerError({
          type: 'NOT_FOUND',
          message: 'student not found',
        });
      }
      return student;
    } catch (error) {
      if (error instanceof Error) {
        throw ManagerError.createSignatureError(error.message);
      }
    }
  }
}
