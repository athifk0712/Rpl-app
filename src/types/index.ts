export interface Product {
  id: string;
  name: string;
  category: string;
  unit: string;
  description: string;
}

export type Stock = "tersedia" | "terbatas" | "habis";

export interface SupplierProduct {
  productId: string;
  pricePerUnit: number;
  minOrderQty: number;
  stock: Stock;
  discount?: number;
  product: Product;
}

export interface Supplier {
  id: string;
  name: string;
  logo: string;
  description: string;
  location: string;
  city: string;
  province: string;
  phone: string;
  whatsapp: string;
  email: string;
  rating: number;
  reviewCount: number;
  joinedYear: number;
  verified: boolean;
  categories: string[];
  shippingOptions: string[];
  shippingCost: Record<string, number>;
  products: SupplierProduct[];
  responseTime: string;
  minOrderValue: number;
}

export interface CompareItem {
  supplierId: string;
  productId: string;
}

export type SortOption = "price_asc" | "price_desc" | "rating" | "review";

export interface SupplierSearchParams {
  query?: string;
  category?: string;
  province?: string;
  maxPrice?: number;
  sort?: SortOption;
}

export interface SupplierListResponse {
  total: number;
  suppliers: Supplier[];
}

export interface ApiError {
  error: string;
}

export interface QuoteRequestInput {
  supplierId: string;
  productId: string;
  businessName: string;
  contactName: string;
  phone: string;
  quantity: number;
  note?: string;
}

export type QuoteField = keyof QuoteRequestInput;

export type QuoteFieldErrors = Partial<Record<QuoteField, string>>;

export type QuoteStatus = "BARU" | "DIBALAS" | "DITERIMA" | "DITOLAK" | "DIBATALKAN";

export interface QuoteRequest {
  id: number;
  code: string;
  supplierId: string;
  supplierName: string;
  productId: string;
  productName: string;
  unit: string;
  businessName: string;
  contactName: string;
  phone: string;
  quantity: number;
  unitPrice: number;
  estimatedTotal: number;
  note: string | null;
  status: QuoteStatus;
  offeredPrice: number | null;
  offeredTotal: number | null;
  replyNote: string | null;
  // Pengguna pembuat permintaan; null untuk data lama sebelum ada login.
  userId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuoteStatusUpdate {
  status: QuoteStatus;
  offeredPrice?: number;
  replyNote?: string;
}

export interface QuoteValidationError extends ApiError {
  fields: QuoteFieldErrors;
}

// ── Autentikasi (v1.1) ──────────────────────────────────────────────

export type UserRole = "ADMIN" | "PENGGUNA";

// Data akun yang aman dikirim ke browser (tanpa hash password).
export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  businessName: string | null;
  phone: string | null;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  businessName: string;
  phone: string;
}

export type RegisterField = keyof RegisterInput;

export type RegisterFieldErrors = Partial<Record<RegisterField, string>>;

export interface AuthError extends ApiError {
  fields?: RegisterFieldErrors;
}

export interface AdminUserRow extends SessionUser {
  createdAt: string;
  quoteCount: number;
}
