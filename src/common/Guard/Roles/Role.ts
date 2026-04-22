import { SetMetadata } from '@nestjs/common';
export const ROLES = 'ROLEWEBNEW';
export const Roles = (...roles: string[]) => SetMetadata(ROLES, roles);
