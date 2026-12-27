/** Cálculos de la calculadora de proyectos (compartidos entre el editor y la presentación). */

export const VAT_RATE = 0.21;

export type QuoteLine = {
  id: string;
  name: string;
  description: string;
  qty: number;
  price: number;
  billing: "unico" | "mensual";
};

export type QuoteData = {
  title: string;
  clientName: string;
  clientCompany: string;
  leadId: number | null;
  lines: QuoteLine[];
  discountType: "pct" | "eur";
  discountValue: number;
  includeVat: boolean;
  notes: string;
};

export function computeTotals(quote: Pick<QuoteData, "lines" | "discountType" | "discountValue" | "includeVat">) {
  const sum = (billing: QuoteLine["billing"]) =>
    quote.lines.filter((line) => line.billing === billing).reduce((total, line) => total + line.qty * line.price, 0);

  const oneTimeSubtotal = sum("unico");
  const monthlySubtotal = sum("mensual");
  // El descuento se aplica al pago único (el proyecto), no a la cuota mensual.
  const rawDiscount =
    quote.discountType === "pct" ? (oneTimeSubtotal * Math.min(Math.max(quote.discountValue, 0), 100)) / 100 : quote.discountValue;
  const discount = Math.min(Math.max(rawDiscount, 0), oneTimeSubtotal);
  const oneTimeNet = oneTimeSubtotal - discount;
  const oneTimeVat = quote.includeVat ? oneTimeNet * VAT_RATE : 0;
  const monthlyVat = quote.includeVat ? monthlySubtotal * VAT_RATE : 0;

  return {
    oneTimeSubtotal,
    discount,
    oneTimeNet,
    oneTimeVat,
    oneTimeTotal: oneTimeNet + oneTimeVat,
    monthlySubtotal,
    monthlyVat,
    monthlyTotal: monthlySubtotal + monthlyVat,
  };
}

const moneyFormat = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
  useGrouping: "always",
});

export function formatMoney(value: number) {
  return moneyFormat.format(Math.round(value * 100) / 100);
}

export function newLineId() {
  return Math.random().toString(36).slice(2, 10);
}
