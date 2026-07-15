import { SetMetadata } from '@nestjs/common';

// Key metadata yang akan dibaca oleh Guard
export const ROLES_KEY = 'roles';

// Decorator custom untuk dipasang di endpoint controller (contoh: @Roles('ADMIN'))
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
