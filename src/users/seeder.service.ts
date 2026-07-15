import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Office } from '../entities/office.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Office)
    private readonly officeRepository: Repository<Office>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Fungsi bawaan NestJS yang otomatis dieksekusi begitu aplikasi selesai start
  async onApplicationBootstrap() {
    this.logger.log('Memeriksa inisialisasi data master (Seeder)...');
    await this.seed();
  }

  async seed() {
    // 1. Cek apakah tabel roles sudah terisi
    const roleCount = await this.roleRepository.count();

    if (roleCount === 0) {
      this.logger.log('Database kosong. Memulai proses seeding data awal...');

      // ---- SEEDING ROLES ----
      const adminRole = this.roleRepository.create({ name: 'ADMIN' });
      const pegawaiRole = this.roleRepository.create({ name: 'PEGAWAI' });
      const pemimpinRole = this.roleRepository.create({ name: 'PEMIMPIN' });

      const savedAdminRole = await this.roleRepository.save(adminRole);
      await this.roleRepository.save(pegawaiRole);
      await this.roleRepository.save(pemimpinRole);
      this.logger.log('✓ Master Roles berhasil dibuat.');

      // ---- SEEDING OFFICE ----
      const defaultOffice = this.officeRepository.create({
        name: 'Kantor Pusat Jakarta',
        latitude: -6.2088,
        longitude: 106.8456,
        radius: 50, // 50 meter sesuai rancangan
      });
      const savedOffice = await this.officeRepository.save(defaultOffice);
      this.logger.log('✓ Master Office default berhasil dibuat.');

      // ---- SEEDING USER SUPER ADMIN ----
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash('password123', salt);

      const superAdmin = this.userRepository.create({
        nip: '123456',
        full_name: 'Super Admin Absensi',
        email: 'admin@absensi.com',
        password: hashedPassword,
        role: savedAdminRole,
        office: savedOffice,
        device_id: 'DEV-ADMIN-999',
      });

      await this.userRepository.save(superAdmin);
      this.logger.log('✓ Akun Master Admin berhasil dibuat.');
      this.logger.log('======================================================');
      this.logger.log(' PANDUAN LOGIN TESTING THUNDER CLIENT:');
      this.logger.log(' Email    : admin@absensi.com');
      this.logger.log(' Password : password123');
      this.logger.log('======================================================');
    } else {
      this.logger.log('Data master sudah ada. Seeder dilewati.');
    }
  }
}
