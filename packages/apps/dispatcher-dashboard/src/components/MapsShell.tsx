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
  children?: ReactNode;
};

function MapsLoadOverlay() {
  const status = useApiLoadingStatus();
  if (status === APILoadingStatus.LOADED) return null;
  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) return null;
  return (
    <div className="absolute inset-0 z-[5] flex items-center justify-center bg-slate-100/90 text-sm text-slate-600">
      Loading Google Maps…
    </div>
  );
}

function MapsAuthFailureOverlay() {
  const status = useApiLoadingStatus();
  if (status !== APILoadingStatus.AUTH_FAILURE && status !== APILoadingStatus.FAILED) return null;
  return (
    <div className="absolute inset-0 z-[15] flex items-center justify-center bg-red-50/95 p-4 text-center text-sm text-red-900">
      <div className="max-w-md space-y-2">
        <p className="font-medium">Google Maps rejected this API key</p>
        <p className="text-xs">
          Enable <strong>Maps JavaScript API</strong>, add billing if required, and under key restrictions allow HTTP referrers:{' '}
          <code className="rounded bg-white px-1">http://127.0.0.1:3000/*</code>,{' '}
          <code className="rounded bg-white px-1">http://localhost:3000/*</code>.
        </p>
      </div>
    </div>
  );
}

export function MapsShell({ defaultCenter, defaultZoom, children }: Props) {
  const [loadError, setLoadError] = useState<string | null>(null);

  if (!MAPS_KEY.trim()) {
    return (
      <div className="flex h-full min-h-[280px] w-full flex-col items-center justify-center gap-2 bg-slate-100 px-4 text-center text-sm text-slate-600">
        <p className="font-medium text-slate-800">Google Maps API key missing</p>
        <p>
          Add <code className="rounded bg-white px-1.5 py-0.5 text-xs">GOOGLE_MAPS_API_KEY</code> or{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs">VITE_GOOGLE_MAPS_API_KEY</code> to the repo root{' '}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env.local</code>, enable the{' '}
          <strong>Maps JavaScript API</strong>, then restart <code className="rounded bg-white px-1.5 py-0.5 text-xs">npm run dev</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full min-h-[280px]">
      {loadError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-amber-50/95 p-4 text-center text-sm text-amber-900">
          <div className="max-w-md space-y-2">
            <p className="font-medium">Maps failed to load</p>
            <p className="text-xs">{loadError}</p>
            <p className="text-xs text-amber-800">
              Confirm billing, <strong>Maps JavaScript API</strong>, and HTTP referrer restrictions for{' '}
              <code className="rounded bg-white/80 px-1">http://127.0.0.1:3000/*</code> and{' '}
              <code className="rounded bg-white/80 px-1">http://localhost:3000/*</code>.
            </p>
          </div>
        </div>
      )}
      <APIProvider
        apiKey={MAPS_KEY}
        onLoad={() => setLoadError(null)}
        onError={(e) => {
          const msg =
            e instanceof Error
              ? e.message
              : typeof e === 'string'
                ? e
                : 'Could not load the Maps script. Open DevTools → Console for details.';
          setLoadError(msg);
        }}
      >
        <MapsLoadOverlay />
        <MapsAuthFailureOverlay />
        <Map
          id="aces-dispatcher-map"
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
