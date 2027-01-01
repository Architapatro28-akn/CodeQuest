import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { Loader } from '../components/common/Loader.jsx';
import { CourseCard } from '../components/courses/CourseCard.jsx';
import { courseService } from '../services/courseService.js';

const DIFFICULTIES = [
  { value: '', label: 'All levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseService.listCourses({ search, topic, difficulty });
      setCourses(res.data.courses);
      setTopics(res.data.topics);
    } catch (err) {
      setError(err.message || 'Unable to load courses right now.');
    } finally {
      setLoading(false);
    }
  }, [search, topic, difficulty]);

  useEffect(() => {
    const timer = setTimeout(fetchCourses, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchCourses, search]);

  const hasFilters = Boolean(search || topic || difficulty);

  const clearFilters = () => {
    setSearch('');
    setTopic('');
    setDifficulty('');
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)' }}>Course Catalog</h1>
            <p className="text-secondary" style={{ marginTop: '0.4rem' }}>
              Pick a structured track, enroll for free, and earn XP as you complete every lesson.
            </p>
          </div>
          <span className="tag tag-primary">
            <BookOpen size={13} />
            {courses.length} {courses.length === 1 ? 'course' : 'courses'}
          </span>
        </div>

        <div className="filter-bar card">
          <div className="search-wrap">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              id="courses-search-input"
              type="search"
              className="field-input search-input"
              placeholder="Search courses by title, topic, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-controls">
            <select
              id="courses-topic-filter"
              className="field-input filter-select"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Filter by topic"
            >
              <option value="">All topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select
              id="courses-difficulty-filter"
              className="field-input filter-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d.label} value={d.value}>{d.label}</option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                id="courses-clear-filters"
                className="btn btn-ghost"
                onClick={clearFilters}
              >
                <X size={15} />
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <Loader label="Loading courses..." />
        ) : error ? (
          <div className="card empty-state" role="alert">
            <h3>Could not load courses</h3>
            <p className="text-secondary">{error}</p>
            <button type="button" className="btn btn-primary" onClick={fetchCourses}>
              Try again
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className="card empty-state">
            <h3>No courses match your filters</h3>
            <p className="text-secondary">
              Try clearing the search or picking a different topic or difficulty level.
            </p>
            <button type="button" className="btn btn-secondary" onClick={clearFilters}>
              Reset filters
            </button>
          </div>
        ) : (
          <div className="card-grid card-grid-2">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
