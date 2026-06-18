import { MigrationInterface, QueryRunner } from "typeorm";

export class StudentsModule1781744065880 implements MigrationInterface {
    name = 'StudentsModule1781744065880'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "students" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "is_active" boolean NOT NULL DEFAULT true, "first_name" character varying NOT NULL, "last_name" character varying NOT NULL, "dni" character varying NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, "first_question" character varying NOT NULL, "two_question" character varying NOT NULL, "three_question" character varying NOT NULL, "first_question_response" character varying NOT NULL, "two_question_response" character varying NOT NULL, "three_question_response" character varying NOT NULL, CONSTRAINT "UQ_4ce3343f7e45c490e31b9412f6f" UNIQUE ("dni"), CONSTRAINT "UQ_25985d58c714a4a427ced57507b" UNIQUE ("email"), CONSTRAINT "PK_7d7f07271ad4ce999880713f05e" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "students"`);
    }

}
