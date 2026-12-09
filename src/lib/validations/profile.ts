import { z } from "zod";

export const profileSchema = z.object({
  username: z
    .string()
    .min(3, "Mínimo de 3 caracteres")
    .max(30, "Máximo de 30 caracteres")
    .regex(/^[a-z0-9_]+$/, "Apenas letras minúsculas, números e underscore"),

  full_name: z
    .string()
    .min(2, "Nome deve ter no mínimo 2 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .optional()
    .or(z.literal("")),

  bio: z
    .string()
    .max(280, "Bio deve ter até 280 caracteres")
    .optional()
    .or(z.literal("")),

  website: z
    .string()
    .optional()
    .or(z.literal(""))
    .transform((val) => {
      if (!val) return val;
      if (!/^https?:\/\//i.test(val)) {
        return `https://${val}`;
      }
      return val;
    })
    .refine((val) => {
      if (!val) return true;
      try {
        new URL(val);
        return true;
      } catch {
        return false;
      }
    }, "URL inválida"),
});

export type ProfileInput = z.infer<typeof profileSchema>;
