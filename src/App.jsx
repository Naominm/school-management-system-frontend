import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RequireAuth, useAuth } from './auth';
import AppLayout from './layout/AppLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Settings from './pages/Settings';
import Teachers from './pages/Teachers';
import Parents from './pages/Parents';
import Progress from './pages/Progress';
import Messages from './pages/Messages';
import Dashboard from './pages/Dashboard';
import ResourcePage from './pages/ResourcePage';
import Markbook from './pages/Markbook';
import PlatformConsole from './pages/PlatformConsole';
import SchoolBranding from './pages/SchoolBranding';
import Attendance from './pages/Attendance';
import MeritList from './pages/MeritList';
import ReportCard from './pages/ReportCard';
import Fees from './pages/Fees';
import Activate from './pages/Activate';
import ChooseLearner from './pages/ChooseLearner';
import Notify from './pages/Notify';

/**
 * The home route, resolved by who is asking. A platform administrator belongs
 * to no school, so a school dashboard has nothing to show them — they land in
 * the console instead.
 */
function Home() {
  const { user } = useAuth();
  if (user?.role === 'super_admin') return <Navigate to="/platform" replace />;
  return <Dashboard />;
}

export default function App() {
  return (
    <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/activate" element={<Activate />} />
          <Route path="/choose-learner" element={<RequireAuth><ChooseLearner /></RequireAuth>} />
          <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
            <Route path="/" element={<Home />} />
            <Route path="/markbook" element={<Markbook />} />
            <Route path="/platform" element={<PlatformConsole />} />
            <Route path="/branding" element={<SchoolBranding />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/merit-list" element={<MeritList />} />
            <Route path="/report-cards" element={<ReportCard />} />
            <Route path="/fees" element={<Fees />} />
            <Route path="/teachers" element={<Teachers />} />
            <Route path="/parents" element={<Parents />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/notices" element={<Notify />} />
            <Route path="/settings" element={<Settings />} />
            {/* The page's old address, which the server still sends new accounts to. */}
            <Route path="/change-password" element={<Navigate to="/settings" replace />} />
            <Route path="/r/:key" element={<ResourcePage />} />
            {/* Unknown addresses go home — the same place a switched-off feature
                sends you, so the two cannot be told apart. */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
    </BrowserRouter>
  );
}
