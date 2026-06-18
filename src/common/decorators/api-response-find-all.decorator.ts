import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiInternalServerErrorResponse } from '@nestjs/swagger';

export function ApiResponseFindAll( nameModule:string ) {
  return applyDecorators(
    ApiOperation({summary: `This  method response all ${nameModule}`}),
    ApiOkResponse({
      description: "OK",
    }),
    ApiBadRequestResponse({description: "Bad Request"}),
    ApiUnauthorizedResponse({description: "Unauthorized"}),
    ApiInternalServerErrorResponse({description: "Internal Server Error"}),
  );
}