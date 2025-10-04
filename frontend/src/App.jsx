import { Routes, Route } from "react-router";
import Login from "./pages/Login";
import LandingPage from "./pages/LandingPage";
import VoterElections from "./pages/VoterElections"
import PasswordReset from "./pages/PasswordReset";
import PasswordResetConfirm from "./pages/PasswordResetConfirm";
import Dashboard from "./pages/Dashboard";
import Candidates from "./pages/Candidates";
import Elections from "./pages/Elections";
import Votes from "./pages/Votes";
import Users from "./pages/Users";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { AuthProvider } from "./context/AuthContext";
import ScrollToTop from "./utils/ScrollToTop";
import PrivateRoute from "./utils/PrivateRoute";
import PublicRoute from "./utils/PublicRoute";
import VoterElectionDetails from "./pages/VoterElectionDetails";
import ElectionResults from "./pages/ElectionResults";

function App() {
  return (
    <AuthProvider>
       <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
        <Route path="login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="password-reset" element={<PublicRoute><PasswordReset /></PublicRoute>} />
        <Route path="password-reset-confirm/:uid/:token" element={<PublicRoute><PasswordResetConfirm /></PublicRoute>} />
        {/* Admin-only routes */}
        <Route path="dashboard" element={<PrivateRoute allowedRoles={['admin']}><Dashboard /></PrivateRoute>} />
        <Route path="candidates" element={<PrivateRoute allowedRoles={['admin']}><Candidates /></PrivateRoute>} />
        <Route path="elections" element={<PrivateRoute allowedRoles={['admin']}><Elections /></PrivateRoute>} />
        <Route path="votes" element={<PrivateRoute allowedRoles={['admin']}><Votes /></PrivateRoute>} />
        <Route path="users" element={<PrivateRoute allowedRoles={['admin']}><Users /></PrivateRoute>} />
        {/* Voter-only routes */}
        <Route path="home" element={<PrivateRoute allowedRoles={['voter', 'admin']}><VoterElections /></PrivateRoute>} />
        <Route path="elections/:id" element={<PrivateRoute allowedRoles={['voter', 'admin']}><VoterElectionDetails /></PrivateRoute>} />
        <Route path="elections/:id/results" element={<PrivateRoute allowedRoles={['admin', 'voter']}><ElectionResults /></PrivateRoute>} />
        {/* Shared (any authenticated role) */}
        <Route path="profile" element={<PrivateRoute allowedRoles={['admin', 'voter']}><Profile /></PrivateRoute>} />
        {/* Catch-all for 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
