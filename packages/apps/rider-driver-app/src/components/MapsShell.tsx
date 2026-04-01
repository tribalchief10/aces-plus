import { useState, type ReactNode } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  Map,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { MAPS_KEY } from '../config/mapsEnv';

type Props = {
  defaultCenter: { lat: number; lng: number };
  defaultZoom: number;
  className?: string;
  children?: ReactNode;
};

function MapsLoadOverlay() {
  const status = useApiLoadingStatus();
  if (status === APILoadingStatus.LOADED) return null;
  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) return null;
  return (
    <div className="absolute inset-0 z-[5] flex items-center justify-center bg-slate-100/90 text-xs text-slate-600">
      Loading Google Maps…
    </div>
  );
}

function MapsAuthFailureOverlay() {
  const status = useApiLoadingStatus();
  if (status !== APILoadingStatus.AUTH_FAILURE && status !== APILoadingStatus.FAILED) return null;
  return (
    <div className="absolute inset-0 z-[15] flex items-center justify-center bg-red-50/95 p-3 text-center text-[11px] text-red-900">
      <div className="max-w-sm space-y-1">
        <p className="font-medium">Maps API key rejected</p>
        <p>
          Allow referrers <code className="rounded bg-white px-0.5">http://127.0.0.1:3001/*</code> and{' '}
          <code className="rounded bg-white px-0.5">http://localhost:3001/*</code> on your Google Cloud key.
        </p>
      </div>
    </div>
  );
}

export function MapsShell({ defaultCenter, defaultZoom, className = 'h-52', children }: Props) {
  const [loadError, setLoadError] = useState<string | null>(null);

  if (!MAPS_KEY.trim()) {
    return (
      <div
        className={`flex w-full flex-col items-center justify-center gap-2 bg-slate-100 px-4 text-center text-xs text-slate-600 ${className}`}
      >
        <p className="font-medium text-slate-800">Maps API key missing</p>
        <p>
          Set <code className="rounded bg-white px-1">GOOGLE_MAPS_API_KEY</code> or{' '}
          <code className="rounded bg-white px-1">VITE_GOOGLE_MAPS_API_KEY</code> in root <code className="rounded bg-white px-1">.env.local</code>.
        </p>
      </div>
    );
  }

  return (
    <div className={`relative w-full min-h-[208px] ${className}`}>
      {loadError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-amber-50/95 p-3 text-center text-xs text-amber-900">
          {loadError}
        </div>
      )}
      <APIProvider
        apiKey={MAPS_KEY}
        onLoad={() => setLoadError(null)}
        onError={(e) => {
          setLoadError(
            e instanceof Error
              ? e.message
              : 'Maps failed to load. Check API key and Maps JavaScript API in Google Cloud.',
          );
        }}
      >
        <MapsLoadOverlay />
        <MapsAuthFailureOverlay />
        <Map
          id="aces-rider-map"
          defaultCenter={defaultCenter}
          defaultZoom={defaultZoom}
          gestureHandling="greedy"
          style={{ width: '100%', height: '100%' }}
        >
          {children}
        </Map>
      </APIProvider>
    </div>
  );
}
