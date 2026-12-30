# TypeScript Order & Cart Logic Module

Standalone strict TypeScript modules for order calculations, cart totals, and checkout state handling.

## Files

- **`orderEngine.ts`** — Line and order total calculation with input validation (`calcLineTotal`, `calcOrderTotal`), discriminated unions (`PaymentMethod`, `CheckoutResult`), exhaustive `switch` checks with `never` (`formatPayment`, `formatCheckout`), and safe checkout error handling (`checkout`).
- **`ts-mini2.ts`** — Core TypeScript patterns covering utility types (`Omit`, `Record`), generics (`getFirst<T>`), type narrowing (`typeof`, `in`, `switch` with `never`), and async error handling (`unknown` + `instanceof Error`).

## Requirements

- Node.js with native TypeScript execution support
- TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- `"type": "module"` in `package.json` when using `"module": "nodenext"` and `"verbatimModuleSyntax": true`

## Usage

```bash
npx tsc --noEmit
node orderEngine.ts
node ts-mini2.ts
```