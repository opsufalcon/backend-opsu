import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiOkResponse, ApiBadRequestResponse, ApiUnauthorizedResponse, ApiInternalServerErrorResponse, ApiParam } from '@nestjs/swagger';

export function ApiResponseFindOne( nameModule:string ) {
  return applyDecorators(
    ApiOperation({summary: `This  method response all ${nameModule}`}),
    ApiOkResponse({
      description: "OK",
    }),
    ApiBadRequestResponse({description: "Bad Request"}),
    ApiUnauthorizedResponse({description: "Unauthorized"}),
    ApiInternalServerErrorResponse({description: "Internal Server Error"}),
    ApiParam({name: 'id', type: 'string', example: "XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"})
  );
}