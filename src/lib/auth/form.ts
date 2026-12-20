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
