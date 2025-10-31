import { Link } from 'react-router-dom';
import '../styles/Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo">
            <span className="logo-icon">📅</span>
            <span className="logo-text">Mini Event Finder</span>
          </Link>
          <nav className="nav">
            <Link to="/" className="nav-link">Events</Link>
            <Link to="/create" className="nav-link btn-primary">Create Event</Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
