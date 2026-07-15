import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Role } from './role.entity';
import { Office } from './office.entity';
import { Attendance } from './attendance.entity';
import { LeaveRequest } from './leave-request.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  nip: string;

  @Column({ type: 'varchar', length: 100 })
  full_name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar' })
  password: string; // Akan di-hash

  @Column({ type: 'varchar', nullable: true })
  device_id?: string | null;

  @Column({ name: 'role_id', type: 'uuid' }) // Sesuaikan tipe data dengan Primary Key di role.entity (biasanya 'uuid' atau 'int')
  role_id: string;

  // 2. Biarkan relasi ManyToOne tetap seperti ini (TypeORM cukup pintar untuk menyambungkannya)
  @ManyToOne(() => Role, (role) => role.users)
  @JoinColumn({ name: 'role_id' })
  role: Role;

  // Relasi ke Office
  @ManyToOne(() => Office, (office) => office.users)
  @JoinColumn({ name: 'office_id' })
  office: Office;

  // Self-referencing relation (Bawahan ke Pemimpin)
  @ManyToOne(() => User, (user) => user.subordinates, { nullable: true })
  @JoinColumn({ name: 'leader_id' })
  leader: User;

  @OneToMany(() => User, (user) => user.leader)
  subordinates: User[];

  @OneToMany(() => Attendance, (attendance) => attendance.user)
  attendances: Attendance[];

  @OneToMany(() => LeaveRequest, (leave) => leave.user)
  leave_requests: LeaveRequest[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
