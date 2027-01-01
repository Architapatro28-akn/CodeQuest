import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  List,
  X,
  Zap,
} from 'lucide-react';
import { Loader } from '../components/common/Loader.jsx';
import { MarkdownViewer } from '../components/courses/MarkdownViewer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { courseService } from '../services/courseService.js';

export function LessonPage() {
  const { id } = useParams();
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [error, setError] = useState('');

  const loadLesson = useCallback(async () => {
    setLoading(true);
    setError('');
    setOutlineOpen(false);
    try {
      const res = await courseService.getLessonById(id);
      setLesson(res.data.lesson);
    } catch (err) {
      setError(err.message || 'Lesson not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  const handleComplete = async () => {
    setCompleting(true);
    try {
      const res = await courseService.completeLesson(lesson.id);
      const { alreadyCompleted, xpAwarded, courseProgress } = res.data;

      // Update local lesson + outline checkmark immediately
      setLesson((prev) => ({
        ...prev,
        isCompleted: true,
        outline: prev.outline.map((mod) => ({
          ...mod,
          lessons: mod.lessons.map((item) =>
            item.id === prev.id ? { ...item, isCompleted: true } : item,
          ),
        })),
      }));

      if (!alreadyCompleted) {
        await refreshUser();
        showToast(
          courseProgress.courseCompleted
            ? `Course finished! +${xpAwarded} XP earned!`
            : `Lesson completed! +${xpAwarded} XP earned.`,
          'success',
        );
      } else {
        showToast('Lesson was already completed.', 'info');
      }
    } catch (err) {
      showToast(err.message || 'Failed to mark lesson complete.', 'error');
    } finally {
      setCompleting(false);
    }
  };

  const handleCopyStarter = async () => {
    if (!lesson?.starterCode) return;
    try {
      await navigator.clipboard.writeText(lesson.starterCode.replace(/\\n/g, '\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Could not copy automatically — select the snippet manually.', 'info');
    }
  };

  if (loading) return <Loader label="Loading lesson..." />;

  if (error || !lesson) {
    return (
      <section className="page-section container">
        <div className="card empty-state">
          <h2>Lesson unavailable</h2>
          <p className="text-secondary">{error || 'This lesson could not be loaded.'}</p>
          <Link to="/courses" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to courses
          </Link>
        </div>
      </section>
    );
  }

  const starterFormatted = lesson.starterCode ? lesson.starterCode.replace(/\\n/g, '\n') : '';

  const outlineContent = (
    <nav aria-label="Course outline" className="lesson-outline">
      <div className="lesson-outline-header">
        <Link to={`/courses/${lesson.course.slug}`} className="back-link" style={{ marginBottom: 0 }}>
          <ArrowLeft size={14} /> {lesson.course.title}
        </Link>
        <button
          type="button"
          className="icon-btn outline-close-btn"
          onClick={() => setOutlineOpen(false)}
          aria-label="Close course outline"
        >
          <X size={16} />
        </button>
      </div>

      {lesson.outline.map((mod, mIdx) => (
        <div key={mod.id} className="outline-module">
          <p className="outline-module-title">
            Module {mIdx + 1}: {mod.title}
          </p>
          <ul className="outline-lesson-list">
            {mod.lessons.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/lessons/${item.id}`}
                  className={`outline-lesson-link${item.id === lesson.id ? ' active' : ''}`}
                >
                  {item.isCompleted ? (
                    <CheckCircle2 size={15} color="var(--color-success)" style={{ flexShrink: 0 }} />
                  ) : (
                    <Circle size={14} className="text-muted" style={{ flexShrink: 0 }} />
                  )}
                  <span>{item.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <section className="page-section">
      <div className="container">
        <div className="lesson-mobile-bar">
          <Link to={`/courses/${lesson.course.slug}`} className="back-link" style={{ marginBottom: 0 }}>
            <ArrowLeft size={15} /> {lesson.course.title}
          </Link>
          <button
            type="button"
            id="lesson-outline-toggle"
            className="btn btn-secondary"
            onClick={() => setOutlineOpen((prev) => !prev)}
          >
            <List size={15} /> Outline
          </button>
        </div>

        <div className="lesson-layout">
          <aside className={`lesson-sidebar card${outlineOpen ? ' open' : ''}`}>
            {outlineContent}
          </aside>

          <article className="lesson-main card">
            <div className="lesson-meta-top">
              <span className="tag tag-neutral">{lesson.module.title}</span>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="tag tag-neutral">
                  <Clock size={12} /> {lesson.estimatedMinutes} min
                </span>
                <span className="tag tag-accent">
                  <Zap size={12} /> +{lesson.xpReward} XP
                </span>
                {lesson.isCompleted && (
                  <span className="tag tag-success" id="lesson-completed-badge">
                    <CheckCircle2 size={12} /> Completed
                  </span>
                )}
              </div>
            </div>

            <h1 style={{ fontSize: 'var(--text-3xl)', marginTop: '0.75rem', marginBottom: 'var(--space-6)' }}>
              {lesson.title}
            </h1>

            <MarkdownViewer content={lesson.contentMd} />

            {starterFormatted && (
              <div className="starter-code-box">
                <div className="starter-code-header">
                  <span className="mono">Starter snippet</span>
                  <button
                    type="button"
                    id="copy-starter-btn"
                    className="copy-btn"
                    onClick={handleCopyStarter}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre>
                  <code>{starterFormatted}</code>
                </pre>
              </div>
            )}

            <div className="lesson-complete-bar">
              <div>
                <strong>{lesson.isCompleted ? 'Great job — lesson complete!' : 'Finished reading this lesson?'}</strong>
                <p className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
                  {lesson.isCompleted
                    ? 'XP for this lesson has already been added to your account.'
                    : `Mark complete to earn +${lesson.xpReward} XP and update your streak.`}
                </p>
              </div>
              <button
                type="button"
                id="lesson-complete-btn"
                className={lesson.isCompleted ? 'btn btn-secondary' : 'btn btn-primary'}
                onClick={handleComplete}
                disabled={completing || lesson.isCompleted}
              >
                <CheckCircle2 size={16} />
                {completing
                  ? 'Saving...'
                  : lesson.isCompleted
                    ? 'Completed'
                    : `Mark complete (+${lesson.xpReward} XP)`}
              </button>
            </div>

            <div className="lesson-nav-footer">
              {lesson.prevLesson ? (
                <Link to={`/lessons/${lesson.prevLesson.id}`} className="btn btn-secondary" id="lesson-prev-btn">
                  <ArrowLeft size={16} />
                  <span>{lesson.prevLesson.title}</span>
                </Link>
              ) : (
                <span />
              )}

              {lesson.nextLesson ? (
                <Link to={`/lessons/${lesson.nextLesson.id}`} className="btn btn-primary" id="lesson-next-btn">
                  <span>{lesson.nextLesson.title}</span>
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <Link to={`/courses/${lesson.course.slug}`} className="btn btn-primary" id="lesson-finish-course-btn">
                  Back to syllabus
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
