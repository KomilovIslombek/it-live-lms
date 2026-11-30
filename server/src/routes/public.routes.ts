import { Router } from "express";
import {
  getPublicCourse,
  getPublicStats,
  listPublicCategories,
  listPublicCourses,
  listPublicLevels,
  listPublicMentors,
} from "../controllers/public.controller.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "public, max-age=60");
  next();
});

router.get("/courses", listPublicCourses);
router.get("/courses/:id", getPublicCourse);
router.get("/categories", listPublicCategories);
router.get("/levels", listPublicLevels);
router.get("/mentors", listPublicMentors);
router.get("/stats", getPublicStats);

export default router;
