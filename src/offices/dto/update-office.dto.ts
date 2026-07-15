import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class UpdateOfficeDto {
  @IsString({ message: 'Nama kantor harus berupa teks' })
  @IsOptional()
  name?: string;

  @IsNumber({}, { message: 'Latitude harus berupa angka desimal' })
  @IsOptional()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsNumber({}, { message: 'Longitude harus berupa angka desimal' })
  @IsOptional()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsNumber({}, { message: 'Radius harus berupa angka integer' })
  @IsOptional()
  @Min(10, { message: 'Radius minimal diset 10 meter' })
  radius?: number;
}
