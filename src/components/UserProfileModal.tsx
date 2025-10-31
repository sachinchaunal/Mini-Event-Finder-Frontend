import { useState, FormEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { UserProfile } from '../types';
import { requestUserLocation, isGeolocationSupported } from '../utils';
import '../styles/UserProfileModal.css';

interface UserProfileModalProps {
  onComplete: (profile: UserProfile) => void;
}

const UserProfileModal = ({ onComplete }: UserProfileModalProps) => {
  const [step, setStep] = useState<'profile' | 'location'>('profile');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateProfile = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (formData.phone && !/^\+?[\d\s-()]+$/.test(formData.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateProfile()) {
      return;
    }

    // Move to location step
    setStep('location');
  };

  const handleLocationRequest = async () => {
    if (!isGeolocationSupported()) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const location = await requestUserLocation();
      
      // Create complete profile
      const profile: UserProfile = {
        id: uuidv4(),
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        location,
        createdAt: new Date(),
      };
      
      onComplete(profile);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to get your location');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSkipLocation = () => {
    // Create profile without location
    const profile: UserProfile = {
      id: uuidv4(),
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || undefined,
      createdAt: new Date(),
    };
    
    onComplete(profile);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content user-profile-modal">
        {step === 'profile' ? (
          <>
            <div className="modal-header">
              <h2>Welcome to Mini Event Finder! 👋</h2>
              <p className="modal-subtitle">
                Let's get to know you better to provide personalized event recommendations
              </p>
            </div>

            <form onSubmit={handleProfileSubmit} className="profile-form">
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={`form-input ${validationErrors.name ? 'error' : ''}`}
                  autoFocus
                />
                {validationErrors.name && (
                  <span className="form-error">{validationErrors.name}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                  className={`form-input ${validationErrors.email ? 'error' : ''}`}
                />
                {validationErrors.email && (
                  <span className="form-error">{validationErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number (Optional)</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 234 567 8900"
                  className={`form-input ${validationErrors.phone ? 'error' : ''}`}
                />
                {validationErrors.phone && (
                  <span className="form-error">{validationErrors.phone}</span>
                )}
              </div>

              <button type="submit" className="btn-primary btn-block">
                Continue
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="modal-header">
              <h2>📍 Enable Location</h2>
              <p className="modal-subtitle">
                Allow location access to discover events near you and see distances
              </p>
            </div>

            <div className="location-benefits">
              <div className="benefit-item">
                <span className="benefit-icon">🎯</span>
                <div className="benefit-text">
                  <strong>Find Nearby Events</strong>
                  <p>Discover events happening around you</p>
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-icon">📏</span>
                <div className="benefit-text">
                  <strong>See Distances</strong>
                  <p>Know how far each event is from you</p>
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-icon">🗺️</span>
                <div className="benefit-text">
                  <strong>Better Recommendations</strong>
                  <p>Get personalized event suggestions</p>
                </div>
              </div>
            </div>

            {error && (
              <div className="error-message">
                <span className="error-icon">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <div className="location-actions">
              <button
                onClick={handleLocationRequest}
                disabled={loading}
                className="btn-primary btn-block"
              >
                {loading ? 'Getting Location...' : '📍 Enable Location'}
              </button>
              <button
                onClick={handleSkipLocation}
                disabled={loading}
                className="btn-secondary btn-block"
              >
                Skip for Now
              </button>
            </div>

            <p className="privacy-note">
              <small>
                🔒 Your location data is stored locally on your device and never sent to our servers
              </small>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default UserProfileModal;
