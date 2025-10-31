/**
 * Format a date string to a readable format
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format a date for input fields (YYYY-MM-DDTHH:mm)
 */
export const formatDateForInput = (dateString?: string): string => {
  const date = dateString ? new Date(dateString) : new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

/**
 * Check if an event is full
 */
export const isEventFull = (currentParticipants: number, maxParticipants: number): boolean => {
  return currentParticipants >= maxParticipants;
};

/**
 * Calculate available spots
 */
export const getAvailableSpots = (currentParticipants: number, maxParticipants: number): number => {
  return Math.max(0, maxParticipants - currentParticipants);
};

/**
 * Check if an event is in the past
 */
export const isPastEvent = (dateString: string): boolean => {
  return new Date(dateString) < new Date();
};
