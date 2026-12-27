export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

export interface Category {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  acceptedExamples: string[];
  pricePerKg: number;
  isActive: boolean;
  createdAt: string | null;
}

export interface Area {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string | null;
}

export interface OperatorItem {
  _id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string | null;
}

export interface OperatorDetailData extends OperatorItem {
  stats: { totalAssigned: number; byStatus: Record<string, number>; totalCollectedKg: number };
}

export interface RequestListItem {
  _id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  customer: { name: string; phone: string | null };
  operator: { _id: string; name: string } | null;
  categories: string[];
  totalEstimatedKg: number;
  totalActualKg: number | null;
  estimatedFee: number;
  finalFee: number | null;
  pickup: { address: string; areaName: string; city: string; preferredDate: string; preferredTimeSlot: string };
  schedule: { date: string; timeSlot: string } | null;
  createdAt: string;
}

export interface RequestItem {
  categoryId: string;
  categoryName: string;
  pricePerKg: number;
  estimatedWeightKg: number;
  actualWeightKg: number | null;
  description: string | null;
  imageUrl: string | null;
}

export interface Person {
  _id: string;
  name: string;
  phone: string | null;
  email: string | null;
}

export interface RequestDetail {
  _id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  estimatedFee: number;
  finalFee: number | null;
  customer: Person;
  operator: Person | null;
  items: RequestItem[];
  totalEstimatedKg: number;
  totalActualKg: number | null;
  pickup: {
    address: string;
    areaId: string;
    areaName: string;
    city: string;
    preferredDate: string;
    preferredTimeSlot: string;
    instructions: string | null;
  };
  schedule: { date: string; timeSlot: string } | null;
  collectionDetails: { collectedAt: string; notes: string | null; proofImageUrl: string | null } | null;
  rejectionReason: string | null;
  statusHistory: { status: RequestStatus; at: string; byRole: string; note: string | null }[];
  recycling: RecyclingRecord[];
  createdAt: string;
  updatedAt: string;
}

export type PaymentAttemptStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "EXPIRED";

export interface PaymentView {
  _id: string;
  requestId: string;
  requestNumber: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: string | null;
  status: PaymentAttemptStatus;
  attemptNumber: number;
  paidAt: string | null;
  createdAt: string;
}

export interface RecyclingRecord {
  categoryId: string;
  categoryName: string;
  actualWeightKg: number;
  recyclableKg: number | null;
  nonRecyclableKg: number | null;
  centerName: string | null;
  notes: string | null;
  status: "PENDING" | "PROCESSED";
  processedAt: string | null;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  city: string;
  address: string;
}

export interface RecyclingListItem extends RequestListItem {
  recycling: { processed: number; total: number };
}

export interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  requestId: string | null;
  isRead: boolean;
  createdAt: string | null;
}

export interface NamedValue {
  name: string;
  value: number;
}

export interface CustomerDashboard {
  cards: { totalRequests: number; pending: number; scheduled: number; completedCollections: number; totalWasteKg: number; totalPaid: number };
  statusOverview: { status: RequestStatus; count: number }[];
  recent: RequestListItem[];
}

export interface OperatorDashboard {
  cards: { totalAssigned: number; newAssigned: number; scheduled: number; collected: number; completed: number; totalCollectedKg: number };
  monthly: { month: string; requests: number }[];
  categories: NamedValue[];
  statusOverview: { status: RequestStatus; count: number }[];
}

export interface AdminDashboard {
  cards: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pending: number;
    scheduled: number;
    completed: number;
    totalWasteKg: number;
    totalRecycledKg: number;
    totalRevenue: number;
  };
  monthlyRequests: { month: string; requests: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
  categories: NamedValue[];
  recycling: NamedValue[];
  statusDistribution: NamedValue[];
  areaWise: { area: string; city: string; requests: number; kg: number }[];
  centers: { name: string; processedKg: number; recyclableKg: number; records: number; rate: number }[];
}

export interface MeProfile {
  _id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  role: "CUSTOMER" | "OPERATOR" | "ADMIN";
  status: "ACTIVE" | "INACTIVE";
}
