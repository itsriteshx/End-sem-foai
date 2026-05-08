import { useState, useCallback, useRef } from 'react';

export function useToast() {
  const [toasts, setToasts] = useState([]);
  const timerRef = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((p) => p.filter((t) => t.id !== id));
    clearTimeout(timerRef.current[id]);
  }, []);

  const show = useCallback(
    (message, type = 'success', duration = 3500) => {
      const id = Date.now() + Math.random();
      setToasts((p) => [...p.slice(-4), { id, message, type }]);
      timerRef.current[id] = setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  const toast = {
    success: (msg, d) => show(msg, 'success', d),
    error:   (msg, d) => show(msg, 'error', d),
    info:    (msg, d) => show(msg, 'info', d),
    warning: (msg, d) => show(msg, 'warning', d),
  };

  return { toasts, toast, dismiss };
}
