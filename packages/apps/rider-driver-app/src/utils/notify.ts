// ── Browser notification + audio alert utility ──────────────────────────────

export const requestNotificationPermission = async (): Promise<void> => {
  if ('Notification' in window && Notification.permission === 'default') {
    await Notification.requestPermission();
  }
};

export const showNotification = (title: string, body: string): void => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/favicon.ico', tag: title });
  }
};

/** Play a short alert tone using Web Audio API — no audio files needed. */
export const playAlert = (type: 'soft' | 'urgent' = 'soft'): void => {
  try {
    const ctx = new AudioContext();
    const sequences = type === 'urgent'
      ? [{ freq: 880, start: 0, duration: 0.15 }, { freq: 880, start: 0.2, duration: 0.15 }, { freq: 1100, start: 0.4, duration: 0.3 }]
      : [{ freq: 660, start: 0, duration: 0.12 }, { freq: 880, start: 0.18, duration: 0.2 }];

    for (const { freq, start, duration } of sequences) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + start + 0.01);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + start + duration);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + duration + 0.05);
    }
  } catch {
    // AudioContext not available (e.g. SSR) — silently skip
  }
};

/** Haversine distance in metres between two lat/lng points. */
export const distanceMetres = (
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number => {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Campus van average speed ~15 mph = ~400 m/min → 2 min = ~800 m
export const TWO_MIN_THRESHOLD_METRES = 800;
