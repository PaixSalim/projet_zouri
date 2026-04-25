import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const AnimationManager = () => {
  const location = useLocation();

  useEffect(() => {
    // Activer les animations du template Midone
    const activateAnimations = () => {
      setTimeout(() => {
        // Activer les animations intro-y
        const introElements = document.querySelectorAll('.intro-y');
        introElements.forEach((el, index) => {
          setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          }, index * 100);
        });
        
        // Activer les animations zoom-in
        const zoomElements = document.querySelectorAll('.zoom-in');
        zoomElements.forEach((el) => {
          el.style.opacity = '1';
          el.style.transform = 'scale(1)';
        });
      }, 100);
    };

    activateAnimations();
  }, [location.pathname]);

  return null; // Ce composant ne rend rien
};

export default AnimationManager;
