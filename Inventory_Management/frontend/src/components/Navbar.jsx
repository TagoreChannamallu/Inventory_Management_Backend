import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiPackage, FiUsers, FiList, FiActivity, FiLogOut, FiMenu } from 'react-icons/fi';
import { useState } from 'react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/landing');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/landing" className="navbar-brand" onClick={() => setIsMobileMenuOpen(false)}>
          <FiPackage size={24} />
          <span>Inventory System</span>
        </Link>

        <button 
          className="mobile-menu-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <FiMenu size={24} />
        </button>

        <div className={`navbar-menu ${isMobileMenuOpen ? 'active' : ''}`}>
          {user && (
            <>
              <Link 
                to="/dashboard" 
                className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <FiHome /> Dashboard
              </Link>
              <Link 
                to="/products" 
                className={`nav-link ${isActive('/products') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <FiPackage /> Products
              </Link>
              <Link 
                to="/categories" 
                className={`nav-link ${isActive('/categories') ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <FiList /> Categories
              </Link>
              {isAdmin && (
                <>
                  <Link 
                    to="/users" 
                    className={`nav-link ${isActive('/users') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <FiUsers /> Users
                  </Link>
                  <Link 
                    to="/audit" 
                    className={`nav-link ${isActive('/audit') ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <FiActivity /> Audit Logs
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        {user && (
          <div className="navbar-user">
            <span className="user-info">
              {user.name} <span className="user-role">({user.role})</span>
            </span>
            <button onClick={handleLogout} className="btn btn-sm btn-outline">
              <FiLogOut /> Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
