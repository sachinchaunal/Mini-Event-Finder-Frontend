export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: UserLocation;
  createdAt: Date;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
  timestamp: Date;
}

export interface LocationPermission {
  granted: boolean;
  timestamp: Date;
}
