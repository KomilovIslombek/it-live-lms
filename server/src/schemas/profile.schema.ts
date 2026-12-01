import { z } from "zod";
import { createUserSchema } from "./user.schema.js";

export const updateProfileSchema = createUserSchema
  .pick({
    full_name: true,
    email: true,
    job: true,
    experience: true,
    website: true,
    info: true,
    facebook: true,
    telegram: true,
    linkedin: true,
    instagram: true,
    github: true,
  })
  .partial();

export const changePasswordSchema = z.object({
  current_password: z.string().min(1).max(72),
  new_password: z.string().min(8).max(72),
});
