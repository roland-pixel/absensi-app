import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeaveRequest } from '../entities/leave-request.entity';
import { LeaveType } from '../entities/leave-type.entity';
import { User } from '../entities/user.entity';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { UpdateLeaveStatusDto } from './dto/update-status.dto';
import { NotificationsService } from '../notifications/notifications.service'; // 💡 Import service notifikasi

@Injectable()
export class LeaveRequestsService {
  constructor(
    @InjectRepository(LeaveRequest)
    private leaveRequestRepository: Repository<LeaveRequest>,
    @InjectRepository(LeaveType)
    private leaveTypeRepository: Repository<LeaveType>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private notificationsService: NotificationsService, // 💡 Inject service notifikasi ke dalam constructor
  ) {}

  // --- 1. PEGAWAI: MEMBUAT PENGAJUAN CUTI ---
  async create(userId: string, dto: CreateLeaveRequestDto) {
    // Cari data pegawai yang mengajukan bersama info data leadernya
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { leader: true },
    });
    if (!user) throw new NotFoundException('Pegawai tidak ditemukan');

    const leaveType = await this.leaveTypeRepository.findOne({
      where: { id: dto.leave_type_id },
    });
    if (!leaveType) throw new NotFoundException('Jenis cuti tidak ditemukan');

    // Validasi aturan: Jika jenis cuti mewajibkan bukti, proof_url tidak boleh kosong
    if (leaveType.requires_proof && !dto.proof_url) {
      throw new BadRequestException(
        `Pengajuan ditolak! Jenis cuti '${leaveType.name}' wajib menyertakan bukti (proof_url).`,
      );
    }

    // Menggunakan string ISO date langsung agar sesuai dengan tipe kolom string/date di entitas LeaveRequest
    const leaveRequest = this.leaveRequestRepository.create({
      user,
      leave_type: leaveType,
      start_date: dto.start_date,
      end_date: dto.end_date,
      reason: dto.reason,
      proof_url: dto.proof_url || null,
      status: 'PENDING',
    });

    const savedRequest = await this.leaveRequestRepository.save(leaveRequest);

    // 💡 TRIGGER NOTIFIKASI KE PEMIMPIN (Dual-Channel: In-App & Push Notification)
    if (user.leader) {
      const title = 'Pengajuan Cuti Baru 📝';
      const message = `${user.full_name} mengajukan cuti '${leaveType.name}' karena alasan: "${dto.reason}". Menunggu persetujuan Anda.`;

      await this.notificationsService.sendNotification(
        user.leader.id, // Target penerima: ID Pemimpin/Atasan langsung
        title, // Judul Notifikasi
        message, // Isi Pesan Notifikasi
        'LEAVE_REQUEST_SUBMITTED', // Tipe Kategori Notifikasi
      );
    }

    return savedRequest;
  }

  // --- 2. PEGAWAI: MELIHAT RIWAYAT CUTI PRIBADI ---
  async findMyRequests(userId: string) {
    return await this.leaveRequestRepository.find({
      where: { user: { id: userId } },
      relations: { leave_type: true },
      order: { created_at: 'DESC' },
    });
  }

  // --- 3. PEMIMPIN: MELIHAT DAFTAR PENGAJUAN BAWAHAN ---
  async findSubordinateRequests(leaderId: string) {
    return await this.leaveRequestRepository.find({
      where: { user: { leader: { id: leaderId } } },
      relations: { user: true, leave_type: true },
      order: { created_at: 'DESC' },
    });
  }

  // --- 4. PEMIMPIN: APPROVAL OLEH ATASAN LANGSUNG ---
  async updateStatus(leaderId: string, id: string, dto: UpdateLeaveStatusDto) {
    const leaveRequest = await this.leaveRequestRepository.findOne({
      where: { id },
      relations: {
        user: {
          leader: true,
        },
        leave_type: true, // Ambil relasi tipe cuti untuk memperjelas pesan notifikasi
      },
    });

    if (!leaveRequest)
      throw new NotFoundException('Data pengajuan cuti tidak ditemukan');

    // Pastikan pengajuan cuti masih berstatus PENDING
    if (leaveRequest.status !== 'PENDING') {
      throw new BadRequestException(
        'Pengajuan cuti ini sudah diproses sebelumnya',
      );
    }

    // Validasi Keamanan Hak Kelola
    if (!leaveRequest.user.leader || leaveRequest.user.leader.id !== leaderId) {
      throw new ForbiddenException(
        'Akses ditolak! Anda hanya bisa memproses cuti dari bawahan langsung Anda.',
      );
    }

    const leader = await this.userRepository.findOne({
      where: { id: leaderId },
    });
    if (!leader) throw new NotFoundException('Data pimpinan tidak ditemukan');

    // Update data status persetujuan
    leaveRequest.status = dto.status;
    leaveRequest.approved_by = leader;
    leaveRequest.approved_at = new Date();

    await this.leaveRequestRepository.save(leaveRequest);

    // 💡 TRIGGER NOTIFIKASI BALIK KE PEGAWAI (Dual-Channel: In-App & Push Notification)
    const isApproved = dto.status === 'APPROVED';
    const title = isApproved ? 'Cuti Disetujui! 🎉' : 'Cuti Ditolak ❌';
    const message = isApproved
      ? `Pengajuan cuti '${leaveRequest.leave_type.name}' Anda untuk tanggal ${leaveRequest.start_date} telah DISETUJUI oleh atasan.`
      : `Pengajuan cuti '${leaveRequest.leave_type.name}' Anda untuk tanggal ${leaveRequest.start_date} telah DITOLAK oleh atasan.`;

    await this.notificationsService.sendNotification(
      leaveRequest.user.id, // Target penerima: Balik ke Pegawai yang bersangkutan
      title, // Judul Notifikasi
      message, // Isi Pesan Notifikasi
      `LEAVE_REQUEST_${dto.status}`, // Tipe Kategori Notifikasi ('LEAVE_REQUEST_APPROVED' / 'LEAVE_REQUEST_REJECTED')
    );

    return {
      message: `Pengajuan cuti berhasil di-${dto.status.toLowerCase()}`,
      data: {
        id: leaveRequest.id,
        status: leaveRequest.status,
        processedBy: leader.full_name,
        processedAt: leaveRequest.approved_at,
      },
    };
  }
}
