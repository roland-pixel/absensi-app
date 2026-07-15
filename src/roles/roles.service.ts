import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../entities/role.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  // Logika untuk membuat role baru
  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const { name } = createRoleDto;

    // Cek apakah nama role sudah ada agar tidak duplikat
    const exists = await this.roleRepository.findOne({
      where: { name: name.toUpperCase() },
    });
    if (exists) {
      throw new ConflictException(`Role dengan nama ${name} sudah terdaftar`);
    }

    const newRole = this.roleRepository.create({
      name: name.toUpperCase(), // Disimpan dalam format uppercase agar seragam
    });

    return await this.roleRepository.save(newRole);
  }

  // Logika untuk mengambil seluruh daftar role
  async findAll(): Promise<Role[]> {
    return await this.roleRepository.find();
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException(`Role dengan ID ${id} tidak ditemukan`);
    }
    return role;
  }

  // Mengubah nama role
  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);

    if (updateRoleDto.name) {
      const normalizedName = updateRoleDto.name.toUpperCase();

      // Validasi agar tidak mengubah nama menjadi role lain yang sudah ada di DB
      const exists = await this.roleRepository.findOne({
        where: { name: normalizedName },
      });
      if (exists && exists.id !== id) {
        throw new ConflictException(
          `Role dengan nama ${updateRoleDto.name} sudah digunakan`,
        );
      }

      role.name = normalizedName;
    }

    return await this.roleRepository.save(role);
  }

  // Menghapus data role
  async remove(id: number): Promise<{ message: string }> {
    const role = await this.findOne(id);
    await this.roleRepository.remove(role);
    return { message: `Role dengan ID ${id} berhasil dihapus` };
  }
}
