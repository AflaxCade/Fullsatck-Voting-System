import { Routes, Route } from "react-router";
import Dashboard from "./pages/Dashboard";
import Candidate from "./pages/Candidate";

function App() {
  return (
    <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="candidates" element={<Candidate />} />
    </Routes>
  );
}

export default App;
