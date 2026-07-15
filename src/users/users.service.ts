import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Office } from '../entities/office.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Office)
    private officeRepository: Repository<Office>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const {
      nip,
      fullName,
      email,
      password,
      roleId,
      officeId,
      leaderId,
      deviceId,
    } = createUserDto;

    // 1. Validasi apakah NIP atau Email sudah terdaftar
    const userExists = await this.userRepository.findOne({
      where: [{ nip }, { email }],
    });
    if (userExists) {
      throw new ConflictException('NIP atau Email sudah terdaftar digunakan');
    }

    // 2. Validasi keberadaan Master Role
    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role dengan ID ${roleId} tidak ditemukan`);
    }

    // 3. Validasi keberadaan Master Kantor (Office)
    const office = await this.officeRepository.findOne({
      where: { id: officeId },
    });
    if (!office) {
      throw new NotFoundException(
        `Kantor dengan ID ${officeId} tidak ditemukan`,
      );
    }

    // 4. Validasi Pemimpin (jika leaderId disertakan)
    let leader: User | null = null;
    if (leaderId) {
      leader = await this.userRepository.findOne({ where: { id: leaderId } });
      if (!leader) {
        throw new NotFoundException(
          `Leader dengan ID ${leaderId} tidak ditemukan`,
        );
      }
    }

    // 5. Enkripsi (Hashing) password sebelum disimpan
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    // 6. Buat instance entitas User dan petakan field sesuai nama kolom di database Anda
    // PERBAIKAN 1: Pastikan struktur datanya sudah benar dan lakukan casting 'as any' jika relasi masih merah (opsional, tapi aman)
    const newUser = this.userRepository.create({
      nip,
      full_name: fullName,
      email,
      password: hashedPassword,
      role,
      office,
      leader: leader || undefined, // TypeORM lebih menyukai undefined daripada null untuk relasi yang kosong saat create
      device_id: deviceId || null,
    });

    // 7. Simpan dan kembalikan data user baru
    const savedUser = await this.userRepository.save(newUser);

    // Hapus password dari object response agar aman
    delete (savedUser as any).password;
    return savedUser;
  }

  async findAll(): Promise<User[]> {
    return await this.userRepository.find({
      // PERBAIKAN 2: Ubah format array relations menjadi bentuk objek boolean
      relations: {
        role: true,
        office: true,
        leader: true,
      },
      select: {
        id: true,
        nip: true,
        full_name: true,
        email: true,
        device_id: true,
        created_at: true,
      },
    });
  }
  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { role: true, office: true, leader: true },
    });
    if (!user) {
      throw new NotFoundException(`User dengan ID ${id} tidak ditemukan`);
    }
    delete (user as any).password; // Amankan password
    return user;
  }

  // Edit Data Pengguna secara dinamis
  // Edit Data Pengguna secara dinamis
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User dengan ID ${id} tidak ditemukan`);
    }

    const {
      nip,
      fullName,
      email,
      password,
      roleId,
      officeId,
      leaderId,
      deviceId,
    } = updateUserDto;

    // 1. Validasi NIP/Email unik jika ingin diganti
    if (nip || email) {
      // PERBAIKAN 1: Berikan tipe data 'any[]' agar push tidak dianggap 'never'
      const conditions: any[] = [];
      if (nip) conditions.push({ nip });
      if (email) conditions.push({ email });

      const userExists = await this.userRepository.findOne({
        where: conditions,
      });
      if (userExists && userExists.id !== id) {
        throw new ConflictException(
          'NIP atau Email sudah digunakan oleh user lain',
        );
      }
      if (nip) user.nip = nip;
      if (email) user.email = email;
    }

    if (fullName) user.full_name = fullName;
    if (deviceId !== undefined) user.device_id = deviceId;

    // 2. Hash password baru jika ada pergantian password
    if (password) {
      const salt = await bcrypt.genSalt();
      user.password = await bcrypt.hash(password, salt);
    }

    // 3. Update relasi Role
    if (roleId) {
      const role = await this.roleRepository.findOne({ where: { id: roleId } });
      if (!role) throw new NotFoundException('Role tidak ditemukan');
      user.role = role;
    }

    // 4. Update relasi Kantor (Office)
    if (officeId) {
      const office = await this.officeRepository.findOne({
        where: { id: officeId },
      });
      if (!office) throw new NotFoundException('Kantor tidak ditemukan');
      user.office = office;
    }

    // 5. Update relasi Atasan (Leader)
    if (leaderId !== undefined) {
      if (leaderId === null) {
        // PERBAIKAN 2: Gunakan type assertion 'as any' agar TypeScript mengizinkan null saat mengosongkan relasi
        user.leader = null as any;
      } else {
        const leader = await this.userRepository.findOne({
          where: { id: leaderId },
        });
        if (!leader) throw new NotFoundException('Leader tidak ditemukan');
        user.leader = leader;
      }
    }

    const updatedUser = await this.userRepository.save(user);
    delete (updatedUser as any).password;
    return updatedUser;
  }

  // Hapus akun user
  async remove(id: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User dengan ID ${id} tidak ditemukan`);
    }
    await this.userRepository.remove(user);
    return { message: `Akun dengan NIP ${user.nip} berhasil dihapus` };
  }
}
