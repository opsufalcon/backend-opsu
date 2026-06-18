import { applyDecorators } from '@nestjs/common';
import {  ApiOperation, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiInternalServerErrorResponse, ApiParam } from '@nestjs/swagger';

export function ApiResponseDeleted( nameModule:string ) {
  return applyDecorators(
    ApiOperation({summary: `This  method delete one ${nameModule}`}),
    ApiOkResponse({
      description: "OK",
    }),
    ApiBadRequestResponse({description: "Bad Request"}),
    ApiUnauthorizedResponse({description: "Unauthorized"}),
    ApiInternalServerErrorResponse({description: "Internal Server Error"}),
    ApiParam({name: 'id', type: 'string', example: "id"}),
  );
}