import { describe, it, expect } from 'vitest';
import { signSessionToken, verifySessionToken } from '@/lib/auth';
import { calculateTotalFee } from '@/lib/billing';

describe('Auth Token Helpers', () => {
  it('signs and verifies a valid admin session token', () => {
    const token = signSessionToken({ id: 1, name: 'Super Admin', email: 'admin@hospital.com' });
    const decoded = verifySessionToken(token);
    expect(decoded).toEqual({ id: 1, name: 'Super Admin', email: 'admin@hospital.com' });
  });

  it('rejects tampered or malformed tokens', () => {
    const token = signSessionToken({ id: 1, name: 'Admin', email: 'admin@hospital.com' });
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
    expect(verifySessionToken('invalid-token')).toBeNull();
  });
});

describe('Billing Fee Calculation', () => {
  it('calculates consultation + service - discount', () => {
    expect(calculateTotalFee(800, 300, 100)).toBe(1000);
    expect(calculateTotalFee(500, 0)).toBe(500);
  });

  it('clamps negative inputs and oversized discounts to 0', () => {
    expect(calculateTotalFee(-100, 200, 50)).toBe(150);
    expect(calculateTotalFee(300, 100, 999)).toBe(0);
  });
});
