import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="navbar">
      <Link to="/" className="brand">📋 TaskFlow</Link>
      <nav>
        {user ? (
          <>
            <span style={{color:'#deebff',fontSize:'0.9rem'}}>Hi, {user.name}</span>
            <button className="btn-logout" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </div>
  );
}
