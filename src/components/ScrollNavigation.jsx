import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

export default function ScrollNavigation() {
  const [direction, setDirection] = useState('down');

  useEffect(() => {
    const updateDirection = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const viewportBottom = scrollTop + window.innerHeight;
      const pageBottom = document.documentElement.scrollHeight;
      if (pageBottom <= window.innerHeight + 80) {
        setDirection('hidden');
      } else if (viewportBottom >= pageBottom - 80) {
        setDirection('up');
      } else if (scrollTop <= 80) {
        setDirection('down');
      } else {
        setDirection('hidden');
      }
    };

    updateDirection();
    window.addEventListener('scroll', updateDirection, { passive: true });
    window.addEventListener('resize', updateDirection);
    const observer = new ResizeObserver(updateDirection);
    observer.observe(document.documentElement);

    return () => {
      window.removeEventListener('scroll', updateDirection);
      window.removeEventListener('resize', updateDirection);
      observer.disconnect();
    };
  }, []);

  if (direction === 'hidden') return null;

  const isTopAction = direction === 'up';
  return (
    <button
      type="button"
      className="scroll-navigation-button"
      aria-label={isTopAction ? 'Scroll to top' : 'Scroll to bottom'}
      title={isTopAction ? 'Back to top' : 'Go to bottom'}
      onClick={() => window.scrollTo({ top: isTopAction ? 0 : document.documentElement.scrollHeight, behavior: 'smooth' })}
    >
      {isTopAction ? <ArrowUp size={20} /> : <ArrowDown size={20} />}
    </button>
  );
}
