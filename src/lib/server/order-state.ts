export const orderStatuses = [
  'awaiting_payment',
  'paid',
  'reviewing',
  'ready_to_print',
  'printing',
  'quality_check',
  'ready_to_ship',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
] as const;
export type OrderStatus = (typeof orderStatuses)[number];
const transitions: Record<OrderStatus, readonly OrderStatus[]> = {
  awaiting_payment: ['cancelled'],
  paid: ['reviewing'],
  reviewing: ['ready_to_print'],
  ready_to_print: ['printing', 'reviewing'],
  printing: ['quality_check', 'reviewing'],
  quality_check: ['ready_to_ship', 'printing'],
  ready_to_ship: ['quality_check', 'shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
  refunded: [],
};
export function canTransition(from: OrderStatus, to: OrderStatus) {
  return transitions[from]?.includes(to) ?? false;
}
export function publicStatus(status: OrderStatus) {
  if (['reviewing', 'ready_to_print', 'printing', 'quality_check'].includes(status))
    return 'In production';
  return (
    {
      awaiting_payment: 'Awaiting payment',
      paid: 'Order received',
      ready_to_ship: 'Preparing to ship',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      refunded: 'Refunded',
    }[status as 'paid'] || 'In production'
  );
}
