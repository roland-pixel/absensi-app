import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { LeaveRequestsService } from './leave-requests.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { UpdateLeaveStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('leave-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveRequestsController {
  constructor(private readonly leaveRequestsService: LeaveRequestsService) {}

  // Route untuk Pegawai membuat cuti
  @Post()
  @Roles('PEGAWAI')
  async create(@Req() req: any, @Body() dto: CreateLeaveRequestDto) {
    // CONTOH: Mengganti req.user.id menjadi req.user.sub atau req.user.userId
    const userId = req.user.sub || req.user.userId || req.user.id;
    return this.leaveRequestsService.create(userId, dto);
  }

  // Route untuk Pegawai melihat daftar cuti miliknya sendiri
  @Get('my')
  @Roles('PEGAWAI')
  async findMyRequests(@Req() req: any) {
    const userId = req.user.sub || req.user.userId || req.user.id;
    return this.leaveRequestsService.findMyRequests(userId);
  }

  // Route untuk Pemimpin memantau pengajuan dari bawahan/subordinat
  @Get('subordinates')
  @Roles('PEMIMPIN')
  async findSubordinateRequests(@Req() req: any) {
    const userId = req.user.sub || req.user.userId || req.user.id;
    return this.leaveRequestsService.findSubordinateRequests(userId);
  }

  // Route untuk Pemimpin melakukan Approve atau Reject pengajuan cuti
  @Patch(':id/status')
  @Roles('PEMIMPIN')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLeaveStatusDto,
    @Req() req: any,
  ) {
    const userId = req.user.sub || req.user.userId || req.user.id;
    return this.leaveRequestsService.updateStatus(userId, id, dto);
  }
}
