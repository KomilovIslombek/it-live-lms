import express from "express";
import {
  listMyExerciseSubmissions,
  listMySubmissions,
  submitHomework,
} from "../controllers/submission.controller.js";
import {
  askQuestion,
  deleteMyQuestion,
  listLessonQuestions,
} from "../controllers/qa.controller.js";
import { uploadSubmissionFiles } from "../utils/upload.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { studentEnrolled as enrolled } from "../middleware/course-access.middleware.js";
import {
  completeLesson,
  getMyCourse,
  getMyExam,
  getMyLesson,
  listMyCourses,
  listMyResults,
  submitAttempt,
  uncompleteLesson,
} from "../controllers/student.controller.js";

const router = express.Router();

router.use(requireAuth, requireRole("student"));

router.get("/courses", listMyCourses);
router.get("/courses/:id", enrolled("course", "id"), getMyCourse);

router.get("/lessons/:id", enrolled("lesson", "id"), getMyLesson);
router.post("/lessons/:id/complete", enrolled("lesson", "id"), completeLesson);
router.delete(
  "/lessons/:id/complete",
  enrolled("lesson", "id"),
  uncompleteLesson,
);

router.get("/exams/:id", enrolled("exam", "id"), getMyExam);
router.post("/exams/:id/attempts", enrolled("exam", "id"), submitAttempt);

router.get(
  "/exercises/:id/submissions",
  enrolled("exercise", "id"),
  listMyExerciseSubmissions,
);
router.post(
  "/exercises/:id/submissions",
  enrolled("exercise", "id"),
  uploadSubmissionFiles,
  submitHomework,
);
router.get("/submissions", listMySubmissions);

router.get("/lessons/:id/qa", enrolled("lesson", "id"), listLessonQuestions);
router.post("/lessons/:id/qa", enrolled("lesson", "id"), askQuestion);
router.delete("/qa/:id", enrolled("qa", "id"), deleteMyQuestion);

router.get("/results", listMyResults);

export default router;
