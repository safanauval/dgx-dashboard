import { Link, useNavigate } from "react-router-dom";
import "./../styles/navbar.css";
import { supabase } from "../lib/supabase"; // <-- Tambahkan import ini

function Navbar() {
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";

  const handleLogout = async () => {
    if (window.confirm('Yakin ingin logout?')) {
      try {
        await supabase.auth.signOut();
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('refresh_token');
        navigate('/login', { replace: true });
      } catch (error) {
        console.error('Logout error:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('refresh_token');
        navigate('/login', { replace: true });
      }
    }
  };

  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/home" style={{ color: 'white', textDecoration: 'none' }}>
          🚀 DGX A100 Dashboard
        </Link>
      </div>

      <div className="menu">
        <Link to="/home">Home</Link>
        <Link to="/container">Container</Link>
        <Link to="/process">Process</Link>
        <Link to="/gpu">GPU</Link>
        <Link to="/storage">Storage</Link>
        
        {isAdmin && (
          <Link to="/users" className="menu-admin">
            👥 Users
          </Link>
        )}
      </div>

      <div className="navbar-right">
        <span className="user-email">{user.email}</span>
        <span className={`user-role role-${user.role}`}>
          {user.role}
        </span>
        <button className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;