import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const AnimationManager = (): null => {
  const location = useLocation();

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    const mainTimer = setTimeout(() => {
      const introElements =
        document.querySelectorAll<HTMLElement>('.intro-y');

      introElements.forEach((el, index) => {
        const timer = setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, index * 100);

        timers.push(timer);
      });

      const zoomElements =
        document.querySelectorAll<HTMLElement>('.zoom-in');

      zoomElements.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'scale(1)';
      });
    }, 100);

    timers.push(mainTimer);

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [location.pathname]);

  return null;
};

export default AnimationManager;