import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { uploadProfileImage } from "../utils/upload.js";
import {
  changePassword,
  getProfile,
  updateProfile,
} from "../controllers/profile.controller.js";

const router = Router();

router.use(requireAuth);
router.get("/", getProfile);
router.patch("/", uploadProfileImage, updateProfile);
router.patch("/password", changePassword);

export default router;
