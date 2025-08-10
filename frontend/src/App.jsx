import { Routes, Route } from "react-router";
import Login from "./pages/Login";
import PasswordReset from "./pages/PasswordReset";
import PasswordResetConfirm from "./pages/PasswordResetConfirm";
import Dashboard from "./pages/Dashboard";
import Candidates from "./pages/Candidates";
import Elections from "./pages/Elections";
import Votes from "./pages/Votes";
import Users from "./pages/Users";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./utils/PrivateRoute";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="candidates" element={<PrivateRoute><Candidates /></PrivateRoute>} />
        <Route path="elections" element={<PrivateRoute><Elections /></PrivateRoute>} />
        <Route path="votes" element={<PrivateRoute><Votes /></PrivateRoute>} />
        <Route path="users" element={<PrivateRoute><Users /></PrivateRoute>} />
        <Route path="profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
        {/* Authentication routes */}
        <Route path="login" element={<Login />} />
        <Route path="password-reset" element={<PasswordReset />} />
        <Route path="password-reset-confirm/:uid/:token" element={<PasswordResetConfirm />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
