import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { LeaveRequest } from './leave-request.entity';

@Entity('leave_types')
export class LeaveType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Column({ type: 'boolean', default: false })
  requires_proof: boolean; // Jika true, butuh file bukti url

  @OneToMany(() => LeaveRequest, (leaveRequest) => leaveRequest.leave_type)
  leave_requests: LeaveRequest[];
}
