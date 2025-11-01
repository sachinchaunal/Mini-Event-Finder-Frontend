import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services';
import type { CreateEventDTO } from '../types';
import { formatDateForInput, geocodeAddress } from '../utils';
import '../styles/CreateEvent.css';

const CreateEvent = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [formData, setFormData] = useState<CreateEventDTO>({
    title: '',
    description: '',
    location: '',
    date: formatDateForInput(),
    maxParticipants: 10,
    currentParticipants: 0,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'maxParticipants' || name === 'currentParticipants' 
        ? parseInt(value) || 0 
        : value,
    }));
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Title validation
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters';
    } else if (formData.title.length > 100) {
      errors.title = 'Title must not exceed 100 characters';
    }

    // Description validation
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
    } else if (formData.description.length > 1000) {
      errors.description = 'Description must not exceed 1000 characters';
    }

    // Location validation
    if (!formData.location.trim()) {
      errors.location = 'Location is required';
    } else if (formData.location.trim().length < 3) {
      errors.location = 'Location must be at least 3 characters';
    } else if (formData.location.length > 200) {
      errors.location = 'Location must not exceed 200 characters';
    }

    // Date validation
    if (!formData.date) {
      errors.date = 'Date and time are required';
    } else {
      const selectedDate = new Date(formData.date);
      const now = new Date();
      if (selectedDate < now) {
        errors.date = 'Event date must be in the future';
      }
    }

    // Max participants validation
    if (!formData.maxParticipants || formData.maxParticipants < 1) {
      errors.maxParticipants = 'Maximum participants must be at least 1';
    } else if (formData.maxParticipants > 10000) {
      errors.maxParticipants = 'Maximum participants cannot exceed 10,000';
    }

    // Current participants validation
    if (formData.currentParticipants !== undefined && formData.currentParticipants < 0) {
      errors.currentParticipants = 'Current participants cannot be negative';
    } else if (formData.currentParticipants !== undefined && formData.currentParticipants > formData.maxParticipants) {
      errors.currentParticipants = 'Current participants cannot exceed maximum';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGeocodeLocation = async () => {
    if (!formData.location.trim()) {
      return;
    }

    try {
      setGeocoding(true);
      const coords = await geocodeAddress(formData.location);
      
      if (coords) {
        setCoordinates(coords);
        setValidationErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.location;
          return newErrors;
        });
      } else {
        setValidationErrors((prev) => ({
          ...prev,
          location: 'Could not find this location. Please enter a more specific address.',
        }));
      }
    } catch (err) {
      console.error('Geocoding error:', err);
    } finally {
      setGeocoding(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate form
    if (!validateForm()) {
      setError('Please fix the validation errors below');
      return;
    }

    try {
      setLoading(true);
      
      // Geocode location if not already done
      let eventCoordinates = coordinates;
      if (!eventCoordinates && formData.location.trim()) {
        eventCoordinates = await geocodeAddress(formData.location);
      }
      
      // Convert datetime-local format to ISO 8601 format for API
      const eventData: CreateEventDTO = {
        ...formData,
        date: new Date(formData.date).toISOString(),
        latitude: eventCoordinates?.latitude,
        longitude: eventCoordinates?.longitude,
      };
      
      const event = await eventService.createEvent(eventData);
      navigate(`/events/${event.id}`);
    } catch (err: any) {
      console.error('Error creating event:', err);
      
      // Handle validation errors from backend
      if (err.response?.data?.errors) {
        const backendErrors = err.response.data.errors;
        const errorMessages = backendErrors.map((e: any) => e.msg).join(', ');
        setError(`Validation error: ${errorMessages}`);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('Failed to create event. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-page">
      <div className="container">
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Events
        </button>

        <div className="create-event-card">
          <h1>Create New Event</h1>
          <p className="subtitle">Fill in the details to create your event</p>

          {error && (
            <div className="error-banner">
              <span className="error-icon">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="event-form">
            <div className="form-group">
              <label htmlFor="title">Event Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={100}
                placeholder="Enter event title"
                className={`form-input ${validationErrors.title ? 'error' : ''}`}
              />
              {validationErrors.title ? (
                <span className="form-error">{validationErrors.title}</span>
              ) : (
                <span className="form-hint">3-100 characters</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                minLength={10}
                maxLength={1000}
                rows={5}
                placeholder="Describe your event"
                className={`form-textarea ${validationErrors.description ? 'error' : ''}`}
              />
              {validationErrors.description ? (
                <span className="form-error">{validationErrors.description}</span>
              ) : (
                <span className="form-hint">10-1000 characters</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="location">Location *</label>
              <div className="location-input-group">
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  onBlur={handleGeocodeLocation}
                  required
                  minLength={3}
                  maxLength={200}
                  placeholder="e.g., San Francisco Convention Center, CA"
                  className={`form-input ${validationErrors.location ? 'error' : ''}`}
                />
                <button
                  type="button"
                  onClick={handleGeocodeLocation}
                  disabled={geocoding || !formData.location.trim()}
                  className="btn-geocode"
                  title="Find location on map"
                >
                  {geocoding ? '🔄' : '📍'}
                </button>
              </div>
              {coordinates && (
                <span className="form-success">
                  ✅ Location found: {coordinates.latitude.toFixed(4)}, {coordinates.longitude.toFixed(4)}
                </span>
              )}
              {validationErrors.location ? (
                <span className="form-error">{validationErrors.location}</span>
              ) : (
                <span className="form-hint">Enter full address for accurate location</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="date">Date & Time *</label>
              <input
                type="datetime-local"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                min={formatDateForInput()}
                className={`form-input ${validationErrors.date ? 'error' : ''}`}
              />
              {validationErrors.date ? (
                <span className="form-error">{validationErrors.date}</span>
              ) : (
                <span className="form-hint">Must be a future date</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="maxParticipants">Max Participants *</label>
                <input
                  type="number"
                  id="maxParticipants"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  required
                  min={1}
                  max={10000}
                  className={`form-input ${validationErrors.maxParticipants ? 'error' : ''}`}
                />
                {validationErrors.maxParticipants ? (
                  <span className="form-error">{validationErrors.maxParticipants}</span>
                ) : (
                  <span className="form-hint">1-10,000</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="currentParticipants">Current Participants</label>
                <input
                  type="number"
                  id="currentParticipants"
                  name="currentParticipants"
                  value={formData.currentParticipants}
                  onChange={handleChange}
                  min={0}
                  max={formData.maxParticipants}
                  className={`form-input ${validationErrors.currentParticipants ? 'error' : ''}`}
                />
                {validationErrors.currentParticipants && (
                  <span className="form-error">{validationErrors.currentParticipants}</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Event'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
