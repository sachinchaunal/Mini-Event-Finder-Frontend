import { useState, useEffect } from 'react';
import { EventCard, LoadingSpinner, ErrorMessage, SearchBar } from '../components';
import { eventService } from '../services';
import type { Event, EventFilters } from '../types';
import '../styles/EventList.css';

const EventList = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<EventFilters>({});

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await eventService.getAllEvents(filters);
      setEvents(data);
      setFilteredEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const handleSearch = (newFilters: EventFilters) => {
    setFilters(newFilters);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchEvents} />;
  }

  return (
    <div className="event-list-page">
      <div className="container">
        <div className="page-header">
          <h1>Discover Events</h1>
          <p className="subtitle">Find exciting events happening near you</p>
        </div>

        <SearchBar onSearch={handleSearch} />

        {filteredEvents.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon">📭</p>
            <h2>No events found</h2>
            <p>Try adjusting your search filters or create a new event!</p>
          </div>
        ) : (
          <>
            <div className="results-count">
              Found {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
            </div>
            <div className="event-grid">
              {filteredEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EventList;
