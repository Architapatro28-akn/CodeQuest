import {
  enrollUserInCourse,
  findCourseDetailBySlug,
  findPublishedCourseById,
  listCourseTopics,
  listEnrolledCourses,
  listPublishedCourses,
} from '../models/courseModel.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCourses = asyncHandler(async (req, res) => {
  const { search = '', topic = '', difficulty = '' } = req.query;
  const userId = req.user?.id || null;

  const [courses, topics] = await Promise.all([
    listPublishedCourses({ search, topic, difficulty, userId }),
    listCourseTopics(),
  ]);

  res.status(200).json({
    success: true,
    data: { courses, topics },
  });
});

export const getMyEnrolledCourses = asyncHandler(async (req, res) => {
  const courses = await listEnrolledCourses(req.user.id);
  res.status(200).json({
    success: true,
    data: { courses },
  });
});

export const getCourseBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const userId = req.user?.id || null;

  const course = await findCourseDetailBySlug(slug, userId);
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  res.status(200).json({
    success: true,
    data: { course },
  });
});

export const enrollInCourse = asyncHandler(async (req, res) => {
  const courseId = Number(req.params.id);
  const course = await findPublishedCourseById(courseId);
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  const result = await enrollUserInCourse(req.user.id, courseId);
  res.status(result.alreadyEnrolled ? 200 : 201).json({
    success: true,
    message: result.alreadyEnrolled
      ? `You are already enrolled in ${course.title}.`
      : `Enrolled in ${course.title}! Ready to start learning.`,
    data: result,
  });
});
