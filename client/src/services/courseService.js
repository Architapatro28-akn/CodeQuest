import { apiRequest } from './api.js';

export const courseService = {
  listCourses({ search = '', topic = '', difficulty = '' } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (topic.trim()) params.set('topic', topic.trim());
    if (difficulty.trim()) params.set('difficulty', difficulty.trim());

    const query = params.toString();
    return apiRequest(`/courses${query ? `?${query}` : ''}`);
  },

  getEnrolledCourses() {
    return apiRequest('/courses/enrolled');
  },

  getCourseBySlug(slug) {
    return apiRequest(`/courses/${encodeURIComponent(slug)}`);
  },

  enrollInCourse(courseId) {
    return apiRequest(`/courses/${courseId}/enroll`, {
      method: 'POST',
    });
  },

  getLessonById(lessonId) {
    return apiRequest(`/lessons/${lessonId}`);
  },

  completeLesson(lessonId) {
    return apiRequest(`/lessons/${lessonId}/complete`, {
      method: 'POST',
    });
  },
};
