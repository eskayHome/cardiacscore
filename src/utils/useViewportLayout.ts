import { useEffect, useState } from 'react';

export type LayoutProfile = 'desktop' | 'tablet' | 'mobile';

function getViewportLayout(): LayoutProfile {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

export function useViewportLayout(): LayoutProfile {
  const [layout, setLayout] = useState<LayoutProfile>(() => getViewportLayout());

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const tabletMq = window.matchMedia('(min-width: 768px) and (max-width: 1023px)');

    const update = () => {
      if (mobileMq.matches) setLayout('mobile');
      else if (tabletMq.matches) setLayout('tablet');
      else setLayout('desktop');
    };

    update();
    mobileMq.addEventListener('change', update);
    tabletMq.addEventListener('change', update);
    window.addEventListener('resize', update);

    return () => {
      mobileMq.removeEventListener('change', update);
      tabletMq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return layout;
}
