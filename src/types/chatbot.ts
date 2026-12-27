export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ChatMenuItem = {
  name: string;
  description: string;
  category: string;
};

export type ChatRecommendation = {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  pricePerPerson: number;
  minGuests: number | null;
  menuItems: ChatMenuItem[];
  guestCount: number | null;
  estimatedTotal: number | null;
  budget: number | null;
  meetsMinimum: boolean | null;
  withinBudget: boolean | null;
  detailsPath: string;
};

export type ChatApiResponse = {
  message: string;
  recommendations: ChatRecommendation[];
  packageDataAvailable: boolean;
  packageDataWarning?: string;
};
