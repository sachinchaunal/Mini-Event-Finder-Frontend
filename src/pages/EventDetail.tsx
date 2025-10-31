import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LoadingSpinner, ErrorMessage } from '../components';
import { eventService } from '../services';
import type { Event } from '../types';
import { formatDate, isEventFull, getAvailableSpots, isPastEvent, calculateDistance, formatDistance } from '../utils';
import { useUser } from '../context/UserContext';
import '../styles/EventDetail.css';

const EventDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useUser();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [joinSuccess, setJoinSuccess] = useState(false);

  const fetchEvent = async () => {
    if (!id) {
      setError('Event ID is missing');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await eventService.getEventById(id);
      setEvent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load event');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const handleJoinEvent = async () => {
    if (!id || !event) return;

    try {
      setJoining(true);
      setError(null);
      const updatedEvent = await eventService.joinEvent(id);
      setEvent(updatedEvent);
      setJoinSuccess(true);
      
      // Reset success message after 3 seconds
      setTimeout(() => setJoinSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error joining event:', err);
      
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('Failed to join event. Please try again.');
      }
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !event) {
    return (
      <ErrorMessage 
        message={error || 'Event not found'} 
        onRetry={() => navigate('/')} 
      />
    );
  }

  const isFull = isEventFull(event.currentParticipants, event.maxParticipants);
  const availableSpots = getAvailableSpots(event.currentParticipants, event.maxParticipants);
  const isPast = isPastEvent(event.date);

  // Calculate distance if user location and event coordinates are available
  let distance: string | null = null;
  if (user?.location && event.latitude && event.longitude) {
    const distanceInKm = calculateDistance(
      user.location.latitude,
      user.location.longitude,
      event.latitude,
      event.longitude
    );
    distance = formatDistance(distanceInKm);
  }

  return (
    <div className="event-detail-page">
      <div className="container">
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Events
        </button>

        <div className="event-detail-card">
          <div className="event-detail-header">
            <h1>{event.title}</h1>
            <div className="event-badges">
              {isPast && <span className="badge badge-past">Past Event</span>}
              {!isPast && isFull && <span className="badge badge-full">Full</span>}
              {!isPast && !isFull && <span className="badge badge-available">Available</span>}
            </div>
          </div>

          <div className="event-detail-content">
            <section className="event-section">
              <h2>Description</h2>
              <p className="event-description-full">{event.description}</p>
            </section>

            <section className="event-section">
              <h2>Event Details</h2>
              <div className="event-info-grid">
                <div className="info-item">
                  <span className="info-label">📍 Location</span>
                  <span className="info-value">{event.location}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">📅 Date & Time</span>
                  <span className="info-value">{formatDate(event.date)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">👥 Participants</span>
                  <span className="info-value">
                    {event.currentParticipants} / {event.maxParticipants}
                  </span>
                </div>
                {distance && (
                  <div className="info-item">
                    <span className="info-label">📏 Distance</span>
                    <span className="info-value">{distance}</span>
                  </div>
                )}
                {!isPast && !isFull && (
                  <div className="info-item">
                    <span className="info-label">✨ Available Spots</span>
                    <span className="info-value spots-available">{availableSpots}</span>
                  </div>
                )}
              </div>
            </section>

            {!isPast && !isFull && (
              <section className="event-section">
                {joinSuccess && (
                  <div className="success-message">
                    <span className="success-icon">✅</span>
                    <span>Successfully joined the event!</span>
                  </div>
                )}
                {error && (
                  <div className="error-message-inline">
                    <span className="error-icon">⚠️</span>
                    <span>{error}</span>
                  </div>
                )}
                <button 
                  className="btn-join" 
                  onClick={handleJoinEvent}
                  disabled={joining || joinSuccess}
                >
                  {joining ? 'Joining...' : joinSuccess ? 'Joined!' : 'Join Event'}
                </button>
              </section>
            )}

            <section className="event-section event-meta">
              <p className="meta-text">Created: {formatDate(event.createdAt)}</p>
              <p className="meta-text">Last updated: {formatDate(event.updatedAt)}</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
