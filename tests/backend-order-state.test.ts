import { describe, expect, it } from 'vitest';
import { canTransition, publicStatus, orderStatuses } from '../src/lib/server/order-state';
describe('manufacturing workflow guards', () => {
  it('does not allow an operator to mark an unpaid order paid or printable', () => {
    expect(canTransition('awaiting_payment', 'paid')).toBe(false);
    expect(canTransition('awaiting_payment', 'printing')).toBe(false);
    expect(canTransition('awaiting_payment', 'ready_to_print')).toBe(false);
  });
  it('requires review and quality checking before shipping', () => {
    expect(canTransition('paid', 'printing')).toBe(false);
    expect(canTransition('reviewing', 'ready_to_print')).toBe(true);
    expect(canTransition('printing', 'shipped')).toBe(false);
    expect(canTransition('printing', 'quality_check')).toBe(true);
    expect(canTransition('quality_check', 'ready_to_ship')).toBe(true);
    expect(canTransition('ready_to_ship', 'shipped')).toBe(true);
  });
  it('keeps terminal states terminal', () => {
    for (const from of ['delivered', 'cancelled', 'refunded'] as const)
      for (const to of orderStatuses) expect(canTransition(from, to)).toBe(false);
  });
  it('allows a failed quality check back into printing', () =>
    expect(canTransition('quality_check', 'printing')).toBe(true));
  it('presents understandable customer-facing production states', () => {
    expect(publicStatus('quality_check')).toBe('In production');
    expect(publicStatus('awaiting_payment')).toBe('Awaiting payment');
    expect(publicStatus('shipped')).toBe('Shipped');
  });
});
