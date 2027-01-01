import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout.jsx';
import { GuestOnlyRoute, ProtectedRoute } from './components/layout/RouteGuards.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ChallengesPage } from './pages/ChallengesPage.jsx';
import { ChallengeWorkspacePage } from './pages/ChallengeWorkspacePage.jsx';
import { CourseDetailPage } from './pages/CourseDetailPage.jsx';
import { CoursesPage } from './pages/CoursesPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { LessonPage } from './pages/LessonPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { PlaygroundPage } from './pages/PlaygroundPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/courses/:slug" element={<CourseDetailPage />} />
                <Route path="/challenges" element={<ChallengesPage />} />
                <Route path="/challenges/:idOrSlug" element={<ChallengeWorkspacePage />} />
                <Route path="/playground" element={<PlaygroundPage />} />

                <Route element={<GuestOnlyRoute />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>

                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/lessons/:id" element={<LessonPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
