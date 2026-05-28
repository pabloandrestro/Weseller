export interface TechnicalSpec {
  name: string;
  value: string;
}

export interface OptimizedProduct {
  title: string;
  categoryRecommendation: string;
  technicalSpecs: TechnicalSpec[];
  sellingPoints: string[];
  seoDescription: string;
  keywords: string[];
}

export interface InquiryLog {
  id: string;
  timestamp: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  comments: string;
  status: "Pendiente" | "Contactado";
}

export type MarketplaceType = "mercadolibre" | "falabella" | "ripley" | "paris";

export interface CalculatorInput {
  costPrice: number;
  sellPrice: number;
  marketplace: MarketplaceType;
  packageWeight: number; // in kgs
  categoryFeePct: number; // customizable percentage
}

export interface CalculatorResult {
  costPrice: number;
  sellPrice: number;
  ivaCost: number;     // 19% IVA on sale
  ivaCredit: number;   // 19% IVA on purchase
  netIva: number;      // ivaCost - ivaCredit (VAT to pay)
  commission: number;  // Marketplace commission amount
  shippingCost: number;// Freight estimate based on marketplace rules
  netProfit: number;
  roi: number;         // netProfit / costPrice
  marginPct: number;   // netProfit / sellPrice
}
