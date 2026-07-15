// src/attendances/attendances.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from '../entities/attendance.entity';
import { User } from '../entities/user.entity';
import { CheckInDto } from './dto/check-in.dto';

@Injectable()
export class AttendancesService {
  constructor(
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // Fungsi Helper: Menghitung jarak dengan Formula Haversine (Hasil dalam Meter)
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371000; // Jari-jari bumi dalam satuan meter
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Jarak dalam meter
  }

  // --- LOGIKA CHECK IN ---
  async checkIn(userId: string, dto: CheckInDto) {
    // 1. Ambil data user beserta detail kantor (office) dinasnya
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: {
        office: true,
      },
    });

    if (!user) throw new NotFoundException('Pegawai tidak ditemukan');
    if (!user.office)
      throw new BadRequestException(
        'Pegawai belum didaftarkan ke kantor manapun',
      );

    // 2. Cek apakah hari ini pegawai sudah melakukan check-in
    const todayStr = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
    const existingAttendance = await this.attendanceRepository.findOne({
      where: { user: { id: userId }, date: todayStr },
      relations: { user: true },
    });

    if (existingAttendance) {
      throw new BadRequestException('Anda sudah melakukan Check-In hari ini!');
    }

    // 3. Validasi Geofencing menggunakan Formula Haversine
    const distance = this.calculateDistance(
      dto.latitude,
      dto.longitude,
      Number(user.office.latitude),
      Number(user.office.longitude),
    );

    // Jika jarak melebihi batas radius kantor (contoh default: 50 meter)
    if (distance > user.office.radius) {
      throw new BadRequestException(
        `Absensi ditolak! Jarak Anda ${Math.round(distance)} meter dari kantor (Maksimal ${user.office.radius} meter).`,
      );
    }

    // 4. Validasi Cryptographic Token / Device ID Sidik Jari
    const isValidDevice = user.device_id === dto.device_token;

    // 5. Tentukan Status Kehadiran (Contoh batas jam masuk: 08:00 AM)
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    let status = 'HADIR';

    if (currentHour > 8 || (currentHour === 8 && currentMinute > 0)) {
      status = 'TERLAMBAT';
    }

    // 6. Simpan Log Absensi ke Database
    const attendance = this.attendanceRepository.create({
      user,
      date: todayStr,
      check_in: now,
      status,
      is_valid_device: isValidDevice,
      latitude: dto.latitude,
      longitude: dto.longitude,
    });

    await this.attendanceRepository.save(attendance);

    return {
      message: 'Check-In Berhasil!',
      data: {
        status: attendance.status,
        checkInTime: attendance.check_in,
        isValidDevice: attendance.is_valid_device,
        distanceFromOffice: `${Math.round(distance)} meter`,
      },
    };
  }

  // --- LOGIKA CHECK OUT ---
  async checkOut(userId: string) {
    const todayStr = new Date().toISOString().split('T')[0];

    // 1. Cari log absensi hari ini dengan mendefinisikan relasi objek secara eksplisit
    const attendance = await this.attendanceRepository.findOne({
      where: { user: { id: userId }, date: todayStr },
      relations: { user: true },
    });

    if (!attendance) {
      throw new BadRequestException('Anda belum melakukan Check-In hari ini!');
    }

    if (attendance.check_out) {
      throw new BadRequestException('Anda sudah melakukan Check-Out hari ini!');
    }

    // 2. Catat waktu pulang
    attendance.check_out = new Date();
    await this.attendanceRepository.save(attendance);

    return {
      message: 'Check-Out Berhasil! Hati-hati di jalan.',
      data: {
        checkOutTime: attendance.check_out,
      },
    };
  }
}
