import React, { createContext, useContext, useState, useCallback } from 'react';
import Toast from '../components/Toast';

const ToastContext = createContext(null);

let idCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const add = useCallback((type, message, title = '', duration = 4000) => {
    const id = ++idCounter;
    setToasts((prev) => [...prev, { id, type, message, title, duration }]);
    setTimeout(() => remove(id), duration);
  }, [remove]);

  const toast = {
    success: (message, title = 'Succès')   => add('success', message, title),
    error:   (message, title = 'Erreur')   => add('error',   message, title),
    warning: (message, title = 'Attention')=> add('warning', message, title),
    info:    (message, title = 'Info')     => add('info',    message, title),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <Toast toasts={toasts} onRemove={remove} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
