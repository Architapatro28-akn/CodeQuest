import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Zap } from 'lucide-react';

function getDifficultyClass(difficulty) {
  if (difficulty === 'beginner') return 'tag tag-primary';
  if (difficulty === 'intermediate') return 'tag tag-accent';
  return 'tag tag-neutral';
}

function capitalize(text = '') {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

export function CourseCard({ course }) {
  const isComplete = course.isEnrolled && course.progressPercent === 100;

  return (
    <Link
      to={`/courses/${course.slug}`}
      className="card card-interactive course-card"
      id={`course-card-${course.slug}`}
    >
      <div className="course-card-top">
        <span className={getDifficultyClass(course.difficulty)}>
          {capitalize(course.difficulty)}
        </span>
        {isComplete ? (
          <span className="tag tag-success">
            <CheckCircle2 size={12} /> Completed
          </span>
        ) : course.isEnrolled ? (
          <span className="tag tag-neutral">Enrolled</span>
        ) : (
          <span className="tag tag-neutral">{course.topic}</span>
        )}
      </div>

      <h3 className="course-card-title">{course.title}</h3>
      <p className="text-secondary course-card-desc">{course.description}</p>

      <div className="course-card-stats">
        <span><BookOpen size={14} /> {course.lessonCount} lessons</span>
        <span><Clock size={14} /> {course.estimatedHours} hrs</span>
        <span><Zap size={14} /> {course.totalXp} XP</span>
      </div>

      {course.isEnrolled && (
        <div className="course-card-progress">
          <div className="course-card-progress-label">
            <span>Progress</span>
            <span>{course.completedLessons}/{course.lessonCount} ({course.progressPercent}%)</span>
          </div>
          <div className="progress-track" style={{ marginTop: '0.35rem', height: '7px' }}>
            <div className="progress-fill" style={{ width: `${course.progressPercent}%` }} />
          </div>
        </div>
      )}

      <div className="course-card-cta">
        <span>{isComplete ? 'Review course' : course.isEnrolled ? 'Continue learning' : 'View syllabus'}</span>
        <ArrowRight size={15} />
      </div>
    </Link>
  );
}
