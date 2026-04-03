export type UserRole = 'Rider' | 'Driver' | 'Dispatcher' | 'Admin' | 'MasterAdmin';

export interface User {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Driver {
  driver_id: string;
  vehicle_identifier: string | null;
  is_on_shift: boolean;
  shift_start_time: string | null;
  shift_end_time: string | null;
  current_ride_id: string | null;
  current_latitude?: number;
  current_longitude?: number;
  first_name?: string;
  last_name?: string;
  email?: string;
}
