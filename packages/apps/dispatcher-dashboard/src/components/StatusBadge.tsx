import { RideStatus } from '@aces-plus/types';

const STYLES: Record<RideStatus, string> = {
  REQUESTED: 'bg-yellow-100 text-yellow-800',
  ASSIGNED:  'bg-blue-100 text-blue-800',
  ON_WAY:    'bg-indigo-100 text-indigo-800',
  ARRIVED:   'bg-purple-100 text-purple-800',
  STARTED:   'bg-cyan-100 text-cyan-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-100 text-gray-500',
  NO_SHOW:   'bg-red-100 text-red-700',
};

const LABELS: Record<RideStatus, string> = {
  REQUESTED: 'Requested', ASSIGNED: 'Assigned', ON_WAY: 'On the Way',
  ARRIVED: 'Arrived', STARTED: 'In Progress', COMPLETED: 'Completed',
  CANCELLED: 'Cancelled', NO_SHOW: 'No Show',
};

export const StatusBadge = ({ status }: { status: RideStatus }) => (
  <span className={`status-badge ${STYLES[status] ?? 'bg-gray-100 text-gray-600'}`}>
    {LABELS[status] ?? status}
  </span>
);
