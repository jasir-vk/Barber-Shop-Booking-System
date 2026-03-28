import { z } from "zod/v4";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
});

export const barberRegisterSchema = registerSchema.extend({
  shop_name: z.string().min(2, "Shop name must be at least 2 characters"),
  shop_address: z.string().min(5, "Please enter a valid address"),
  shop_city: z.string().min(2, "Please enter a city"),
  shop_phone: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type BarberRegisterInput = z.infer<typeof barberRegisterSchema>;
