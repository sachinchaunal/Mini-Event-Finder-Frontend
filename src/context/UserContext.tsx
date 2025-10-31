import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProfile } from '../types';
import { userService } from '../services';

interface UserContextType {
  user: UserProfile | null;
  loading: boolean;
  setUser: (user: UserProfile | null) => void;
  updateUserLocation: (location: UserProfile['location']) => void;
  clearUser: () => void;
  isAuthenticated: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user profile from localStorage on mount
    const loadUser = () => {
      try {
        const profile = userService.getUserProfile();
        setUserState(profile);
      } catch (error) {
        console.error('Error loading user profile:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const setUser = (profile: UserProfile | null) => {
    if (profile) {
      userService.saveUserProfile(profile);
      setUserState(profile);
    } else {
      userService.clearUserProfile();
      setUserState(null);
    }
  };

  const updateUserLocation = (location: UserProfile['location']) => {
    if (user && location) {
      const updatedUser = userService.updateUserLocation(location);
      setUserState(updatedUser);
    }
  };

  const clearUser = () => {
    userService.clearUserProfile();
    setUserState(null);
  };

  const value: UserContextType = {
    user,
    loading,
    setUser,
    updateUserLocation,
    clearUser,
    isAuthenticated: user !== null,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
