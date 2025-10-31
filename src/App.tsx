import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Header, UserProfileModal } from './components';
import { EventList, EventDetail, CreateEvent, NotFound } from './pages';
import { UserProvider, useUser } from './context/UserContext';
import './styles/App.css';

function AppContent() {
  const { user, setUser, loading } = useUser();
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    // Show profile modal if user doesn't exist
    if (!loading && !user) {
      setShowProfileModal(true);
    }
  }, [user, loading]);

  const handleProfileComplete = (profile: any) => {
    setUser(profile);
    setShowProfileModal(false);
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<EventList />} />
            <Route path="/events/:id" element={<EventDetail />} />
            <Route path="/create" element={<CreateEvent />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="container">
            <p>&copy; 2025 Mini Event Finder. Built with React & TypeScript.</p>
          </div>
        </footer>
        
        {showProfileModal && (
          <UserProfileModal onComplete={handleProfileComplete} />
        )}
      </div>
    </Router>
  );
}

function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}

export default App;
