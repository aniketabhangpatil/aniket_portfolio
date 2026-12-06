import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './Home.jsx';
import Login from './admin/Login.jsx';
import Dashboard from './admin/Dashboard.jsx';
import { getToken } from './api.js';

const Guard = ({ children }) => (getToken() ? children : <Navigate to="/admin/login" replace />);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<Guard><Dashboard /></Guard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
