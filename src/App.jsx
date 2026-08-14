import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Container from "./pages/Container";
import Process from "./pages/Process";
import GPU from "./pages/GPU";
import Storage from "./pages/Storage";
import Users from "./pages/Users";
import Unauthorized from "./pages/Unauthorized";
import { supabase } from "./lib/supabase";

// Komponen Protected Route dengan Role-Based Access
function ProtectedRoute({ children, requiredRole }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // Cek session dari Supabase
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) throw error;

      if (session) {
        setIsAuthenticated(true);
        // Ambil data user dari localStorage
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        setUserRole(userData.role || 'user');
      } else {
        setIsAuthenticated(false);
        setUserRole(null);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#15161c]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Cek role jika requiredRole ditentukan
  // Jika requiredRole = "user", maka user dengan role "user" dan "admin" bisa akses
  if (requiredRole) {
    if (requiredRole === "user" && userRole !== "user" && userRole !== "admin") {
      return <Navigate to="/unauthorized" replace />;
    }
    if (requiredRole === "admin" && userRole !== "admin") {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}

function DashboardLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* LOGIN - Route PUBLIK */}
        <Route path="/login" element={<Login />} />

        {/* UNAUTHORIZED - Route publik */}
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* ROOT - Redirect ke home atau users berdasarkan role */}
        <Route 
          path="/" 
          element={
            <Navigate 
              to={
                JSON.parse(localStorage.getItem('user') || '{}').role === 'admin' 
                  ? '/users' 
                  : '/home'
              } 
              replace 
            />
          } 
        />

        {/* HOME - USER */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Home />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* USERS - HANYA ADMIN */}
        <Route
          path="/users"
          element={
            <ProtectedRoute requiredRole="admin">
              <Users />
            </ProtectedRoute>
          }
        />

        {/* CONTAINER - USER */}
        <Route
          path="/container"
          element={
            <ProtectedRoute requiredRole="user">
              <DashboardLayout>
                <Container />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* PROCESS - USER */}
        <Route
          path="/process"
          element={
            <ProtectedRoute requiredRole="user">
              <DashboardLayout>
                <Process />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* GPU - USER */}
        <Route
          path="/gpu"
          element={
            <ProtectedRoute requiredRole="user">
              <DashboardLayout>
                <GPU />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* STORAGE - USER */}
        <Route
          path="/storage"
          element={
            <ProtectedRoute requiredRole="user">
              <DashboardLayout>
                <Storage />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Redirect 404 ke login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;