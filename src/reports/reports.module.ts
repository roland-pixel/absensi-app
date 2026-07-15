import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; // atau '@typeorm/typeorm' sesuai konfigurasi base Anda
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { User } from '../entities/user.entity';
import { Attendance } from '../entities/attendance.entity';
import { LeaveRequest } from '../entities/leave-request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Attendance, LeaveRequest])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
