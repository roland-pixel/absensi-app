import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    // Inject repository User untuk berinteraksi dengan database tabel users
    @InjectRepository(User)
    private userRepository: Repository<User>,
    // Inject JwtService untuk membuat token JWT
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 1. Cari user berdasarkan email dan sertakan relasi ke tabel role
    const user = await this.userRepository.findOne({
      where: { email },
      // PERBAIKAN: Ubah array string menjadi objek boolean
      relations: {
        role: true,
      },
    });

    // 2. Jika user tidak ditemukan, lempar error 401 Unauthorized
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    // 3. Bandingkan password text-plain dari input dengan password ter-hash di DB
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    // 4. Siapkan payload JWT (Menyimpan ID, NIP, Nama, dan Nama Rolenya)
    const payload = {
      sub: user.id,
      nip: user.nip,
      fullName: user.full_name,
      role: user.role.name,
    };

    // 5. Kembalikan data profil singkat beserta Token JWT
    return {
      message: 'Login berhasil',
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        nip: user.nip,
        fullName: user.full_name,
        role: user.role.name,
        deviceId: user.device_id,
      },
    };
  }
}
