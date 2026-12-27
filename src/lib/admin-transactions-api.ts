import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type AdminTransaction = {
  id: string;
  transactionId: string;
  bookingId: string;
  bookingNumber: string;
  customer: {
    name: string;
    email: string;
    image: string | null;
  };
  manager: {
    name: string;
    businessName: string;
  };
  packageName: string;
  amount: number;
  method: string;
  paymentDate: string | null;
  status: "pending" | "paid" | "failed" | "refunded";
};

export type AdminAwaitingPayment = {
  id: string;
  bookingNumber: string;
  customerName: string;
  managerName: string;
  packageName: string;
  eventDate: string | null;
  amount: number;
  paymentStatus: string;
};

export type AdminTransactionResponse = {
  data: AdminTransaction[];
  stats: {
    totalRevenueReceived: number;
    successfulTransactions: number;
    pendingTransactions: number;
    failedTransactions: number;
    refundedTransactions: number;
  };
  monthlyRevenue: Array<{
    key: string;
    month: string;
    amount: number;
  }>;
  awaitingPayment: AdminAwaitingPayment[];
  filters: {
    managers: Array<{
      id: string;
      name: string;
      businessName: string;
    }>;
    methods: string[];
  };
  pagination: {
    totalTransactions: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

export type AdminTransactionQuery = {
  page?: number;
  limit?: number;
  search?: string;
  transactionId?: string;
  bookingNumber?: string;
  customerSearch?: string;
  manager?: string;
  status?: string;
  method?: string;
  paymentDate?: string;
};

async function request<T>(path: string) {
  const response = await authenticatedFetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load platform transactions."));
  }

  return await response.json() as T;
}

export async function fetchAdminTransactions(query: AdminTransactionQuery = {}) {
  const params = new URLSearchParams({
    page: String(query.page || 1),
    limit: String(query.limit || 6),
    manager: query.manager || "all",
    status: query.status || "all",
    method: query.method || "all",
  });

  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.transactionId?.trim()) params.set("transactionId", query.transactionId.trim());
  if (query.bookingNumber?.trim()) params.set("bookingNumber", query.bookingNumber.trim());
  if (query.customerSearch?.trim()) params.set("customerSearch", query.customerSearch.trim());
  if (query.paymentDate) params.set("paymentDate", query.paymentDate);

  return request<AdminTransactionResponse>(`/api/admin/transactions?${params.toString()}`);
}
