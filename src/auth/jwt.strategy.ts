import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      // Mengambil token dari header Authorization dengan skema Bearer token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // Menolak token jika masa berlakunya habis

      // PERBAIKAN: Gunakan 'as string' agar TypeScript tahu ini pasti berupa string
      secretOrKey: configService.get<string>('JWT_SECRET') as string,
    });
  }

  // Fungsi ini otomatis berjalan jika token valid. Payload yang didekripsi di-return ke request
  async validate(payload: any) {
    return {
      userId: payload.sub,
      nip: payload.nip,
      fullName: payload.fullName,
      role: payload.role,
    };
  }
}
