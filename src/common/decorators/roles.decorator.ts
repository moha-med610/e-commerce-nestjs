import { SetMetadata } from '@nestjs/common';
import { Roles } from '../enums/Roles.enum';

export const ROLES_KEY = 'roles';
export const roles = (...roles: Roles[]) => SetMetadata('roles', roles);
