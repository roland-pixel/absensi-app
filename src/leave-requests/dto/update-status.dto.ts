import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class UpdateLeaveStatusDto {
  @IsNotEmpty()
  @IsString()
  @IsIn(['APPROVED', 'REJECTED'])
  status: string;
}
