import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when a book is returned on time or early', () => {
    const dueDate = new Date('2026-12-10T12:00:00Z');
    const onTimeReturn = new Date('2026-12-10T10:00:00Z');
    const earlyReturn = new Date('2026-12-08T12:00:00Z');

    expect(calculateFine(dueDate, onTimeReturn, 2)).toBe(0);
    expect(calculateFine(dueDate, earlyReturn, 2)).toBe(0);
  });

  it('calculates the correct fine amount when a book is returned late', () => {
    const dueDate = new Date('2026-12-01T12:00:00Z');
    const lateReturn = new Date('2026-12-04T12:00:00Z'); // 3 days late

    expect(calculateFine(dueDate, lateReturn, 2.5)).toBe(7.5);
  });
});
