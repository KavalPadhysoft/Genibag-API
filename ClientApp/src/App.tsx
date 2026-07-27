import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { ProtectedRoute, PublicRoute } from './routes/ProtectedRoute';
import { AdminLayout } from './components/layout/AdminLayout';

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const UsersPage = lazy(() => import('./pages/configuration/users/UsersPage'));
const MenusPage = lazy(() => import('./pages/configuration/menus/MenusPage'));
const RolesPage = lazy(() => import('./pages/configuration/roles/RolesPage'));
const CommonMasterPage = lazy(() => import('./pages/configuration/common-master/CommonMasterPage'));
const IndustryPage = lazy(() => import('./pages/configuration/industry/IndustryPage'));
const KeySkillsPage = lazy(() => import('./pages/configuration/key-skills/KeySkillsPage'));
const CompaniesPage = lazy(() => import('./pages/companies/CompaniesPage'));
const JobOpeningsPage = lazy(() => import('./pages/job-openings/JobOpeningsPage'));
const RecruitmentPage = lazy(() => import('./pages/recruitment/RecruitmentPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const ChangePasswordPage = lazy(() => import('./pages/profile/ChangePasswordPage'));
import { NotFoundPage, AccessDeniedPage } from './pages/errors/ErrorPages';

function PageLoader() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
      <CircularProgress />
    </Box>
  );
}

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />

        {/* Protected routes */}
        <Route path="/" element={<ProtectedRoute><AdminLayout><DashboardPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><AdminLayout><DashboardPage /></AdminLayout></ProtectedRoute>} />

        {/* Configuration */}
        <Route path="/configuration/users" element={<ProtectedRoute><AdminLayout><UsersPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/configuration/menus" element={<ProtectedRoute><AdminLayout><MenusPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/configuration/roles" element={<ProtectedRoute><AdminLayout><RolesPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/configuration/common-master" element={<ProtectedRoute><AdminLayout><CommonMasterPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/configuration/industry" element={<ProtectedRoute><AdminLayout><IndustryPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/configuration/key-skills" element={<ProtectedRoute><AdminLayout><KeySkillsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/masters/industry" element={<ProtectedRoute><AdminLayout><IndustryPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/masters/key-skills" element={<ProtectedRoute><AdminLayout><KeySkillsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/masters/keyskills" element={<ProtectedRoute><AdminLayout><KeySkillsPage /></AdminLayout></ProtectedRoute>} />

        {/* Companies */}
        <Route path="/companies" element={<ProtectedRoute><AdminLayout><CompaniesPage /></AdminLayout></ProtectedRoute>} />

        {/* Job Openings */}
        <Route path="/job-openings" element={<ProtectedRoute><AdminLayout><JobOpeningsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/candidates" element={<ProtectedRoute><AdminLayout><RecruitmentPage /></AdminLayout></ProtectedRoute>} />

        {/* Profile */}
        <Route path="/profile" element={<ProtectedRoute><AdminLayout><ProfilePage /></AdminLayout></ProtectedRoute>} />
        <Route path="/change-password" element={<ProtectedRoute><AdminLayout><ChangePasswordPage /></AdminLayout></ProtectedRoute>} />

        {/* Error pages */}
        <Route path="/access-denied" element={<ProtectedRoute><AdminLayout><AccessDeniedPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/404" element={<ProtectedRoute><AdminLayout><NotFoundPage /></AdminLayout></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
