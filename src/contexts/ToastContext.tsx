/* eslint-disable react-refresh/only-export-components */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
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

  const success = useCallback(
    (message: string, title = 'Succès'): void =>
      add('success', message, title),
    [add]
  );
  const error = useCallback(
    (message: string, title = 'Erreur'): void =>
      add('error', message, title),
    [add]
  );
  const warning = useCallback(
    (message: string, title = 'Attention'): void =>
      add('warning', message, title),
    [add]
  );
  const info = useCallback(
    (message: string, title = 'Information'): void =>
      add('info', message, title),
    [add]
  );
  const toast = useMemo<ToastContextType>(
    () => ({ success, error, warning, info }),
    [success, error, warning, info]
  );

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