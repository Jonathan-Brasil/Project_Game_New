import React from 'react';
import '../style/header.css';
import logo from '../assets/Logo.png'

export default function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo-section">
          <img src={logo} alt="Logo" className="header-logo" />
        </div>
        
        <nav className="nav-section">
          <ul className="nav-menu">
            <li><a href="#" className="nav-link">HOME</a></li>
            <li><a href="#" className="nav-link">EVENTOS</a></li>
            <li><a href="#" className="nav-link">SUPORTE</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
