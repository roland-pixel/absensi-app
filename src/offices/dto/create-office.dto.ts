import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class CreateOfficeDto {
  @IsString({ message: 'Nama kantor harus berupa teks' })
  @IsNotEmpty({ message: 'Nama kantor tidak boleh kosong' })
  name: string;

  @IsNumber({}, { message: 'Latitude harus berupa angka desimal' })
  @IsNotEmpty({ message: 'Latitude tidak boleh kosong' })
  @Min(-90)
  @Max(90)
  latitude: number;

  @IsNumber({}, { message: 'Longitude harus berupa angka desimal' })
  @IsNotEmpty({ message: 'Longitude tidak boleh kosong' })
  @Min(-180)
  @Max(180)
  longitude: number;

  @IsNumber({}, { message: 'Radius harus berupa angka integer' })
  @IsOptional()
  @Min(10, { message: 'Radius minimal diset 10 meter' })
  radius?: number; // Bersifat opsional karena di entitas sudah ada default value (50 meter)
}
