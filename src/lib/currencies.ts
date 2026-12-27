
export const DONATION_CURRENCIES = [
    {
        code: "NGN",
        symbol: "₦",
        label: "NGN (₦)",
        decimalPlaces: 2 as number,
    },
] as const;

export type CurrencyCode =
    (typeof DONATION_CURRENCIES)[number]["code"];

export const DEFAULT_CURRENCY: CurrencyCode = "NGN";

export function getDonationCurrency(code: string) {
    return DONATION_CURRENCIES.find(
        (currency) => currency.code === code
    );
}
