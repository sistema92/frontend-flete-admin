import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Dashboard from "./Dashboard";
// import Users from "./Users";



function App() {

  return (
  <>
   <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* <Route path="/users" element={<Users />} /> */}
      </Routes>
    </Router>
  </>
  )
}

export default App
