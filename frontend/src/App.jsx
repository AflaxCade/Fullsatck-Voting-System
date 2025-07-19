import { Routes, Route } from "react-router";
import Login from "./pages/Login";
import PasswordReset from "./pages/PasswordReset";
import PasswordResetConfirm from "./pages/PasswordResetConfirm";
import Dashboard from "./pages/Dashboard";
import Candidate from "./pages/Candidate";

function App() {
  return (
    <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="candidates" element={<Candidate />} />
        <Route path="login" element={<Login />} />
        <Route path="password-reset" element={<PasswordReset />} />
        <Route path="password-reset-confirm" element={<PasswordResetConfirm />} />
    </Routes>
  );
}

export default App;
