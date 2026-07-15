// src/attendances/dto/check-in.dto.ts
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CheckInDto {
  @IsNotEmpty()
  @IsNumber()
  latitude: number;

  @IsNotEmpty()
  @IsNumber()
  longitude: number;

  @IsNotEmpty()
  @IsString()
  device_token: string; // Cryptographic token sidik jari / Device ID dari HP
}
