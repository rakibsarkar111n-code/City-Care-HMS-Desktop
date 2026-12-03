import { DatabaseSync } from 'node:sqlite';
import { calculateTotalFee } from '@/lib/billing';
import { generateNextCode } from '@/lib/db';

export type AppointmentEventType = 'booked' | 'updated' | 'cancelled';

export interface AppointmentEvent {
  type: AppointmentEventType;
  appointmentId: number;
  appointmentCode: string;
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  consultationFee?: number;
  timestamp: string;
}

export interface AppointmentObserver {
  update(event: AppointmentEvent, db?: DatabaseSync): void;
}

/**
 * Observer #1: Logs human-readable notifications when appointments change.
 */
export class NotificationLogObserver implements AppointmentObserver {
  private logs: string[] = [];

  public update(event: AppointmentEvent): void {
    const message = `[${event.timestamp.slice(11, 19)}] Appointment ${event.appointmentCode} ${event.type} (${event.status}) for ${event.appointmentDate} at ${event.timeSlot}`;
    this.logs.unshift(message);
    if (this.logs.length > 20) {
      this.logs.pop();
    }
  }

  public getLogs(): string[] {
    return [...this.logs];
  }

  public clear(): void {
    this.logs = [];
  }
}

/**
 * Observer #2: Automatically generates an Unpaid bill when a new appointment is booked.
 */
export class AutoBillingObserver implements AppointmentObserver {
  public update(event: AppointmentEvent, db?: DatabaseSync): void {
    if (event.type !== 'booked' || !db) return;

    const existing = db
      .prepare('SELECT id FROM bills WHERE appointment_id = ?')
      .get(event.appointmentId);
    if (existing) return;

    const consultationFee = Number(event.consultationFee || 0);
    const totalFee = calculateTotalFee(consultationFee, 0, 0);
    const billCode = generateNextCode(db, 'bills', 'BILL');

    db.prepare(
      'INSERT INTO bills (bill_code, patient_id, appointment_id, consultation_fee, service_fee, discount, total_fee, status) VALUES (?, ?, ?, ?, 0, 0, ?, ?)'
    ).run(billCode, event.patientId, event.appointmentId, consultationFee, totalFee, 'Unpaid');
  }
}

/**
 * Observer Pattern (Behavioral):
 * Subject that manages observers and broadcasts appointment lifecycle changes.
 */
export class AppointmentEventBus {
  private observers: AppointmentObserver[] = [];

  public subscribe(observer: AppointmentObserver): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  public unsubscribe(observer: AppointmentObserver): void {
    this.observers = this.observers.filter((obs) => obs !== observer);
  }

  public notify(event: AppointmentEvent, db?: DatabaseSync): void {
    for (const observer of this.observers) {
      observer.update(event, db);
    }
  }
}

const globalForBus = globalThis as unknown as {
  hmsEventBus?: AppointmentEventBus;
  hmsNotificationLog?: NotificationLogObserver;
};

export const notificationLogger =
  globalForBus.hmsNotificationLog || new NotificationLogObserver();
globalForBus.hmsNotificationLog = notificationLogger;

export const appointmentEventBus =
  globalForBus.hmsEventBus ||
  (() => {
    const bus = new AppointmentEventBus();
    bus.subscribe(notificationLogger);
    bus.subscribe(new AutoBillingObserver());
    return bus;
  })();
globalForBus.hmsEventBus = appointmentEventBus;
