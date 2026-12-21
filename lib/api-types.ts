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

export interface RecyclingCenterItem {
  _id: string;
  name: string;
  address: string;
  city: string;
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
  paymentDetails: { paidAt: string; amount: number } | null;
  recyclingDetails: {
    processedAt: string;
    recycledWeightKg: number;
    nonRecycledWeightKg: number;
    centerId: string | null;
    centerName: string | null;
    notes: string | null;
  } | null;
  rejectionReason: string | null;
  statusHistory: { status: RequestStatus; at: string; byRole: string; note: string | null }[];
  createdAt: string;
  updatedAt: string;
}
