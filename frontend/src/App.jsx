// @author Nishitha Thatha Anil
import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './lib/queryClient';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SDGProvider } from './context/SDGContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import { ToastProvider } from './components/common/Toast';
import ProtectedRoute from './components/auth/ProtectedRoute';
import OAuthRedirectHandler from './components/OAuthRedirectHandler';
import TopBar from './components/common/TopBar';
import Footer from './components/common/Footer';

// Lazy-loaded page components
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const SDGDetail = React.lazy(() => import('./pages/SDGDetail'));
const SDGExplorer = React.lazy(() => import('./pages/SDGExplorer'));
const ChallengeExplorer = React.lazy(() => import('./pages/ChallengeExplorer'));
const ChallengeDetail = React.lazy(() => import('./pages/ChallengeDetail'));
const CreateChallenge = React.lazy(() => import('./pages/CreateChallenge'));
const Analytics = React.lazy(() => import('./pages/Analytics'));
const About = React.lazy(() => import('./pages/About'));
const ApiDocs = React.lazy(() => import('./pages/ApiDocs'));
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const AdminChallenges = React.lazy(() => import('./pages/admin/AdminChallenges'));
const AdminAnalytics = React.lazy(() => import('./pages/admin/AdminAnalytics'));
const AdminActions = React.lazy(() => import('./pages/admin/AdminActions'));
const AdminUsers = React.lazy(() => import('./pages/admin/AdminUsers'));
const Login = React.lazy(() => import('./pages/auth/Login'));
const Register = React.lazy(() => import('./pages/auth/Register'));
const Feed = React.lazy(() => import('./pages/social/Feed'));
const Profile = React.lazy(() => import('./pages/social/Profile'));
const EditProfile = React.lazy(() => import('./pages/social/EditProfile'));
const UserList = React.lazy(() => import('./pages/social/UserList'));
const Leaderboard = React.lazy(() => import('./pages/social/Leaderboard'));
const MyChallenges = React.lazy(() => import('./pages/challenges/MyChallenges'));
const ChallengeComplete = React.lazy(() => import('./pages/challenges/ChallengeComplete'));
const Search = React.lazy(() => import('./pages/Search'));
const AdvancedAnalytics = React.lazy(() => import('./pages/AdvancedAnalytics'));
const HomePage = React.lazy(() => import('./pages/HomePage'));
const UserAnalytics = React.lazy(() => import('./pages/UserAnalytics'));
const DatabaseExplorer = React.lazy(() => import('./pages/DatabaseExplorer'));
const LoadTesterPage = React.lazy(() => import('./pages/LoadTesterPage'));
const ThemePreview = React.lazy(() => import('./pages/ThemePreview'));
const Learn = React.lazy(() => import('./pages/Learn'));

/**
 * Main App Component
 * Sets up routing and navigation for the SDG Impact Dashboard
 */
function AppShell() {
  const location = useLocation();
  // These routes manage their own top bar — skip the global TopBar for them
  const hideTopBar = [
    '/',
    '/advanced-analytics',
    '/user-analytics',
    '/database',
    '/load-tester',
    '/themes',
    '/login',
    '/register',
    '/api-docs',
  ].includes(location.pathname);
  // These routes manage their own layout entirely (footer rendered inside the page)
  const hideGlobalFooter = [
    '/',
    '/advanced-analytics',
    '/user-analytics',
    '/database',
    '/load-tester',
    '/themes',
    '/login',
    '/register',
    '/api-docs',
  ].includes(location.pathname);
  const minimalTopBar =
    location.pathname.startsWith('/profile/') || location.pathname === '/settings/profile';

  return (
    <div className="min-h-screen bg-gray-50">
      {!hideTopBar && <TopBar minimal={minimalTopBar} />}

      <main className="min-h-screen">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-8 max-w-6xl">
              <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-6" />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-gray-200 rounded-lg h-24 animate-pulse"
                    style={{ animationDelay: `${i * 60}ms` }}
                  />
                ))}
              </div>
              <div className="bg-gray-200 rounded-lg h-64 animate-pulse" />
            </div>
          }
        >
          <Routes>
            {/* Home page */}
            <Route path="/" element={<HomePage />} />

            {/* OAuth callback handler */}
            <Route path="/oauth-callback" element={<OAuthRedirectHandler />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Learn — Guardian Research Engine */}
            <Route path="/learn" element={<Learn />} />

            {/* SDG Routes */}
            <Route path="/sdg-explorer" element={<SDGExplorer />} />
            <Route path="/sdg/:id" element={<SDGDetail />} />

            {/* Challenge Explorer */}
            <Route path="/challenges" element={<ChallengeExplorer />} />
            <Route path="/challenges/create" element={<CreateChallenge />} />

            {/* Challenge Detail page */}
            <Route path="/challenge/:id" element={<ChallengeDetail />} />

            {/* Analytics page */}
            <Route
              path="/analytics"
              element={
                <ErrorBoundary>
                  <Analytics />
                </ErrorBoundary>
              }
            />

            {/* Advanced Analytics page */}
            <Route
              path="/advanced-analytics"
              element={
                <ErrorBoundary>
                  <AdvancedAnalytics />
                </ErrorBoundary>
              }
            />

            {/* User Analytics page */}
            <Route
              path="/user-analytics"
              element={
                <ErrorBoundary>
                  <UserAnalytics />
                </ErrorBoundary>
              }
            />

            {/* Database Explorer */}
            <Route
              path="/database"
              element={
                <ErrorBoundary>
                  <DatabaseExplorer />
                </ErrorBoundary>
              }
            />

            {/* Load Tester */}
            <Route
              path="/load-tester"
              element={
                <ErrorBoundary>
                  <LoadTesterPage />
                </ErrorBoundary>
              }
            />

            {/* Theme Gallery */}
            <Route
              path="/themes"
              element={
                <ErrorBoundary>
                  <ThemePreview />
                </ErrorBoundary>
              }
            />

            {/* About page */}
            <Route path="/about" element={<About />} />

            {/* API Reference */}
            <Route path="/api-docs" element={<ApiDocs />} />

            {/* Social Routes */}
            <Route path="/feed" element={<Feed />} />
            <Route path="/profile/:id" element={<Profile />} />
            {/* Edit Profile — uses /settings/profile to avoid collision with /profile/:id */}
            <Route
              path="/settings/profile"
              element={
                <ProtectedRoute>
                  <EditProfile />
                </ProtectedRoute>
              }
            />
            <Route path="/users" element={<UserList />} />
            <Route path="/leaderboard" element={<Leaderboard />} />

            {/* Search */}
            <Route path="/search" element={<Search />} />

            {/* Challenge Participation Routes */}
            <Route
              path="/challenges/my"
              element={
                <ProtectedRoute>
                  <MyChallenges />
                </ProtectedRoute>
              }
            />
            <Route
              path="/challenge/:id/complete"
              element={
                <ProtectedRoute>
                  <ChallengeComplete />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes — require admin role */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ErrorBoundary>
                    <AdminDashboard />
                  </ErrorBoundary>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/challenges"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ErrorBoundary>
                    <AdminChallenges />
                  </ErrorBoundary>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ErrorBoundary>
                    <AdminAnalytics />
                  </ErrorBoundary>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/actions"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ErrorBoundary>
                    <AdminActions />
                  </ErrorBoundary>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requiredRole="admin">
                  <ErrorBoundary>
                    <AdminUsers />
                  </ErrorBoundary>
                </ProtectedRoute>
              }
            />

            {/* 404 Not Found */}
            <Route
              path="*"
              element={
                <div className="container mx-auto px-4 py-16 text-center">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                  <p className="text-gray-600 mb-8">Page not found</p>
                  <NavLink
                    to="/"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Go to Home
                  </NavLink>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </main>

      {!hideGlobalFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''}>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AuthProvider>
              <ThemeProvider>
                <SDGProvider>
                  <ToastProvider>
                    <AppShell />
                  </ToastProvider>
                </SDGProvider>
              </ThemeProvider>
            </AuthProvider>
          </Router>
        </ErrorBoundary>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
