// client/src/hooks/usePageTitle.js
import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title + ' | ReStartHer';
    return () => {
      document.title = previous;
    };
  }, [title]);
}