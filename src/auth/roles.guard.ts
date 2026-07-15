import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Ambil metadata role yang dikirim dari dekorator @Roles()
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Jika endpoint gak dikasih proteksi @Roles, loloskan/izinkan akses
    if (!requiredRoles) {
      return true;
    }

    // 2. Ambil data user yang disuntikkan dari JwtAuthGuard sebelumnya
    const { user } = context.switchToHttp().getRequest();

    if (!user || !user.role) {
      throw new ForbiddenException('Akses ditolak, info role tidak ditemukan');
    }

    // 3. Validasi apakah role si user ada di dalam daftar role yang diizinkan
    const hasRole = requiredRoles.some(
      (role) => user.role.toUpperCase() === role.toUpperCase(),
    );

    if (!hasRole) {
      throw new ForbiddenException(
        'Anda tidak memiliki hak akses untuk halaman ini',
      );
    }

    return true;
  }
}
