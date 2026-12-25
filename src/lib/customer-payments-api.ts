import { API_BASE_URL, readApiError } from "@/lib/auth-api";

export type CustomerPayment = {
  _id: string;
  transactionId: string;
  bookingId: string;
  bookingNumber: string;
  packageName: string;
  paymentDate: string | null;
  paymentMethod: string;
  amount: number;
  status: string;
};

export type CustomerPaymentStats = {
  totalAmountPaid: number;
  successfulTransactions: number;
  pendingPayments: number;
  failedTransactions: number;
};

export type CustomerPaymentsQuery = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  paymentDate?: string;
};

export type CustomerPaymentsPagination = {
  totalPayments: number;
  currentPage: number;
  totalPages: number;
  limit: number;
};

export type CustomerPaymentsResponse = {
  user: {
    name: string;
    email: string;
    image: string | null;
    role: string;
  };
  data: CustomerPayment[];
  stats: CustomerPaymentStats;
  pagination: CustomerPaymentsPagination;
};

function createQueryString(query: CustomerPaymentsQuery) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export async function fetchCustomerPayments(query: CustomerPaymentsQuery = {}) {
  const response = await fetch(`${API_BASE_URL}/api/customer/payments${createQueryString(query)}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load your payment history."));
  }

  const payload = await response.json() as Partial<CustomerPaymentsResponse>;
  if (!payload.data || !payload.pagination || !payload.stats || !payload.user) {
    throw new Error("The payment history response was incomplete.");
  }

  return payload as CustomerPaymentsResponse;
}

export async function initializeCustomerPayment(bookingId: string) {
  const response = await fetch(`${API_BASE_URL}/api/customer/payments/initialize`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingId }),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to initialize payment."));
  }

  return response.json();
}
