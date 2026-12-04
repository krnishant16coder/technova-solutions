export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://technova.example").replace(/\/$/, "");

export const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Work", to: "/portfolio" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

export const BUDGET_CURRENCIES = ["INR", "USD", "EUR", "GBP", "AUD", "CAD", "SGD", "AED"] as const;

export const TIMELINES = [
  "Less than 1 month",
  "1-2 months",
  "2-3 months",
  "3-6 months",
  "More than 6 months",
  "Not sure yet",
];

export const INQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "PROPOSAL_SENT",
  "CONVERTED",
  "REJECTED",
  "CLOSED",
] as const;

export const STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  IN_DISCUSSION: "In discussion",
  PROPOSAL_SENT: "Proposal sent",
  CONVERTED: "Converted",
  REJECTED: "Rejected",
  CLOSED: "Closed",
  DRAFT: "Draft",
  PUBLISHED: "Published",
};
