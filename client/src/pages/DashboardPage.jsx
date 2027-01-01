import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, CheckCircle2, Code2, Flame, Shield, Zap } from 'lucide-react';
import { Loader } from '../components/common/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { courseService } from '../services/courseService.js';
import { getLevelProgress } from '../utils/xp.js';

const UPCOMING_MODULES = [
  {
    icon: Code2,
    phase: 'Live now',
    title: 'Challenges & Live Playground',
    description: 'Solve JavaScript challenges and test HTML/CSS/JS inside a safe browser sandbox.',
    to: '/challenges',
  },
  {
    icon: Award,
    phase: 'Phase 6',
    title: 'Badges & Leaderboard',
    description: 'Track unlocked achievements, XP history, and weekly rankings with classmates.',
    to: null,
  },
];

export function DashboardPage() {
  const { user } = useAuth();
  const xpInfo = getLevelProgress(user.totalXp);

  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    let active = true;
    courseService
      .getEnrolledCourses()
      .then((res) => {
        if (active) setEnrolledCourses(res.data.courses);
      })
      .catch(() => {
        if (active) setEnrolledCourses([]);
      })
      .finally(() => {
        if (active) setLoadingCourses(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)' }}>Welcome, {user.fullName}</h1>
            <p className="text-secondary" style={{ marginTop: '0.35rem', fontSize: 'var(--text-sm)' }}>
              Signed in as <span className="mono">@{user.username}</span> ({user.email})
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span className={user.role === 'admin' ? 'tag tag-accent' : 'tag tag-primary'}>
              <Shield size={13} />
              {user.role === 'admin' ? 'Admin account' : 'Student learner'}
            </span>
            <Link to="/courses" className="btn btn-primary" id="dashboard-browse-courses-btn">
              <BookOpen size={16} />
              Browse courses
            </Link>
          </div>
        </div>

        <div className="stats-grid">
          <div className="card">
            <div className="stat-card">
              <div>
                <p className="text-muted" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>TOTAL XP</p>
                <p className="stat-value" id="stat-total-xp">{xpInfo.safeXp}</p>
              </div>
              <div className="feature-icon" style={{ marginBottom: 0 }}>
                <Zap size={18} />
              </div>
            </div>
            <p className="text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: '0.75rem' }}>
              {xpInfo.nextGoal - xpInfo.safeXp} XP to reach Level {xpInfo.level + 1}
            </p>
          </div>

          <div className="card">
            <div className="stat-card">
              <div>
                <p className="text-muted" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>CURRENT LEVEL</p>
                <p className="stat-value" id="stat-level">Lv {xpInfo.level}</p>
              </div>
              <div className="feature-icon" style={{ marginBottom: 0 }}>
                <Award size={18} />
              </div>
            </div>
            <div className="progress-track" aria-label={`Level progress: ${xpInfo.percent}%`}>
              <div className="progress-fill" style={{ width: `${xpInfo.percent}%` }} />
            </div>
          </div>

          <div className="card">
            <div className="stat-card">
              <div>
                <p className="text-muted" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>CURRENT STREAK</p>
                <p className="stat-value" id="stat-streak">{user.currentStreak}d</p>
              </div>
              <div
                className="feature-icon"
                style={{
                  marginBottom: 0,
                  backgroundColor: 'var(--color-accent-soft)',
                  color: 'var(--color-accent-text)',
                }}
              >
                <Flame size={18} />
              </div>
            </div>
            <p className="text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: '0.75rem' }}>
              Keep learning daily to build momentum
            </p>
          </div>

          <div className="card">
            <div className="stat-card">
              <div>
                <p className="text-muted" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>BEST STREAK</p>
                <p className="stat-value" id="stat-best-streak">{user.longestStreak}d</p>
              </div>
              <div className="feature-icon" style={{ marginBottom: 0 }}>
                <BookOpen size={18} />
              </div>
            </div>
            <p className="text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: '0.75rem' }}>
              All-time consecutive active days
            </p>
          </div>
        </div>

        <div className="section-header" style={{ marginBottom: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Your enrolled courses</h2>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Pick up right where you left off. Completing lessons updates your XP and streak automatically.
          </p>
        </div>

        {loadingCourses ? (
          <Loader label="Loading your courses..." />
        ) : enrolledCourses.length === 0 ? (
          <div className="card empty-state" style={{ marginBottom: 'var(--space-10)' }}>
            <h3>No courses started yet</h3>
            <p className="text-secondary">
              Explore our beginner-friendly tracks and enroll in your first course for free.
            </p>
            <Link to="/courses" className="btn btn-primary">
              Explore courses <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="card-grid card-grid-2" style={{ marginBottom: 'var(--space-10)' }}>
            {enrolledCourses.map((course) => (
              <Link
                key={course.id}
                to={`/courses/${course.slug}`}
                className="card card-interactive course-card"
              >
                <div className="course-card-top">
                  <span className="tag tag-neutral">{course.topic}</span>
                  {course.progressPercent === 100 && (
                    <span className="tag tag-success">
                      <CheckCircle2 size={12} /> Completed
                    </span>
                  )}
                </div>
                <h3 className="course-card-title">{course.title}</h3>
                <div className="course-card-progress">
                  <div className="course-card-progress-label">
                    <span>{course.completedLessons} of {course.lessonCount} lessons</span>
                    <strong>{course.progressPercent}%</strong>
                  </div>
                  <div className="progress-track" style={{ marginTop: '0.35rem', height: '8px' }}>
                    <div className="progress-fill" style={{ width: `${course.progressPercent}%` }} />
                  </div>
                </div>
                <div className="course-card-cta">
                  <span>{course.progressPercent === 100 ? 'Review course' : 'Continue course'}</span>
                  <ArrowRight size={15} />
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="section-header" style={{ marginBottom: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Coming up next</h2>
        </div>

        <div className="card-grid card-grid-2">
          {UPCOMING_MODULES.map((item) => {
            const Icon = item.icon;
            const body = (
              <>
                <span className={item.to ? 'tag tag-success' : 'tag tag-neutral'}>{item.phase}</span>
                <h3 style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.05rem' }}>
                  <Icon size={18} color="var(--color-primary)" />
                  {item.title}
                </h3>
                <p className="text-secondary" style={{ marginTop: '0.5rem', fontSize: 'var(--text-sm)' }}>
                  {item.description}
                </p>
              </>
            );
            return item.to ? (
              <Link key={item.title} to={item.to} className="card card-interactive">
                {body}
              </Link>
            ) : (
              <article key={item.title} className="card">
                {body}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
