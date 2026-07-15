import { IsNotEmpty, IsString, IsBoolean } from 'class-validator';

export class CreateLeaveTypeDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsBoolean()
  requires_proof: boolean;
}
