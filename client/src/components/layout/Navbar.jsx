import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Moon, Sun, Terminal, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile drawer whenever route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    showToast('You have been logged out.', 'info');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" id="nav-brand-link">
          <span className="brand-mark" aria-hidden="true">
            <Terminal size={18} strokeWidth={2.5} />
          </span>
          <span>CodeQuest</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/courses" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Courses
          </NavLink>
          <NavLink to="/challenges" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Challenges
          </NavLink>
          <NavLink to="/playground" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Playground
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            id="theme-toggle-desktop"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {isAuthenticated ? (
            <>
              <span className="tag tag-accent" title="Total experience points">
                {user.totalXp} XP · Lv {user.level}
              </span>
              <button type="button" id="logout-btn-desktop" className="btn btn-secondary" onClick={handleLogout}>
                <LogOut size={16} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" id="nav-login-btn" className="btn btn-ghost">
                Log in
              </Link>
              <Link to="/register" id="nav-register-btn" className="btn btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>

        <div className="nav-mobile-controls">
          <button
            type="button"
            id="theme-toggle-mobile"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button
            type="button"
            id="mobile-menu-toggle"
            className="icon-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <NavLink to="/" end className={({ isActive }) => `mobile-drawer-link${isActive ? ' active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/courses" className={({ isActive }) => `mobile-drawer-link${isActive ? ' active' : ''}`}>
            Courses
          </NavLink>
          <NavLink to="/challenges" className={({ isActive }) => `mobile-drawer-link${isActive ? ' active' : ''}`}>
            Challenges
          </NavLink>
          <NavLink to="/playground" className={({ isActive }) => `mobile-drawer-link${isActive ? ' active' : ''}`}>
            Playground
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/dashboard" className={({ isActive }) => `mobile-drawer-link${isActive ? ' active' : ''}`}>
              Dashboard
            </NavLink>
          )}

          <div className="mobile-drawer-actions">
            {isAuthenticated ? (
              <>
                <span className="tag tag-accent" style={{ alignSelf: 'flex-start' }}>
                  {user.fullName} · {user.totalXp} XP
                </span>
                <button type="button" id="logout-btn-mobile" className="btn btn-secondary btn-block" onClick={handleLogout}>
                  <LogOut size={16} />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" id="mobile-login-btn" className="btn btn-secondary btn-block">
                  Log in
                </Link>
                <Link to="/register" id="mobile-register-btn" className="btn btn-primary btn-block">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
