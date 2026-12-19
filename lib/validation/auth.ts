import { z } from "zod";

export const BD_PHONE_REGEX = /^(?:\+?88)?(01[3-9]\d{8})$/;

export const normalizeBdPhone = (value: string): string => {
  const match = BD_PHONE_REGEX.exec(value.trim());
  return match ? `+88${match[1]}` : value.trim();
};

const name = z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long");
const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);
const phone = z
  .string()
  .trim()
  .regex(BD_PHONE_REGEX, "Enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX)");
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

/** Used by the Better Auth server hook (backend validation). */
export const registerSchema = z.object({ name, email, phone, password });

/** Used by the register form (adds confirm-password). */
export const registerFormSchema = registerSchema
  .extend({ confirmPassword: z.string().min(1, "Confirm your password") })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterFormInput = z.infer<typeof registerFormSchema>;
