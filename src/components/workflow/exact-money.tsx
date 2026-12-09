import { formatFraction, toDecimalString } from '@/lib/math';
import type { Rational } from '@/lib/math';
import type { CurrencyCode } from '@/domain';

function formatExactMoney(amount: Rational, currency: CurrencyCode) {
  const majorUnits = {
    numerator: amount.numerator,
    denominator: amount.denominator * 100n,
  };
  return {
    display: `${currency} ${toDecimalString(majorUnits, 2, 'TRUNCATE')}`,
    exactMinorUnits: formatFraction(amount),
  };
}

export function MoneyValue({
  amount,
  currency,
}: {
  amount: Rational;
  currency: CurrencyCode;
}) {
  const formatted = formatExactMoney(amount, currency);
  return (
    <span className="text-right">
      <span
        title={`Exact amount: ${formatted.exactMinorUnits} minor units`}
        aria-label={`${formatted.display}; exact ${formatted.exactMinorUnits} minor units`}
        className="tabular-nums"
      >
        {formatted.display}
      </span>
      {amount.denominator !== 1n ? (
        <span className="block text-[10px] text-ilf-grey">
          exact {formatted.exactMinorUnits} minor units
        </span>
      ) : null}
    </span>
  );
}
