import { describe, it, expect } from 'vitest';
import { summarizeBills } from '@/lib/billing';
import { isValidAppointmentDate, isValidPhone } from '@/lib/validators';

describe('TDD: Billing Summary & Input Validators', () => {
  it('summarizes paid revenue, unpaid total, and counts accurately', () => {
    const summary = summarizeBills([
      { total_fee: 1000, status: 'Paid' },
      { total_fee: 500, status: 'Unpaid' },
      { total_fee: 800, status: 'Paid' },
    ]);

    expect(summary).toEqual({
      paidRevenue: 1800,
      unpaidTotal: 500,
      paidCount: 2,
      unpaidCount: 1,
    });
  });

  it('validates phone numbers (8-15 digits, optional leading +)', () => {
    expect(isValidPhone('01711000001')).toBe(true);
    expect(isValidPhone('+8801711000001')).toBe(true);
    expect(isValidPhone('123')).toBe(false);
    expect(isValidPhone('abc123456')).toBe(false);
  });

  it('validates YYYY-MM-DD appointment date strings', () => {
    expect(isValidAppointmentDate('2026-12-15')).toBe(true);
    expect(isValidAppointmentDate('2026-13-40')).toBe(false);
    expect(isValidAppointmentDate('invalid-date')).toBe(false);
  });
});
