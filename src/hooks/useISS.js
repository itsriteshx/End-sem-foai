import { useState, useEffect, useRef, useCallback } from 'react';
import { calcSpeed } from '../utils/haversine';

const ISS_PRIMARY_URL = '/issalt/v1/satellites/25544';
const ISS_FALLBACK_URL = '/issproxy/iss-now.json';
const ASTROS_PRIMARY_URL = '/issproxy/astros.json';
const ASTROS_FALLBACK_URL = '/issalt/v1/astronauts';
const NOMINATIM_URL = '/geo/reverse';

const MAX_HISTORY = 50;
const FETCH_INTERVAL = 15000;
const GEOCODE_MIN_INTERVAL = 60000;

export function useISS() {
  const [position, setPosition]       = useState(null);
  const [speed, setSpeed]             = useState(0);
  const [locationName, setLocationName] = useState('—');
  const [positionHistory, setPositionHistory] = useState([]);
  const [speedHistory, setSpeedHistory]       = useState([]);
  const [astronauts, setAstronauts]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [positionCount, setPositionCount] = useState(0);

  const historyRef   = useRef([]);
  const lastGeoRef   = useRef(null); // last lat/lon that triggered geocoding
  const lastGeoTsRef = useRef(0);
  const intervalRef  = useRef(null);
  const requestInFlightRef = useRef(false);

  const parsePosition = useCallback((data) => {
    if (data?.iss_position) {
      return {
        lat: Number.parseFloat(data.iss_position.latitude),
        lon: Number.parseFloat(data.iss_position.longitude),
      };
    }
    return {
      lat: Number.parseFloat(data?.latitude),
      lon: Number.parseFloat(data?.longitude),
    };
  }, []);

  const fetchIssPosition = useCallback(async () => {
    let res = await fetch(ISS_PRIMARY_URL);
    if (!res.ok || res.status === 429) {
      res = await fetch(ISS_FALLBACK_URL);
      if (!res.ok) throw new Error('Unable to reach ISS data source');
    }

    const data = await res.json();
    const { lat, lon } = parsePosition(data);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new Error('Invalid ISS position received');
    }
    return { lat, lon };
  }, [parsePosition]);

  // Reverse geocode (throttled: only if moved > 0.5°)
  const geocode = useCallback(async (lat, lon) => {
    try {
      const now = Date.now();
      const last = lastGeoRef.current;
      if (now - lastGeoTsRef.current < GEOCODE_MIN_INTERVAL) return;
      if (last && Math.abs(lat - last.lat) < 0.5 && Math.abs(lon - last.lon) < 0.5) return;
      lastGeoRef.current = { lat, lon };
      lastGeoTsRef.current = now;
      const res = await fetch(
        `${NOMINATIM_URL}?lat=${lat}&lon=${lon}&format=json`,
        { headers: { 'Accept-Language': 'en' } }
      );
      if (!res.ok) return;
      const data = await res.json();
      const place =
        data?.address?.country ||
        data?.address?.ocean ||
        data?.display_name?.split(',').pop()?.trim() ||
        'Open Ocean';
      setLocationName(place);
    } catch {
      // Keep last known location on transient reverse-geocode errors.
    }
  }, []);

  const fetchISS = useCallback(async () => {
    if (requestInFlightRef.current) return;
    requestInFlightRef.current = true;
    try {
      const { lat, lon } = await fetchIssPosition();
      const timestamp = Date.now();

      const newPoint = { lat, lon, timestamp };

      // Update history ref
      historyRef.current = [...historyRef.current, newPoint].slice(-MAX_HISTORY);

      // Calculate speed from last two points
      const hist = historyRef.current;
      let newSpeed = 0;
      if (hist.length >= 2) {
        newSpeed = calcSpeed(hist[hist.length - 2], hist[hist.length - 1]);
        // ISS travels ~27,600 km/h; clamp unrealistic spikes (first read has large dt)
        if (newSpeed > 30000) newSpeed = 27600;
      }

      setPosition({ lat, lon, timestamp });
      setSpeed(Math.round(newSpeed));
      setPositionHistory([...historyRef.current]);
      setPositionCount(historyRef.current.length);
      setSpeedHistory((prev) => {
        const next = [...prev, { time: timestamp, speed: Math.round(newSpeed) }];
        return next.slice(-30);
      });
      setError(null);
      setLoading(false);

      geocode(lat, lon);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    } finally {
      requestInFlightRef.current = false;
    }
  }, [fetchIssPosition, geocode]);

  const fetchAstronauts = useCallback(async () => {
    try {
      let res = await fetch(ASTROS_PRIMARY_URL);
      if (res.ok) {
        const data = await res.json();
        setAstronauts(data.people || []);
        return;
      }

      res = await fetch(ASTROS_FALLBACK_URL);
      if (!res.ok) return;

      const data = await res.json();
      const people = (data || []).map((p) => ({
        name: p.name || 'Unknown',
        craft: p.craft || 'Unknown craft',
      }));
      setAstronauts(people);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    fetchISS();
    fetchAstronauts();
    intervalRef.current = setInterval(fetchISS, FETCH_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [fetchISS, fetchAstronauts]);

  const manualRefresh = useCallback(() => {
    fetchISS();
  }, [fetchISS]);

  return {
    position,
    speed,
    locationName,
    positionHistory,
    speedHistory,
    astronauts,
    positionCount,
    loading,
    error,
    manualRefresh,
  };
}
