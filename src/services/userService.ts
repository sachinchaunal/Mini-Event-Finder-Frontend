import { UserProfile, UserLocation } from '../types';
import { v4 as uuidv4 } from 'uuid';

const USER_PROFILE_KEY = 'mini_event_finder_user_profile';
const LOCATION_PERMISSION_KEY = 'mini_event_finder_location_permission';

/**
 * User Profile Service
 * Manages user data in localStorage
 */
export const userService = {
  /**
   * Get user profile from localStorage
   */
  getUserProfile(): UserProfile | null {
    try {
      const data = localStorage.getItem(USER_PROFILE_KEY);
      if (!data) return null;
      
      const profile = JSON.parse(data);
      // Convert date strings back to Date objects
      profile.createdAt = new Date(profile.createdAt);
      if (profile.location?.timestamp) {
        profile.location.timestamp = new Date(profile.location.timestamp);
      }
      
      return profile;
    } catch (error) {
      console.error('Error reading user profile:', error);
      return null;
    }
  },

  /**
   * Save user profile to localStorage
   */
  saveUserProfile(profile: Partial<UserProfile>): UserProfile {
    const existingProfile = this.getUserProfile();
    
    const updatedProfile: UserProfile = {
      id: existingProfile?.id || uuidv4(),
      name: profile.name || existingProfile?.name || '',
      email: profile.email || existingProfile?.email || '',
      phone: profile.phone || existingProfile?.phone,
      location: profile.location || existingProfile?.location,
      createdAt: existingProfile?.createdAt || new Date(),
    };
    
    try {
      localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updatedProfile));
      return updatedProfile;
    } catch (error) {
      console.error('Error saving user profile:', error);
      throw new Error('Failed to save user profile');
    }
  },

  /**
   * Update user location
   */
  updateUserLocation(location: UserLocation): UserProfile {
    const profile = this.getUserProfile();
    if (!profile) {
      throw new Error('User profile not found');
    }
    
    return this.saveUserProfile({ ...profile, location });
  },

  /**
   * Check if user profile exists
   */
  hasUserProfile(): boolean {
    return this.getUserProfile() !== null;
  },

  /**
   * Clear user profile
   */
  clearUserProfile(): void {
    localStorage.removeItem(USER_PROFILE_KEY);
    localStorage.removeItem(LOCATION_PERMISSION_KEY);
  },

  /**
   * Check if location permission was granted
   */
  hasLocationPermission(): boolean {
    try {
      const data = localStorage.getItem(LOCATION_PERMISSION_KEY);
      if (!data) return false;
      
      const permission = JSON.parse(data);
      return permission.granted === true;
    } catch (error) {
      return false;
    }
  },

  /**
   * Save location permission status
   */
  saveLocationPermission(granted: boolean): void {
    const permission = {
      granted,
      timestamp: new Date().toISOString(),
    };
    
    localStorage.setItem(LOCATION_PERMISSION_KEY, JSON.stringify(permission));
  },
};

export default userService;
