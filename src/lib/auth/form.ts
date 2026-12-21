import { z } from "zod";

export const credentials = z.object({
  email: z.string().trim().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password."),
});

export const signup = credentials.extend({
  name: z.string().trim().min(1, "Enter your full name.").max(100),
  password: z.string().min(6, "Use at least 6 characters.").max(128)
    .regex(/[A-Z]/, "Include an uppercase letter.")
    .regex(/[a-z]/, "Include a lowercase letter."),
  phone: z.string().trim().regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Enter a Bangladesh mobile number."),
  district: z.string().min(1, "Choose your district."),
  role: z.enum(["user", "operator"]),
  farmName: z.string().trim().max(120).optional(),
}).refine(data => data.role !== "operator" || !!data.farmName, {
  path: ["farmName"], message: "Enter your farm or group name.",
});

type ProfileValues = {
  name: string;
  role?: string | null;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  farmName?: string | null;
};

const editable = z.object({
  name: signup.shape.name,
  phone: signup.shape.phone,
  district: signup.shape.district,
  address: z.string().trim().max(500),
  farmName: z.string().trim().min(1, "Enter your farm or group name.").max(120),
}).partial();

export function profileChanges(current: ProfileValues, form: FormData) {
  const changes: Record<string, string> = {};
  for (const key of editable.keyof().options) {
    if (key === "farmName" && current.role !== "operator") continue;
    const value = form.get(key);
    if (typeof value === "string" && value.trim() !== (current[key] ?? "")) changes[key] = value.trim();
  }
  return editable.safeParse(changes);
}
