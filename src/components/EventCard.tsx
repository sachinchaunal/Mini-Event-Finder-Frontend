import { Link } from 'react-router-dom';
import type { Event } from '../types';
import { formatDate, isEventFull, getAvailableSpots, isPastEvent, calculateDistance, formatDistance } from '../utils';
import { useUser } from '../context/UserContext';
import '../styles/EventCard.css';

interface EventCardProps {
  event: Event;
}

const EventCard = ({ event }: EventCardProps) => {
  const { user } = useUser();
  const isFull = isEventFull(event.currentParticipants, event.maxParticipants);
  const availableSpots = getAvailableSpots(event.currentParticipants, event.maxParticipants);
  const isPast = isPastEvent(event.date);

  // Calculate distance if both user location and event coordinates are available
  const distance = user?.location && event.latitude && event.longitude
    ? calculateDistance(
        user.location.latitude,
        user.location.longitude,
        event.latitude,
        event.longitude
      )
    : null;

  return (
    <Link to={`/events/${event.id}`} className="event-card">
      <div className="event-card-header">
        <h3 className="event-title">{event.title}</h3>
        <div className="event-badges">
          {isPast && <span className="badge badge-past">Past Event</span>}
          {!isPast && isFull && <span className="badge badge-full">Full</span>}
          {!isPast && !isFull && <span className="badge badge-available">Available</span>}
        </div>
      </div>
      
      <p className="event-description">{event.description}</p>
      
      <div className="event-details">
        <div className="event-detail-item">
          <span className="icon">📍</span>
          <span>{event.location}</span>
        </div>
        {distance !== null && (
          <div className="event-detail-item distance-item">
            <span className="icon">📏</span>
            <span className="distance-text">{formatDistance(distance)}</span>
          </div>
        )}
        <div className="event-detail-item">
          <span className="icon">📅</span>
          <span>{formatDate(event.date)}</span>
        </div>
        <div className="event-detail-item">
          <span className="icon">👥</span>
          <span>
            {event.currentParticipants} / {event.maxParticipants}
            {!isPast && !isFull && ` (${availableSpots} spots left)`}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
