import {
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class UpdateUserDto {
  @IsString({ message: 'NIP harus berupa teks' })
  @IsOptional()
  nip?: string;

  @IsString({ message: 'Nama lengkap harus berupa teks' })
  @IsOptional()
  fullName?: string;

  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password?: string;

  @IsNumber({}, { message: 'Role ID harus berupa angka' })
  @IsOptional()
  roleId?: number;

  @IsNumber({}, { message: 'Office ID harus berupa angka' })
  @IsOptional()
  officeId?: number;

  @IsString()
  @IsOptional()
  leaderId?: string;

  @IsString()
  @IsOptional()
  deviceId?: string;
}
