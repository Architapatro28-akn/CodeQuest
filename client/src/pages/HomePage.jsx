import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Flame,
  Play,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import teacher from '../assets/teacher.png';
const STARTER_TRACKS = [
  {
    slug: 'html-css-foundations',
    title: 'HTML & CSS Foundations',
    topic: 'Web Design',
    difficulty: 'Beginner',
    hours: '4 hrs',
    summary: 'Semantic HTML5, Flexbox, mobile-first Grid layouts, and accessible styling.',
  },
  {
    slug: 'javascript-basics',
    title: 'JavaScript Basics',
    topic: 'Programming',
    difficulty: 'Beginner',
    hours: '6 hrs',
    summary: 'Variables, functions, conditionals, arrays, and interactive web logic.',
  },
  {
    slug: 'python-fundamentals',
    title: 'Python Fundamentals',
    topic: 'General Purpose',
    difficulty: 'Beginner',
    hours: '5.5 hrs',
    summary: 'Clean readable syntax, loops, functions, lists, and dictionaries.',
  },
  {
    slug: 'sql-essentials',
    title: 'SQL Essentials',
    topic: 'Databases',
    difficulty: 'Intermediate',
    hours: '4.5 hrs',
    summary: 'Normalized schemas, SELECT queries, JOINs, and GROUP BY aggregation.',
  },
];

const STEPS = [
  {
    icon: BookOpen,
    title: 'Follow structured courses',
    description: 'Short, focused lessons organized into clear modules with real starter code you can inspect immediately.',
  },
  {
    icon: Code2,
    title: 'Solve hands-on challenges',
    description: 'Practice in a safe browser workspace with instant test feedback, gentle hints, and zero setup friction.',
  },
  {
    icon: Trophy,
    title: 'Earn XP and keep your streak',
    description: 'Unlock achievement badges, level up transparently, and see how you progress alongside fellow learners.',
  },
];

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const [ranDemo, setRanDemo] = useState(false);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>Learn to code through practice, not passive videos.</h1>
            <p className="hero-subtitle">
              CodeQuest brings structured lessons, interactive JavaScript challenges,
              a live sandbox, and XP streaks into one calm, responsive workspace built
              for beginners and computer science students.
            </p>

            <div className="hero-actions">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                id="hero-primary-cta"
                className="btn btn-primary btn-lg"
              >
                {isAuthenticated ? 'Go to dashboard' : 'Start learning free'}
                <ArrowRight size={18} />
              </Link>
              <Link to="/courses" id="hero-secondary-cta" className="btn btn-secondary btn-lg">
                Explore tracks
              </Link>
            </div>

            <div className="hero-metrics">
              <span><strong>4</strong> starter tracks</span>
              <span><strong>16</strong> bite-sized lessons</span>
              <span><strong>6</strong> coding challenges</span>
            </div>
          </div>
          <div className="hero-art">
              <img
                  src={teacher}
                      alt="CodeQuest teacher"
                          className="teacher-avatar"
                            />
                            </div>

          <div className="code-window" aria-label="Interactive code example preview">
            <div className="code-window-bar">
              <div className="code-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="mono">quest.js</span>
              <button
                type="button"
                id="hero-run-preview-btn"
                onClick={() => setRanDemo((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  border: 'none',
                  background: 'hsla(170, 62%, 44%, 0.2)',
                  color: 'hsl(168, 72%, 72%)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Play size={12} />
                {ranDemo ? 'Reset' : 'Run'}
              </button>
            </div>
            <pre>
              <code>
                <span className="code-com">// Calculate your CodeQuest level from XP</span>
                {'\n'}
                <span className="code-kw">function</span>{' '}
                <span className="code-fn">calculateLevel</span>(xp) {'{\n'}
                {'  '}
                <span className="code-kw">return</span> Math.
                <span className="code-fn">floor</span>(Math.
                <span className="code-fn">sqrt</span>(xp /{' '}
                <span className="code-num">100</span>)) +{' '}
                <span className="code-num">1</span>;{'\n'}
                {'}'}
                {'\n\n'}
                <span className="code-kw">const</span> myXp ={' '}
                <span className="code-num">420</span>;{'\n'}
                console.<span className="code-fn">log</span>(
                <span className="code-str">`Level ${'{'}calculateLevel(myXp){'}'} ready!`</span>
                );
              </code>
            </pre>
            <div className="code-window-output">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={14} />
                {ranDemo ? 'Output: Level 3 ready! (+50 XP earned)' : 'Click Run to preview output'}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'hsl(38, 92%, 68%)' }}>
                <Flame size={13} /> 4-day streak
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>A clear path from first line to real fluency</h2>
            <p className="text-secondary">
              Every lesson feeds straight into practice, so concepts stick without overwhelming walls of text.
            </p>
          </div>

          <div className="card-grid card-grid-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article key={step.title} className="card">
                  <div className="feature-icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <h3>{step.title}</h3>
                  <p className="text-secondary" style={{ marginTop: '0.5rem', fontSize: 'var(--text-sm)' }}>
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="tracks">
        <div className="container">
          <div className="section-header">
            <h2>Starter learning tracks</h2>
            <p className="text-secondary">
              Loaded directly from the CodeQuest MySQL database. Pick a track to inspect its syllabus.
            </p>
          </div>

          <div className="card-grid card-grid-4">
            {STARTER_TRACKS.map((track) => (
              <Link
                key={track.slug}
                to={`/courses/${track.slug}`}
                className="card card-interactive"
                style={{ display: 'flex', flexDirection: 'column' }}
              >
                <span className={track.difficulty === 'Beginner' ? 'tag tag-primary' : 'tag tag-accent'} style={{ alignSelf: 'flex-start' }}>
                  {track.difficulty}
                </span>
                <h3 style={{ marginTop: '0.9rem', fontSize: '1.1rem' }}>{track.title}</h3>
                <p className="text-secondary" style={{ marginTop: '0.5rem', fontSize: 'var(--text-sm)', flex: 1 }}>
                  {track.summary}
                </p>
                <div className="track-meta">
                  <span>{track.topic}</span>
                  <span>{track.hours}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
