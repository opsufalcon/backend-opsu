import { SetMetadata } from '@nestjs/common';
import { USER_KEY } from '../../common/constants/keys-roles.constant';
import { UserRole } from '../../common/enums/user-role.enum';

export const UserAccess = () => SetMetadata(USER_KEY, UserRole.ANALYST);
