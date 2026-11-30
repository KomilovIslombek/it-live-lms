import { Router } from "express";
import {
  listPublicCategories,
  listPublicCourses,
  listPublicMentors,
} from "../controllers/public.controller.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "public, max-age=60");
  next();
});

router.get("/courses", listPublicCourses);
router.get("/categories", listPublicCategories);
router.get("/mentors", listPublicMentors);

export default router;
