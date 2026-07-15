import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';

import { Role } from './entities/role.entity';
import { Office } from './entities/office.entity';
import { User } from './entities/user.entity';
import { Attendance } from './entities/attendance.entity';
import { LeaveType } from './entities/leave-type.entity';
import { LeaveRequest } from './entities/leave-request.entity';
import { Notification } from './entities/notification.entity'; // ✨ 1. FIX: Ditambahkan import entitas Notification di sini

import { RolesModule } from './roles/roles.module';
import { OfficesModule } from './offices/offices.module';
import { UsersModule } from './users/users.module';
import { LeaveTypesModule } from './leave-types/leave-types.module';
import { AttendancesModule } from './attendances/attendances.module';
import { LeaveRequestsModule } from './leave-requests/leave-requests.module';
import { ReportsModule } from './reports/reports.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    // 1. Load file .env agar bisa diakses secara global
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // 2. Setup Koneksi TypeORM dengan PostgreSQL memanfaatkan ConfigService
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        // Mendaftarkan 6 entitas utama dari rancangan database
        entities: [
          Role,
          Office,
          User,
          Attendance,
          LeaveType,
          LeaveRequest,
          Notification,
        ],
        synchronize: configService.get<boolean>('DB_SYNCHRONIZE'), // Otomatis buat/sinkronisasi tabel ke DB saat development
      }),
    }),

    // 3. Mendaftarkan AuthModule yang akan kita buat
    AuthModule,

    RolesModule,

    OfficesModule,

    UsersModule,

    LeaveTypesModule,

    AttendancesModule,

    LeaveRequestsModule,

    ReportsModule,

    NotificationsModule,
  ],
})
export class AppModule {}
