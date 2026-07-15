import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../entities/notification.entity';
import { User } from '../entities/user.entity';

// Import modular sesuai standar NodeNext / ESM modern
import { cert, getApps, initializeApp } from 'firebase-admin/app'; // <--- AMAN dari eror 'apps' dan 'credential'
import { getMessaging } from 'firebase-admin/messaging'; // <--- AMAN dari eror 'messaging'

@Injectable()
export class NotificationsService implements OnModuleInit {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  onModuleInit() {
    // Inisialisasi Firebase Admin SDK menggunakan Environment Variables
    // getApps() menggantikan admin.apps.length
    if (getApps().length === 0) {
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    }
  }

  // Fungsi untuk In-App + Push Notification sekaligus
  // ... (Sisa kode import dan inisialisasi di bagian atas tetap sama)

  // Fungsi untuk In-App + Push Notification sekaligus
  async sendNotification(
    userId: string,
    title: string,
    message: string,
    type: string,
  ) {
    // 1. Simpan ke database untuk In-App Notification
    const newNotification = this.notificationRepository.create({
      userId,
      title,
      message,
      type,
    });
    await this.notificationRepository.save(newNotification);

    // 2. Cari token perangkat user (device_id) untuk Push Notification
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (user && user.device_id) {
      try {
        // PERBAIKAN: Menggunakan format payload FCM HTTP v1 yang valid
        const payload = {
          token: user.device_id, // Token ditaruh di sini, bukan dikirim lewat parameter sendToDevice
          notification: {
            title: title,
            body: message,
          },
          data: {
            type: type,
            click_action: 'FLUTTER_NOTIFICATION_CLICK',
          },
        };

        // Kirim menggunakan getMessaging().send(payload)
        await getMessaging().send(payload); // <--- DIUBAH KE SINI (Aman dari eror kompilasi!)
      } catch (error) {
        console.error(
          'Gagal mengirim Push Notification via Firebase:',
          error.message,
        );
      }
    }

    return newNotification;
  }

  // ... (Sisa kode bawah tetap sama)

  // Fitur mengambil kotak masuk notifikasi untuk user yang sedang login
  async getUserNotifications(userId: string) {
    return this.notificationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  // Menandai notifikasi telah dibaca
  async markAsRead(id: string, userId: string) {
    await this.notificationRepository.update({ id, userId }, { isRead: true });
    return { success: true };
  }
}
