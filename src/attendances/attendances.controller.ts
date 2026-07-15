// src/attendances/attendances.controller.ts
import { Body, Controller, Post, UseGuards, Req } from '@nestjs/common';
import { AttendancesService } from './attendances.service';
import { CheckInDto } from './dto/check-in.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('attendances')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendancesController {
  constructor(private readonly attendancesService: AttendancesService) {}

  @Post('check-in')
  @Roles('PEGAWAI')
  async checkIn(@Req() req: any, @Body() dto: CheckInDto) {
    // PERBAIKAN: Ubah req.user.id menjadi req.user.userId
    return this.attendancesService.checkIn(req.user.userId, dto);
  }

  @Post('check-out')
  @Roles('PEGAWAI')
  async checkOut(@Req() req: any) {
    // PERBAIKAN: Ubah req.user.id menjadi req.user.userId
    return this.attendancesService.checkOut(req.user.userId);
  }
}
