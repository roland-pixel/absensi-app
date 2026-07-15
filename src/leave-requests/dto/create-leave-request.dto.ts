import {
  IsNotEmpty,
  IsString,
  IsDateString,
  IsOptional,
  IsInt,
} from 'class-validator';

export class CreateLeaveRequestDto {
  @IsNotEmpty()
  @IsInt()
  leave_type_id: number;

  @IsNotEmpty()
  @IsDateString()
  start_date: string;

  @IsNotEmpty()
  @IsDateString()
  end_date: string;

  @IsNotEmpty()
  @IsString()
  reason: string;

  @IsOptional()
  @IsString()
  proof_url?: string; // Wajib diisi di Service jika tipe cuti membutuhkan bukti
}
