/**
 * Simple input validators shared across forms and API tests.
 */
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.trim().replace(/[\s-]/g, '');
  return /^\+?\d{8,15}$/.test(cleaned);
}

export function isValidAppointmentDate(dateText: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return false;
  }
  const [year, month, day] = dateText.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}
