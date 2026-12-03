export interface BillSummaryItem {
  total_fee: number;
  status: string;
}

export interface BillSummary {
  paidRevenue: number;
  unpaidTotal: number;
  paidCount: number;
  unpaidCount: number;
}

export function calculateTotalFee(
  consultationFee: number,
  serviceFee: number,
  discount: number = 0
): number {
  const consult = Math.max(0, Number(consultationFee) || 0);
  const service = Math.max(0, Number(serviceFee) || 0);
  const disc = Math.max(0, Number(discount) || 0);
  return Math.max(0, consult + service - disc);
}

export function summarizeBills(bills: BillSummaryItem[]): BillSummary {
  return bills.reduce<BillSummary>(
    (acc, bill) => {
      const amount = Number(bill.total_fee) || 0;
      if (bill.status === 'Paid') {
        acc.paidRevenue += amount;
        acc.paidCount += 1;
      } else {
        acc.unpaidTotal += amount;
        acc.unpaidCount += 1;
      }
      return acc;
    },
    { paidRevenue: 0, unpaidTotal: 0, paidCount: 0, unpaidCount: 0 }
  );
}
