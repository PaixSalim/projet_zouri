/* import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const AnimationManager = () => {
  const location = useLocation();

  useEffect(() => {
    const timers = [];

    const mainTimer = setTimeout(() => {
      const introElements = document.querySelectorAll('.intro-y');
      introElements.forEach((el, index) => {
        const t = setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, index * 100);
        timers.push(t);
      });

      const zoomElements = document.querySelectorAll('.zoom-in');
      zoomElements.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'scale(1)';
      });
    }, 100);
    timers.push(mainTimer);

    return () => timers.forEach(clearTimeout);
  }, [location.pathname]);

  return null;
};

export default AnimationManager;
 */