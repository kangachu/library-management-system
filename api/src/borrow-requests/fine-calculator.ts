export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay = 1.5,
): number {
  const due = dueDate instanceof Date ? dueDate : new Date(dueDate);
  const returned = returnDate instanceof Date ? returnDate : new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    return 0;
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffMs = returned.getTime() - due.getTime();

  if (diffMs <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(diffMs / msPerDay);
  return Number((overdueDays * ratePerDay).toFixed(2));
}
