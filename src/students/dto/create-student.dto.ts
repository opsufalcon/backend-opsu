import { IsNotEmpty, IsString } from "class-validator";

export class CreateStudentDto {
    
    @IsString()
    @IsNotEmpty()
    firstName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsString()
    @IsNotEmpty()
    dni: string;

    @IsString()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;

    @IsString()
    @IsNotEmpty()
    firstQuestion: string;

    @IsString()
    @IsNotEmpty()
    twoQuestion: string;

    @IsString()
    @IsNotEmpty()
    threeQuestion: string;

    @IsString()
    @IsNotEmpty()
    firstQuestionResponse: string;

    @IsString()
    @IsNotEmpty()
    twoQuestionResponse: string;

    @IsString()
    @IsNotEmpty()
    threeQuestionResponse: string;
}
