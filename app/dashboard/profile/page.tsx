import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ProfileForm } from "@/components/dashboard/ProfileForm";

export const metadata: Metadata = { title: "Profile" };

export default function CustomerProfilePage() {
  return (
    <div>
      <PageHeader title="My profile" description="View and update your personal details." />
      <ProfileForm />
    </div>
  );
}
