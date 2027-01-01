import { findLessonWithContext } from '../models/lessonModel.js';
import { completeLessonTransaction } from '../services/progressService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getLessonById = asyncHandler(async (req, res) => {
  const lessonId = Number(req.params.id);
  const lesson = await findLessonWithContext(lessonId, req.user.id);

  if (!lesson) {
    throw new ApiError(404, 'Lesson not found.');
  }

  res.status(200).json({
    success: true,
    data: { lesson },
  });
});

export const completeLesson = asyncHandler(async (req, res) => {
  const lessonId = Number(req.params.id);
  const result = await completeLessonTransaction(req.user.id, lessonId);

  let message = 'Lesson already completed.';
  if (!result.alreadyCompleted) {
    message = result.courseProgress.courseCompleted
      ? `Lesson completed! +${result.xpAwarded} XP earned — you finished the course!`
      : `Lesson completed! +${result.xpAwarded} XP earned.`;
  }

  res.status(200).json({
    success: true,
    message,
    data: result,
  });
});
