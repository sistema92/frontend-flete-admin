import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/pages/auth/Login";
import Dashboard from "./components/pages/Dashboard";
import Users from "./components/pages/User";
import Drivers from "./components/pages/Driver";
import Reports from "./components/pages/Report";
import "./css/App.css";



function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<Users />} /> 
          <Route path="/drivers" element={<Drivers />} /> 
          <Route path="/reports" element={<Reports />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </Router>
    </>
  );
}

export default App
