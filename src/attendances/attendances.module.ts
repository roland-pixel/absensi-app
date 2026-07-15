// src/attendances/attendances.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttendancesService } from './attendances.service';
import { AttendancesController } from './attendances.controller';
import { Attendance } from '../entities/attendance.entity';
import { User } from '../entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Attendance, User])],
  controllers: [AttendancesController],
  providers: [AttendancesService],
  exports: [AttendancesService], // Di-export agar bisa dipakai di modul reporting nanti
})
export class AttendancesModule {}
