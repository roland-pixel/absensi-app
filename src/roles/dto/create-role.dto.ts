import { IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateRoleDto {
  @IsString({ message: 'Nama role harus berupa text' })
  @IsNotEmpty({ message: 'Nama role tidak boleh kosong' })
  @Length(3, 50, {
    message: 'Nama role minimal 3 karakter dan maksimal 50 karakter',
  })
  name: string;
}
