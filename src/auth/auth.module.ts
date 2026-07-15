import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from '../entities/user.entity';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    // Menyediakan akses database tabel users untuk modul auth
    TypeOrmModule.forFeature([User]),
    // Mendaftarkan Passport untuk strategi JWT
    PassportModule.register({ defaultStrategy: 'jwt' }),
    // Setup modul JWT secara dinamis mengambil nilai dari ConfigService (.env)
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          // Solusi 1: Menggunakan type assertion 'as any'
          // Solusi 2: Memberikan fallback value berupa string literal seperti || '3600s'
          expiresIn: configService.get<string>('JWT_EXPIRATION') as any,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtStrategy, PassportModule], // Diekspor agar guard-nya dapat digunakan di modul lain nanti
})
export class AuthModule {}
