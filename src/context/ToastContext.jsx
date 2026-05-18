import { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current[id]);
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useCallback((type, title, message, duration = 4000) => {
    const id = ++idCounter;
    setToasts(prev => [...prev, { id, type, title, message }]);
    timers.current[id] = setTimeout(() => dismiss(id), duration);
  }, [dismiss]);

  const success = useCallback((title, msg) => toast('success', title, msg), [toast]);
  const error   = useCallback((title, msg) => toast('error',   title, msg), [toast]);
  const warning = useCallback((title, msg) => toast('warning', title, msg), [toast]);
  const info    = useCallback((title, msg) => toast('info',    title, msg), [toast]);

  return (
    <ToastContext.Provider value={{ toasts, dismiss, success, error, warning, info }}>
      {children}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
