export type RideStatus =
  | 'REQUESTED'
  | 'ASSIGNED'
  | 'ON_WAY'
  | 'ARRIVED'
  | 'STARTED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface Ride {
  ride_id: string;
  rider_id: string;
  driver_id: string | null;
  pickup_location_id: string | null;
  pickup_address_text: string | null;
  pickup_latitude: number;
  pickup_longitude: number;
  dropoff_location_id: string | null;
  dropoff_address_text: string | null;
  dropoff_latitude: number;
  dropoff_longitude: number;
  requested_at: string;
  scheduled_time: string | null;
  ride_status: RideStatus;
  estimated_wait_time_ms: number | null;
  assignment_time: string | null;
  driver_arrival_time: string | null;
  ride_start_time: string | null;
  ride_completion_time: string | null;
  wait_timer_start: string | null;
  wait_duration_ms: number | null;
  outcome_by: string | null;
  cancellation_reason: string | null;
  is_emergency_active?: boolean;
  assigned_vehicle?: string | null;
  rider_name?: string;
  driver_name?: string;
  pickup_name?: string;
  dropoff_name?: string;
}
