import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react';

import type {
  ToastItem,
  ToastType,
} from '../contexts/ToastContext.tsx';

interface ToastItemProps {
  toast: ToastItem;
  onRemove: (id: number) => void;
}

interface ToastProps {
  toasts: ToastItem[];
  onRemove: (id: number) => void;
}

const EXIT_DURATION = 300;

const ICONS: Record<ToastType, React.ReactNode> = {
  success: (
    <CheckCircle
      className="w-5 h-5 text-green-500 flex-none"
      aria-hidden="true"
    />
  ),

  error: (
    <XCircle
      className="w-5 h-5 text-red-500 flex-none"
      aria-hidden="true"
    />
  ),

  warning: (
    <AlertTriangle
      className="w-5 h-5 text-yellow-500 flex-none"
      aria-hidden="true"
    />
  ),

  info: (
    <Info
      className="w-5 h-5 text-blue-500 flex-none"
      aria-hidden="true"
    />
  ),
};

const STYLES: Record<ToastType, string> = {
  success: 'border-l-4 border-green-500 bg-white',
  error: 'border-l-4 border-red-500 bg-white',
  warning: 'border-l-4 border-yellow-500 bg-white',
  info: 'border-l-4 border-blue-500 bg-white',
};

const ARIA_CONFIG: Record<
  ToastType,
  {
    role: 'status' | 'alert';
    live: 'polite' | 'assertive';
  }
> = {
  success: {
    role: 'status',
    live: 'polite',
  },

  info: {
    role: 'status',
    live: 'polite',
  },

  warning: {
    role: 'alert',
    live: 'assertive',
  },

  error: {
    role: 'alert',
    live: 'assertive',
  },
};

const ToastItem: React.FC<ToastItemProps> = ({
  toast,
  onRemove,
}) => {
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  const elapsedRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const removeTimerRef = useRef<number | null>(null);
  const removedRef = useRef(false);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (removeTimerRef.current !== null) {
      window.clearTimeout(removeTimerRef.current);
      removeTimerRef.current = null;
    }
  };

  const removeToast = () => {
    if (removedRef.current) {
      return;
    }

    removedRef.current = true;

    clearTimers();

    setVisible(false);

    removeTimerRef.current = window.setTimeout(() => {
      onRemove(toast.id);
    }, EXIT_DURATION);
  };

  useEffect(() => {
    removedRef.current = false;
    elapsedRef.current = 0;
    lastTimeRef.current = Date.now();

    const enterTimer = window.setTimeout(() => {
      setVisible(true);
    }, 10);

    if (toast.duration <= 0) {
      return () => {
        window.clearTimeout(enterTimer);
        clearTimers();
      };
    }

    const tick = () => {
      const now = Date.now();

      if (
        !paused &&
        lastTimeRef.current !== null
      ) {
        elapsedRef.current +=
          now - lastTimeRef.current;
      }

      lastTimeRef.current = now;

      if (elapsedRef.current >= toast.duration) {
        removeToast();
        return;
      }

      timerRef.current = window.setTimeout(
        tick,
        100
      );
    };

    timerRef.current = window.setTimeout(
      tick,
      100
    );

    return () => {
      window.clearTimeout(enterTimer);
      clearTimers();
    };
  }, [
    toast.id,
    toast.duration,
    paused,
  ]);

  useEffect(() => {
    lastTimeRef.current = Date.now();
  }, [paused]);

  const ariaConfig = ARIA_CONFIG[toast.type];

  return (
    <div
      role={ariaConfig.role}
      aria-live={ariaConfig.live}
      aria-atomic="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`
        flex
        items-start
        gap-3
        px-4
        py-3
        rounded-lg
        shadow-lg
        max-w-sm
        w-full
        transition-all
        duration-300
        ease-in-out
        motion-reduce:transition-none
        ${STYLES[toast.type]}
        ${
          visible
            ? 'opacity-100 translate-x-0'
            : 'opacity-0 translate-x-8'
        }
      `}
    >
      {ICONS[toast.type]}

      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className="text-sm font-semibold text-slate-800">
            {toast.title}
          </p>
        )}

        <p className="text-sm text-slate-600">
          {toast.message}
        </p>
      </div>

      <button
        type="button"
        onClick={removeToast}
        aria-label={
          toast.title
            ? `Fermer la notification : ${toast.title}`
            : 'Fermer la notification'
        }
        className="
          flex-none
          text-slate-400
          hover:text-slate-600
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-slate-500
          focus-visible:ring-offset-2
          rounded
          transition-colors
          motion-reduce:transition-none
        "
      >
        <X
          className="w-4 h-4"
          aria-hidden="true"
        />
      </button>
    </div>
  );
};

const Toast: React.FC<ToastProps> = ({
  toasts,
  onRemove,
}) => {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="Notifications"
      className="
        fixed
        top-5
        right-5
        z-[9999]
        flex
        flex-col
        gap-3
        pointer-events-none
        w-[calc(100%-2.5rem)]
        max-w-sm
      "
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto"
        >
          <ToastItem
            toast={toast}
            onRemove={onRemove}
          />
        </div>
      ))}
    </div>
  );
};

export default Toast;