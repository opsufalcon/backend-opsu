import { Column, Entity } from "typeorm";
import { BaseEntity } from "../../common/config/base.entity";

@Entity("students")
export class StudentEntity extends BaseEntity{

        @Column({type: "varchar"})
        firstName: string;
    
        @Column({type: "varchar"})
        lastName: string;
    
        @Column({type: "varchar", unique: true})
        dni: string;
    
        @Column({type: "varchar", unique: true})
        email: string;
    
        @Column({type: "varchar"})
        password?: string;
    
        @Column({type: "varchar"})
        firstQuestion: string;
    
        @Column({type: "varchar"})
        twoQuestion: string;
    
        @Column({type: "varchar"})
        threeQuestion: string;
    
        @Column({type: "varchar"})
        firstQuestionResponse: string;
    
        @Column({type: "varchar"})
        twoQuestionResponse: string;
    
        @Column({type: "varchar"})
        threeQuestionResponse: string;
}
