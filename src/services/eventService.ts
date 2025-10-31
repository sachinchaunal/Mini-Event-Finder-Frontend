import axios from 'axios';
import type { Event, CreateEventDTO, EventFilters, ApiResponse } from '../types';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('API Error:', error.response.data);
      throw error;
    } else if (error.request) {
      // The request was made but no response was received
      console.error('Network Error:', error.request);
      throw new Error('Unable to connect to the server. Please check your connection.');
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Error:', error.message);
      throw error;
    }
  }
);

/**
 * Event API Service
 */
export const eventService = {
  /**
   * Get all events with optional filters
   */
  async getAllEvents(filters?: EventFilters): Promise<Event[]> {
    const params = new URLSearchParams();
    
    if (filters?.location) params.append('location', filters.location);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await api.get<ApiResponse<Event[]>>('/events', { params });
    return response.data.data || [];
  },

  /**
   * Get event by ID
   */
  async getEventById(id: string): Promise<Event> {
    const response = await api.get<ApiResponse<Event>>(`/events/${id}`);
    if (!response.data.data) {
      throw new Error('Event not found');
    }
    return response.data.data;
  },

  /**
   * Create a new event
   */
  async createEvent(eventData: CreateEventDTO): Promise<Event> {
    const response = await api.post<ApiResponse<Event>>('/events', eventData);
    if (!response.data.data) {
      throw new Error('Failed to create event');
    }
    return response.data.data;
  },

  /**
   * Join an event
   */
  async joinEvent(id: string): Promise<Event> {
    const response = await api.post<ApiResponse<Event>>(`/events/${id}/join`);
    if (!response.data.data) {
      throw new Error('Failed to join event');
    }
    return response.data.data;
  },
};

export default api;
