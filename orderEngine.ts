export interface OrderLine {
  name: string;
  price: number;
  qty: number;
  discountPercent?: number;
}

export type PaymentMethod =
  | { type: 'card'; last4: string }
  | { type: 'cash'; amountPaid: number }
  | { type: 'promptpay'; refId: string };

export type CheckoutResult =
  | { status: 'ok'; total: number; paymentLabel: string; change: number }
  | { status: 'error'; reason: string };

export function calcLineTotal(line: OrderLine): number {
  if (line.price < 0) {
    throw new Error(`Invalid price for "${line.name}": must be >= 0`);
  }
  if (line.qty <= 0) {
    throw new Error(`Invalid qty for "${line.name}": must be > 0`);
  }

  const discount = line.discountPercent ?? 0;
  if (discount < 0 || discount > 100) {
    throw new Error(
      `Invalid discount for "${line.name}": must be between 0 and 100`
    );
  }

  const raw = line.price * line.qty;
  return raw - (raw * discount) / 100;
}

export function calcOrderTotal(lines: OrderLine[]): number {
  return lines.reduce((sum, line) => sum + calcLineTotal(line), 0);
}

export function formatPayment(payment: PaymentMethod): string {
  switch (payment.type) {
    case 'card':
      return `Card *${payment.last4}`;
    case 'cash':
      return `Cash ${payment.amountPaid} THB`;
    case 'promptpay':
      return `PromptPay (${payment.refId})`;
    default: {
      const exhaustive: never = payment;
      return exhaustive;
    }
  }
}

export function checkout(
  lines: OrderLine[],
  payment: PaymentMethod
): CheckoutResult {
  if (lines.length === 0) {
    return { status: 'error', reason: 'Cart is empty' };
  }

  let total = 0;
  try {
    total = calcOrderTotal(lines);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Invalid order';
    return { status: 'error', reason: message };
  }

  if (payment.type === 'card' && !/^\d{4}$/.test(payment.last4)) {
    return { status: 'error', reason: 'Card last4 must be exactly 4 digits' };
  }

  if (payment.type === 'promptpay' && payment.refId.trim() === '') {
    return { status: 'error', reason: 'PromptPay refId cannot be empty' };
  }

  if (payment.type === 'cash') {
    if (payment.amountPaid < total) {
      return {
        status: 'error',
        reason: `Insufficient cash: need ${total} THB, got ${payment.amountPaid} THB`,
      };
    }
    return {
      status: 'ok',
      total,
      paymentLabel: formatPayment(payment),
      change: payment.amountPaid - total,
    };
  }

  return {
    status: 'ok',
    total,
    paymentLabel: formatPayment(payment),
    change: 0,
  };
}

export function formatCheckout(result: CheckoutResult): string {
  switch (result.status) {
    case 'ok': {
      const changeText =
        result.change > 0 ? ` | Change: ${result.change} THB` : '';
      return `OK: ${result.total} THB | ${result.paymentLabel}${changeText}`;
    }
    case 'error':
      return `ERROR: ${result.reason}`;
    default: {
      const exhaustive: never = result;
      return exhaustive;
    }
  }
}

// Quick tests
const sampleCart: OrderLine[] = [
  { name: 'Keyboard', price: 1500, qty: 1 },
  { name: 'Mouse', price: 700, qty: 2, discountPercent: 10 },
];

console.log('Order Total:', calcOrderTotal(sampleCart));
console.log(formatCheckout(checkout(sampleCart, { type: 'card', last4: '4242' })));
console.log(formatCheckout(checkout(sampleCart, { type: 'cash', amountPaid: 3000 })));
console.log(formatCheckout(checkout(sampleCart, { type: 'cash', amountPaid: 2000 })));
console.log(formatCheckout(checkout([], { type: 'card', last4: '4242' })));