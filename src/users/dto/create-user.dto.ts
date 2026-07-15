import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString({ message: 'NIP harus berupa teks' })
  @IsNotEmpty({ message: 'NIP tidak boleh kosong' })
  nip: string;

  @IsString({ message: 'Nama lengkap harus berupa teks' })
  @IsNotEmpty({ message: 'Nama lengkap tidak boleh kosong' })
  fullName: string;

  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email tidak boleh kosong' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Password tidak boleh kosong' })
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password: string;

  @IsNumber({}, { message: 'Role ID harus berupa angka' })
  @IsNotEmpty({ message: 'Role ID tidak boleh kosong' })
  roleId: number;

  @IsNumber({}, { message: 'Office ID harus berupa angka' })
  @IsNotEmpty({ message: 'Office ID tidak boleh kosong' })
  officeId: number;

  @IsString()
  @IsOptional()
  leaderId?: string; // UUID Pemimpin (opsional, jika pegawai biasa memiliki atasan)

  @IsString()
  @IsOptional()
  deviceId?: string; // ID unik HP untuk kebutuhan fingerprint nanti
}
