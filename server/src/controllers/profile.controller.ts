import type { Request, Response } from "express";
import {
  findPasswordHash,
  findUserDetailsById,
  passwordMatches,
  updateUser,
} from "../services/user.service.js";
import {
  changePasswordSchema,
  updateProfileSchema,
} from "../schemas/profile.schema.js";
import { sendFieldError, sendValidationError } from "../utils/http.js";
import { deleteStoredFile, uploadedPath } from "../utils/upload.js";
import { UNIQUE_VIOLATION, pgError } from "../utils/pg-errors.js";

async function activeSelf(req: Request, res: Response) {
  const user = await findUserDetailsById(Number(req.user?.sub));
  if (!user || !user.status) {
    res.status(401).json({ error: "Session expired or invalid" });
    return null;
  }
  return user;
}

export async function getProfile(req: Request, res: Response) {
  const user = await activeSelf(req, res);
  if (!user) return;
  return res.status(200).json({ user });
}

export async function updateProfile(req: Request, res: Response) {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const before = await activeSelf(req, res);
  if (!before) return;

  const photo = uploadedPath(req, "profile_img");
  const changes = { ...parsed.data, ...(photo ? { profile_img: photo } : {}) };
  if (Object.keys(changes).length === 0) {
    return res.status(400).json({ error: "Nothing to update" });
  }

  try {
    const user = await updateUser(before.id, changes);
    if (photo) await deleteStoredFile(before.profile_img);
    return res.status(200).json({ user });
  } catch (err) {
    if (pgError(err).code === UNIQUE_VIOLATION) {
      return res.status(409).json({
        error: "This email is already used by another user",
        details: { email: ["Already in use"] },
      });
    }
    throw err;
  }
}

export async function changePassword(req: Request, res: Response) {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const user = await activeSelf(req, res);
  if (!user) return;

  const hash = await findPasswordHash(user.id);
  if (!hash || !(await passwordMatches(parsed.data.current_password, hash))) {
    return sendFieldError(res, "current_password", "Wrong password");
  }

  await updateUser(user.id, { password: parsed.data.new_password });
  return res.status(204).end();
}
