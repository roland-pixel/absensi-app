import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Office } from '../entities/office.entity';
import { AuthModule } from '../auth/auth.module';
import { SeederService } from './seeder.service';

@Module({
  imports: [
    // Menyediakan repositori TypeORM untuk interaksi dengan 3 tabel
    TypeOrmModule.forFeature([User, Role, Office]),
    AuthModule, // Agar JwtAuthGuard bisa dievaluasi
  ],
  controllers: [UsersController],
  providers: [UsersService, SeederService],
  exports: [UsersService], // Diekspor barangkali dibutuhkan modul lain kedepannya
})
export class UsersModule {}
