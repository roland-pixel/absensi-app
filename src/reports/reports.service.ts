import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm'; // 1. DIPERBAIKI: Menggunakan @nestjs/typeorm
import { Repository, Between, In } from 'typeorm'; // 2. DIPERBAIKI: Import 'In' untuk mempermudah pencarian array ID
import { User } from '../entities/user.entity';
import { Attendance } from '../entities/attendance.entity';
import { LeaveRequest } from '../entities/leave-request.entity';
import { GetReportFilterDto } from './dto/get-report-filter.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
    @InjectRepository(LeaveRequest)
    private leaveRequestRepository: Repository<LeaveRequest>,
  ) {}

  // Helper untuk memproses rentang tanggal default (bulan berjalan)
  private parseDates(filterDto: GetReportFilterDto) {
    const now = new Date();
    const startDate = filterDto.startDate
      ? new Date(filterDto.startDate)
      : new Date(now.getFullYear(), now.getMonth(), 1);

    const endDate = filterDto.endDate
      ? new Date(filterDto.endDate)
      : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    return { startDate, endDate };
  }

  async getDailyLogDashboard(leaderId: string, filterDto: GetReportFilterDto) {
    if (!leaderId) {
      throw new Error(
        'Leader ID tidak terdefinisi. Pastikan Anda telah login dengan benar.',
      );
    }
    const { startDate, endDate } = this.parseDates(filterDto);

    // 1. Ambil semua subordinat/pegawai di bawah pimpinan ini
    // DIPERBAIKI: Menggunakan nama properti relasi objek 'leader' dan format select yang aman
    const subordinates = await this.userRepository.find({
      where: {
        leader: { id: leaderId },
      },
      select: {
        id: true,
        nip: true,
        full_name: true,
        email: true,
      },
    });

    if (subordinates.length === 0) {
      return [];
    }

    const subordinateIds = subordinates.map((user) => user.id);

    // 2. Ambil data absensi pegawai pada rentang tanggal tersebut
    // DIPERBAIKI: Menggunakan properti relasi 'user' dan operator 'In' agar query lebih efisien dan aman dari batasan Between ID
    const attendances = await this.attendanceRepository.find({
      where: {
        user: { id: In(subordinateIds) },
        date: Between(
          startDate.toISOString().split('T')[0] as any,
          endDate.toISOString().split('T')[0] as any,
        ),
      },
      relations: {
        user: true,
      },
      order: { date: 'DESC' },
    });

    // 3. Ambil data cuti/izin yang disetujui (APPROVED) pada rentang tanggal tersebut
    // DIPERBAIKI: Menyelaraskan relasi bersarang 'user.leader' dan menggunakan format objek relations
    const leaves = await this.leaveRequestRepository.find({
      relations: {
        leave_type: true,
        user: true,
      },
      where: {
        user: {
          leader: { id: leaderId },
        },
        status: 'APPROVED',
      },
    });

    // 4. Transformasi dan gabungkan data secara komprehensif
    return subordinates.map((employee) => {
      const employeeAttendances = attendances.filter(
        (a) =>
          (a as any).userId === employee.id ||
          (a.user && a.user.id === employee.id),
      );
      const employeeLeaves = leaves.filter(
        (l) => l.user && l.user.id === employee.id,
      );

      return {
        employee: {
          id: employee.id,
          nip: employee.nip,
          fullName: employee.full_name,
        },
        attendances: employeeAttendances.map((att) => ({
          date: att.date,
          checkIn: att.check_in,
          checkOut: att.check_out,
          status: att.status, // 'TEPAT_WAKTU' atau 'TERLAMBAT'
        })),
        leaves: employeeLeaves.map((lv) => ({
          leaveType: lv.leave_type?.name || 'Cuti/Izin',
          startDate: lv.start_date,
          endDate: lv.end_date,
          reason: lv.reason,
        })),
      };
    });
  }

  async getTeamStatistics(leaderId: string, filterDto: GetReportFilterDto) {
    const { startDate, endDate } = this.parseDates(filterDto);

    // Ambil daftar pegawai bawahan
    // DIPERBAIKI: Menyesuaikan properti filter where 'leader.id'
    const subordinates = await this.userRepository.find({
      where: {
        leader: { id: leaderId },
      },
    });

    if (subordinates.length === 0) {
      return {
        totalSubordinates: 0,
        attendanceRate: '0%',
        totalLateRecords: 0,
        totalLeaveDays: 0,
      };
    }

    const subordinateIds = subordinates.map((s) => s.id);

    // Hitung total log kehadiran
    // DIPERBAIKI: Menggunakan parameter binding 'user.id' di QueryBuilder jika 'user_id' merupakan kolom relasi
    const totalAttendances = await this.attendanceRepository
      .createQueryBuilder('attendance')
      .where('attendance.user.id IN (:...ids)', { ids: subordinateIds })
      .andWhere('attendance.date BETWEEN :start AND :end', {
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0],
      })
      .getMany();

    // Hitung akumulasi keterlambatan
    const lateRecords = totalAttendances.filter(
      (a) => a.status === 'TERLAMBAT',
    );

    // Hitung akumulasi hari cuti/sakit/izin terhitung
    const approvedLeaves = await this.leaveRequestRepository
      .createQueryBuilder('leave')
      .innerJoinAndSelect('leave.user', 'user')
      .where('user.leader.id = :leaderId', { leaderId }) // DIPERBAIKI: Merujuk ke relasi leader.id
      .andWhere('leave.status = :status', { status: 'APPROVED' })
      .getMany();

    let totalLeaveDays = 0;
    approvedLeaves.forEach((leave) => {
      const start = new Date(leave.start_date);
      const end = new Date(leave.end_date);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      totalLeaveDays += diffDays;
    });

    // Kalkulasi Persentase Produktivitas Tim (Sederhana: Total Hadir Tepat Waktu / Total Semua Log Absensi)
    const tepatWaktuCount = totalAttendances.length - lateRecords.length;
    const productivityRate =
      totalAttendances.length > 0
        ? `${Math.round((tepatWaktuCount / totalAttendances.length) * 100)}%`
        : '0%';

    return {
      totalSubordinates: subordinates.length,
      totalAttendanceRecords: totalAttendances.length,
      totalLateRecords: lateRecords.length,
      totalLeaveDays: totalLeaveDays,
      teamProductivityRate: productivityRate,
    };
  }
}
