import { useEffect, useState } from 'react';

const COLD_START_HINT_DELAY_MS = 4000;

/**
 * Displays a centered spinner and surfaces a Render free-tier cold-start hint
 * if an API request takes longer than 4 seconds in production.
 */
const LoadingState = ({ message }) => {
  const [showColdStartHint, setShowColdStartHint] = useState(false);

  useEffect(() => {
    if (!import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      setShowColdStartHint(true);
    }, COLD_START_HINT_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, []);

  return (
    <div className='status-box' role='status' aria-live='polite'>
      <div className='spinner' />
      <p>{message}</p>
      {showColdStartHint && (
        <p className='text-xs text-slate-500 text-center max-w-md'>
          Waking up the API server (free-tier cold starts can take up to ~45s)...
        </p>
      )}
    </div>
  );
};

export default LoadingState;
