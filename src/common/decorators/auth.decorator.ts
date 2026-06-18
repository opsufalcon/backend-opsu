import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import { ROLES_KEY } from "../constants/keys-roles.constant";
import { ApiBearerAuth, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { UserRole } from "../enums/user-role.enum";
import { AuthGuard } from "../../auth/guards/auth.guard";
import { RoleGuard } from "../../auth/guards/role.guard";

export function Auth(...roles: Array<keyof typeof UserRole>) {
  return applyDecorators(
    SetMetadata(ROLES_KEY, roles),
    UseGuards(AuthGuard, RoleGuard),
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Unauthorized' }),
  );
}