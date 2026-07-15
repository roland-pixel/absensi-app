import { IsOptional, IsDateString } from 'class-validator';

export class GetReportFilterDto {
  @IsOptional()
  @IsDateString({}, { message: 'Format startDate harus berupa ISO Date (YYYY-MM-DD)' })
  startDate?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Format endDate harus berupa ISO Date (YYYY-MM-DD)' })
  endDate?: string;
}