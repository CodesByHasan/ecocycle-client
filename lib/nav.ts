import {
  ClipboardList,
  CreditCard,
  Inbox,
  LayoutDashboard,
  MapPin,
  PackagePlus,
  Recycle,
  Sparkles,
  Tags,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { AppRole } from "./roles";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const NAV_ITEMS: Record<AppRole, NavItem[]> = {
  CUSTOMER: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/request-pickup", label: "Request pickup", icon: PackagePlus },
    { href: "/dashboard/requests", label: "My requests", icon: ClipboardList },
    { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/assistant", label: "AI assistant", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  OPERATOR: [
    { href: "/operator/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/operator/requests", label: "Assigned requests", icon: Inbox },
    { href: "/operator/recycling", label: "Recycling", icon: Recycle },
  ],
  ADMIN: [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/admin/requests", label: "Requests", icon: ClipboardList },
    { href: "/admin/categories", label: "Categories", icon: Tags },
    { href: "/admin/operators", label: "Operators", icon: Users },
    { href: "/admin/areas", label: "Areas", icon: MapPin },
  ],
};
