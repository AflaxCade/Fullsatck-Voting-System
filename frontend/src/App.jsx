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

function App() {
  return (
    <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="candidates" element={<Candidates />} />
        <Route path="elections" element={<Elections />} />
        <Route path="votes" element={<Votes />} />
        <Route path="users" element={<Users />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        {/* Authentication routes */}
        <Route path="login" element={<Login />} />
        <Route path="password-reset" element={<PasswordReset />} />
        <Route path="password-reset-confirm" element={<PasswordResetConfirm />} />
    </Routes>
  );
}

export default App;
