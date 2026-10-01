/* eslint-disable react-refresh/only-export-components */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';

import Toast from '../components/Toast.tsx';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
  title: string;
  duration: number;
}

export interface ToastContextType {
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

interface ToastProviderProps {
  children: ReactNode;
}

const defaultToast: ToastContextType = {
  success: () => {},
  error: () => {},
  warning: () => {},
  info: () => {},
};

const ToastContext = createContext<ToastContextType>(defaultToast);

let idCounter = 0;

export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: number): void => {
    setToasts((prev) =>
      prev.filter((toast) => toast.id !== id)
    );
  }, []);

  const add = useCallback(
    (
      type: ToastType,
      message: string,
      title: string,
      duration: number = 4000
    ): void => {
      const id = ++idCounter;

      const newToast: ToastItem = {
        id,
        type,
        message,
        title,
        duration,
      };

      setToasts((prev) => [...prev, newToast]);
    },
    []
  );

  const toast: ToastContextType = {
    success: (message, title = 'Succès') =>
      add('success', message, title),

    error: (message, title = 'Erreur') =>
      add('error', message, title),

    warning: (message, title = 'Attention') =>
      add('warning', message, title),

    info: (message, title = 'Information') =>
      add('info', message, title),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      <Toast
        toasts={toasts}
        onRemove={remove}
      />
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  return useContext(ToastContext);
};