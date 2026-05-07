import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Resume from './pages/Resume';
import JobMatches from './pages/JobMatches';
import Assessments from './pages/Assessments';
import Analytics from './pages/Analytics';
import RecruiterOverview from './pages/RecruiterOverview';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PostJob from './pages/PostJob';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import Applicants from './pages/Applicants';
import Notifications from './pages/Notifications';
import { Toaster } from 'react-hot-toast';

import { ThemeProvider } from './components/ThemeProvider';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/MainLayout';

function HomeRedirect() {
  const { user, loading } = useAuth();
  
  if (loading) return null;
  
  if (user) {
    return user.role === 'recruiter' 
      ? <Navigate to="/recruiter" replace /> 
      : <Navigate to="/dashboard" replace />;
  }
  
  return <LandingPage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          {/* Candidate Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <MainLayout title="Candidate Dashboard"><Dashboard /></MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/resume" element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <MainLayout title="Resume Intelligence"><Resume /></MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/matches" element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <MainLayout title="Job Matches"><JobMatches /></MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/assessments" element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <MainLayout title="Assessments"><Assessments /></MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute allowedRoles={['candidate']}>
              <MainLayout title="Career Analytics"><Analytics /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="/notifications" element={
            <ProtectedRoute allowedRoles={['candidate', 'recruiter']}>
              <MainLayout title="Inbox & Alerts"><Notifications /></MainLayout>
            </ProtectedRoute>
          } />

          {/* Recruiter Routes */}
          <Route path="/recruiter" element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <MainLayout title="Recruiter Overview"><RecruiterOverview /></MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/recruiter/post-job" element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <MainLayout title="Post New Job"><PostJob /></MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/recruiter/applicants" element={
            <ProtectedRoute allowedRoles={['recruiter']}>
              <MainLayout title="Candidate Inbox"><Applicants /></MainLayout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
      </AuthProvider>
    </ThemeProvider>
  );
}
