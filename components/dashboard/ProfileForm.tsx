"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ErrorState } from "@/components/dashboard/DataState";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { Field } from "@/components/dashboard/Field";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { MeProfile } from "@/lib/api-types";
import { useApiResource } from "@/lib/list-query";
import { ROLE_LABELS } from "@/lib/roles";
import { BD_PHONE_REGEX, normalizeBdPhone } from "@/lib/validation/auth";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || BD_PHONE_REGEX.test(value),
      "Enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX)"
    ),
});
type FormValues = z.infer<typeof schema>;

function ProfileEditor({ profile, onSaved }: { profile: MeProfile; onSaved: () => void }) {
  const router = useRouter();
  const [image, setImage] = useState<string | null>(profile.image);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: profile.name, phone: profile.phone ?? "" },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await apiRequest("/auth/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: values.name,
          ...(values.phone ? { phone: normalizeBdPhone(values.phone) } : {}),
          // Google profile photos are not on our upload host, so only send image when the user changes it.
          ...(image !== profile.image ? { image } : {}),
        }),
      });
      toast.success("Profile updated.");
      router.refresh(); // refreshes the name and avatar shown in the header
      onSaved();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-xl space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <ImageUploadField label="Profile photo" purpose="profile" optional value={image} onChange={setImage} />

      <Field id="name" label="Full name" error={errors.name?.message}>
        <Input id="name" autoComplete="name" {...register("name")} aria-invalid={!!errors.name} />
      </Field>

      <Field id="email" label="Email address" hint="Email cannot be changed.">
        <Input id="email" value={profile.email} readOnly disabled />
      </Field>

      <Field id="phone" label="Phone number" hint={profile.phone ? undefined : "Add your phone number so the operator can contact you about pickups."} error={errors.phone?.message}>
        <Input
          id="phone"
          type="tel"
          autoComplete="tel"
          placeholder="017XXXXXXXX"
          {...register("phone")}
          aria-invalid={!!errors.phone}
        />
      </Field>

      <p className="text-xs text-slate-500">Account type: {ROLE_LABELS[profile.role]}</p>

      <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 text-white hover:bg-emerald-700">
        {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {isSubmitting ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

export function ProfileForm() {
  const { data, error, loading, reload } = useApiResource<MeProfile>("/auth/me");

  if (loading) return <TableSkeleton rows={3} />;
  if (error || !data) return <ErrorState message={error ?? "Could not load your profile."} onRetry={reload} />;

  return <ProfileEditor key={data.name + data.phone + data.image} profile={data} onSaved={reload} />;
}
