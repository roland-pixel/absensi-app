import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Office } from '../entities/office.entity';
import { CreateOfficeDto } from './dto/create-office.dto';
import { UpdateOfficeDto } from './dto/update-office.dto';

@Injectable()
export class OfficesService {
  constructor(
    @InjectRepository(Office)
    private officeRepository: Repository<Office>,
  ) {}

  // Membuat data lokasi kantor baru
  async create(createOfficeDto: CreateOfficeDto): Promise<Office> {
    const newOffice = this.officeRepository.create(createOfficeDto);
    return await this.officeRepository.save(newOffice);
  }

  // Mengambil semua list kantor yang terdaftar
  async findAll(): Promise<Office[]> {
    return await this.officeRepository.find();
  }

  // Mengambil satu data kantor berdasarkan ID spesifik
  async findOne(id: number): Promise<Office> {
    const office = await this.officeRepository.findOne({ where: { id } });
    if (!office) {
      throw new NotFoundException(`Kantor dengan ID ${id} tidak ditemukan`);
    }
    return office;
  }

  async update(id: number, updateOfficeDto: UpdateOfficeDto): Promise<Office> {
    // 1. Pastikan kantornya ada dulu, kalau gak ada otomatis throw 404 dari findOne
    const office = await this.findOne(id);

    // 2. Gabungkan data lama dengan data baru yang dikirim di DTO
    const updatedOffice = this.officeRepository.merge(office, updateOfficeDto);

    // 3. Simpan perubahan ke database
    return await this.officeRepository.save(updatedOffice);
  }

  // Logika Hapus Data Kantor
  async remove(id: number): Promise<{ message: string }> {
    // 1. Pastikan kantornya ada dulu
    const office = await this.findOne(id);

    // 2. Eksekusi hapus
    await this.officeRepository.remove(office);

    return { message: `Kantor dengan ID ${id} berhasil dihapus` };
  }
}
