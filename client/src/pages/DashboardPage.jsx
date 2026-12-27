import { Award, BookOpen, Code2, Flame, Shield, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getLevelProgress } from '../utils/xp.js';

const UPCOMING_MODULES = [
  {
    icon: BookOpen,
    phase: 'Phase 4',
    title: 'Courses & Lesson Reader',
    description: 'Enroll in tracks, read interactive Markdown lessons, and earn XP on completion.',
  },
  {
    icon: Code2,
    phase: 'Phase 5',
    title: 'Challenges & Live Playground',
    description: 'Solve JavaScript challenges and test HTML/CSS/JS inside a safe browser sandbox.',
  },
  {
    icon: Award,
    phase: 'Phase 6',
    title: 'Badges & Leaderboard',
    description: 'Track unlocked achievements, XP history, and weekly rankings with classmates.',
  },
];

export function DashboardPage() {
  const { user } = useAuth();
  const xpInfo = getLevelProgress(user.totalXp);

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
          <span className={user.role === 'admin' ? 'tag tag-accent' : 'tag tag-primary'}>
            <Shield size={13} />
            {user.role === 'admin' ? 'Admin account' : 'Student learner'}
          </span>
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
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Next modules arriving in your workspace</h2>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Authentication and live profile loading from MySQL are active. Here is what plugs in next.
          </p>
        </div>

        <div className="card-grid card-grid-3">
          {UPCOMING_MODULES.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="card">
                <span className="tag tag-neutral">{item.phase}</span>
                <h3 style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.05rem' }}>
                  <Icon size={18} color="var(--color-primary)" />
                  {item.title}
                </h3>
                <p className="text-secondary" style={{ marginTop: '0.5rem', fontSize: 'var(--text-sm)' }}>
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
