import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Lock,
  Zap,
} from 'lucide-react';
import { Loader } from '../components/common/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { courseService } from '../services/courseService.js';

export function CourseDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseService.getCourseBySlug(slug);
      setCourse(res.data.course);
    } catch (err) {
      setError(err.message || 'Course not found.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const handleEnrollOrStart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/courses/${slug}` } } });
      return;
    }

    if (course.isEnrolled) {
      navigate(`/lessons/${course.nextLessonId}`);
      return;
    }

    setEnrolling(true);
    try {
      const res = await courseService.enrollInCourse(course.id);
      showToast(res.message || 'Enrolled successfully!', 'success');
      await loadCourse();
      if (course.nextLessonId) {
        navigate(`/lessons/${course.nextLessonId}`);
      }
    } catch (err) {
      showToast(err.message || 'Could not enroll in course.', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <Loader label="Loading course syllabus..." />;

  if (error || !course) {
    return (
      <section className="page-section container">
        <div className="card empty-state">
          <h2>Course unavailable</h2>
          <p className="text-secondary">{error || 'This course does not exist.'}</p>
          <Link to="/courses" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to courses
          </Link>
        </div>
      </section>
    );
  }

  const isComplete = course.isEnrolled && course.progressPercent === 100;

  return (
    <section className="page-section">
      <div className="container">
        <Link to="/courses" className="back-link">
          <ArrowLeft size={15} /> All courses
        </Link>

        <div className="card course-hero">
          <div className="course-hero-content">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className={course.difficulty === 'beginner' ? 'tag tag-primary' : 'tag tag-accent'}>
                {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
              </span>
              <span className="tag tag-neutral">{course.topic}</span>
              {isComplete && (
                <span className="tag tag-success">
                  <CheckCircle2 size={12} /> Completed
                </span>
              )}
            </div>

            <h1 style={{ fontSize: 'var(--text-3xl)', marginTop: '0.85rem' }}>{course.title}</h1>
            <p className="text-secondary" style={{ marginTop: '0.6rem', maxWidth: '640px' }}>
              {course.description}
            </p>

            <div className="course-hero-stats">
              <span><BookOpen size={15} /> {course.moduleCount} modules · {course.lessonCount} lessons</span>
              <span><Clock size={15} /> {course.estimatedHours} hrs</span>
              <span><Zap size={15} /> {course.totalXp} total XP</span>
            </div>
          </div>

          <div className="course-hero-action">
            {course.isEnrolled && (
              <div style={{ width: '100%', marginBottom: '0.9rem' }}>
                <div className="course-card-progress-label">
                  <span>Your progress</span>
                  <strong>{course.completedLessons}/{course.lessonCount} ({course.progressPercent}%)</strong>
                </div>
                <div className="progress-track" style={{ marginTop: '0.4rem' }}>
                  <div className="progress-fill" style={{ width: `${course.progressPercent}%` }} />
                </div>
              </div>
            )}

            <button
              type="button"
              id="course-enroll-cta"
              className="btn btn-primary btn-lg btn-block"
              onClick={handleEnrollOrStart}
              disabled={enrolling}
            >
              {enrolling
                ? 'Enrolling...'
                : !isAuthenticated
                  ? 'Sign in to start'
                  : isComplete
                    ? 'Review course'
                    : course.isEnrolled
                      ? 'Continue learning'
                      : 'Enroll free & start'}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        <div className="syllabus-section">
          <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-5)' }}>Course syllabus</h2>

          <div className="module-list">
            {course.modules.map((mod, mIdx) => (
              <div key={mod.id} className="card module-card">
                <div className="module-header">
                  <div>
                    <span className="text-muted" style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                      MODULE {mIdx + 1}
                    </span>
                    <h3 style={{ marginTop: '0.2rem' }}>{mod.title}</h3>
                    {mod.description && (
                      <p className="text-secondary" style={{ fontSize: 'var(--text-sm)', marginTop: '0.25rem' }}>
                        {mod.description}
                      </p>
                    )}
                  </div>
                </div>

                <ul className="lesson-list">
                  {mod.lessons.map((lesson) => {
                    const inner = (
                      <>
                        <span className="lesson-row-left">
                          {!isAuthenticated ? (
                            <Lock size={16} className="text-muted" />
                          ) : lesson.isCompleted ? (
                            <CheckCircle2 size={17} color="var(--color-success)" />
                          ) : (
                            <Circle size={16} className="text-muted" />
                          )}
                          <span className="lesson-row-title">{lesson.title}</span>
                        </span>
                        <span className="lesson-row-meta">
                          <span>{lesson.estimatedMinutes} min</span>
                          <span className="tag tag-accent">+{lesson.xpReward} XP</span>
                        </span>
                      </>
                    );

                    return (
                      <li key={lesson.id}>
                        {isAuthenticated ? (
                          <Link
                            to={`/lessons/${lesson.id}`}
                            className={`lesson-row${lesson.isCompleted ? ' completed' : ''}`}
                            id={`syllabus-lesson-${lesson.id}`}
                          >
                            {inner}
                          </Link>
                        ) : (
                          <Link
                            to="/login"
                            state={{ from: { pathname: `/lessons/${lesson.id}` } }}
                            className="lesson-row"
                          >
                            {inner}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
