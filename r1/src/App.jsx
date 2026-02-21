import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'; // <--- Added useLocation
import { useSelector } from 'react-redux';
import io from 'socket.io-client'; // <--- 1. Import Socket

// --- Import Your Pages ---
import HomePage from './pages/HomePage';
import EntryPage from './pages/EntryPage';
import Register from './pages/Register';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import CandidateDashboard from './pages/CandidateDashboard';
import CreateResume from './pages/CreateResume';
import EmployerDashboard from './pages/EmployerDashboard';
import ApplicantRankingPage from './pages/ApplicantRankingPage';
import ChatPage from './pages/ChatPage';
import AdminDashboard from './pages/AdminDashboard';
import PostJobPage from './pages/PostJobPage';
import SettingsPage from './pages/SettingsPage';
import ChangeEmailPage from './pages/ChangeEmailPage';
import MyReviewsPage from './pages/MyReviewsPage';
// Legal Pages
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import ContactUs from './pages/ContactUs';
import CookiePolicy from './pages/CookiePolicy';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import HelpCenterPage from './pages/HelpCenterPage';
import CandidateProfilePage from './pages/CandidateProfilePage';

// --- Import Header ---
import Header from './components/Header'; // <--- 2. Import Header

// --- 3. Initialize Socket Connection (Once) ---
const socket = io.connect("http://localhost:5000");

// --- 4. Layout Component (Handles Global Header & Socket) ---
const Layout = ({ children }) => {
  const location = useLocation();

  // Define pages where Header should NOT appear
  const hideHeaderRoutes = ['/login', '/register', '/forgot-password'];
  const showHeader = !hideHeaderRoutes.includes(location.pathname);

  return (
    <>
      {/* Pass socket to Header so the Blue Dot works globally */}
      {showHeader && <Header socket={socket} />}
      {children}
    </>
  );
};

// --- ProtectedRoute Component ---
function ProtectedRoute({ children, allowedRole }) {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Role-based protection logic
  if (allowedRole && user.role?.toLowerCase() !== allowedRole.toLowerCase()) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  const { user } = useSelector((state) => state.auth);

  return (
    <BrowserRouter>
      {/* Wrap Routes in Layout to apply Header */}
      <Layout>
        <Routes>
          {/* === Public Routes === */}
          <Route path="/" element={<HomePage />} />

          <Route
            path="/login"
            element={user ? <Navigate to="/dashboard" /> : <EntryPage />}
          />

          <Route
            path="/register"
            element={user ? <Navigate to="/dashboard" /> : <Register />}
          />

          <Route
            path="/forgot-password"
            element={user ? <Navigate to="/dashboard" /> : <ForgotPasswordPage />}
          />

          {/* === Main Dashboard Redirector === */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                {user?.role?.toLowerCase() === 'candidate' && <Navigate to="/candidate/dashboard" replace />}
                {user?.role?.toLowerCase() === 'employer' && <Navigate to="/employer/dashboard" replace />}
                {user?.role?.toLowerCase() === 'admin' && <Navigate to="/admin/dashboard" replace />}
              </ProtectedRoute>
            }
          />

          {/* === Candidate Routes === */}
          <Route
            path="/candidate/dashboard"
            element={
              <ProtectedRoute allowedRole="candidate">
                <CandidateDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/create-resume"
            element={
              <ProtectedRoute allowedRole="candidate">
                <CreateResume />
              </ProtectedRoute>
            }
          />

          {/* === Employer Routes === */}
          <Route
            path="/employer/dashboard"
            element={
              <ProtectedRoute allowedRole="employer">
                <EmployerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/employer/post-job"
            element={
              <ProtectedRoute allowedRole="employer">
                <PostJobPage />
              </ProtectedRoute>
            }
          />

          {/* === Employer Specific: Applicant Ranking Page === */}
          <Route
            path="/employer/applicants/:jobId"
            element={
              <ProtectedRoute allowedRole="employer">
                <ApplicantRankingPage />
              </ProtectedRoute>
            }
          />



          <Route
            path="/employer/candidate/:userId"
            element={
              <ProtectedRoute allowedRole="employer">
                <CandidateProfilePage />
              </ProtectedRoute>
            }
          />

          {/* === Admin Routes === */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />


          {/* === Account & Settings === */}
          <Route
            path="/account/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/change-email"
            element={
              <ProtectedRoute>
                <ChangeEmailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/change-password"
            element={
              <ProtectedRoute>
                <ChangePasswordPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account/my-reviews"
            element={
              <ProtectedRoute>
                <MyReviewsPage />
              </ProtectedRoute>
            }
          />

          {/* === Communication: Chat Page === */}
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                {/* 5. Pass Socket to ChatPage so messaging works */}
                <ChatPage socket={socket} />
              </ProtectedRoute>
            }
          />

          {/* === Legal Pages === */}
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/cookies" element={<CookiePolicy />} />

          {/* === Resources === */}
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogPostPage />} />
          <Route path="/help" element={<HelpCenterPage />} />

          {/* Fallback 404 */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center h-screen bg-slate-50">
              <h1 className="text-6xl font-bold text-slate-200">404</h1>
              <p className="text-slate-500 mt-2">The page you are looking for does not exist.</p>
              <button
                onClick={() => window.location.href = '/'}
                className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg"
              >
                Go Home
              </button>
            </div>
          } />
        </Routes>
      </Layout>
    </BrowserRouter >
  );
}

export default App;