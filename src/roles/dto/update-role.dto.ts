import { IsOptional, IsString, Length } from 'class-validator';

export class UpdateRoleDto {
  @IsString({ message: 'Nama role harus berupa text' })
  @IsOptional()
  @Length(3, 50, {
    message: 'Nama role minimal 3 karakter dan maksimal 50 karakter',
  })
  name?: string;
}
