import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { GetReportFilterDto } from './dto/get-report-filter.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PEMIMPIN') // Hanya boleh diakses oleh Pemimpin
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  async getDashboardLog(
    @Req() req: any,
    @Query() filterDto: GetReportFilterDto,
  ) {
    const leaderId = req.user.sub || req.user.userId || req.user.id;
    return this.reportsService.getDailyLogDashboard(leaderId, filterDto);
  }

  @Get('statistics')
  async getTeamStats(@Req() req: any, @Query() filterDto: GetReportFilterDto) {
    const leaderId = req.user?.sub || req.user?.userId || req.user?.id;
    return this.reportsService.getTeamStatistics(leaderId, filterDto);
  }
}
