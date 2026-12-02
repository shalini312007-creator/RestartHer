// client/src/components/ScrollToMessages.jsx
// 1. Scrolls to the top when the page changes.
// 2. Scrolls any new error or success message into view if it is off-screen.
// Works for every page, because all messages use role="alert" or role="status".

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SELECTOR = '[role="alert"], [role="status"]';
const NAVBAR_HEIGHT = 72;

const scrollIfHidden = (element) => {
  const rect = element.getBoundingClientRect();
  const visible = rect.top >= NAVBAR_HEIGHT && rect.bottom <= window.innerHeight;
  if (visible) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
};

const firstInPage = (elements) =>
  elements.sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  )[0];

function ScrollToMessages() {
  const { pathname } = useLocation();

  // New page: start at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    let frame = 0;
    let pending = [];

    const flush = () => {
      frame = 0;
      const live = pending.filter((el) => document.body.contains(el));
      pending = [];
      if (live.length > 0) scrollIfHidden(firstInPage(live));
    };

    const queue = (element) => {
      if (element) pending.push(element);
      if (pending.length > 0 && !frame) frame = requestAnimationFrame(flush);
    };

    // A message appeared, or the text of an existing message changed
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'characterData') {
          const parent = mutation.target.parentElement;
          queue(parent && parent.closest(SELECTOR));
          return;
        }
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 3) {
            const parent = node.parentElement;
            queue(parent && parent.closest(SELECTOR));
          } else if (node.nodeType === 1) {
            if (node.matches(SELECTOR)) queue(node);
            node.querySelectorAll(SELECTOR).forEach(queue);
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    // Same error shown again after pressing a submit button: check shortly after submit
    const handleSubmit = () => {
      window.setTimeout(() => {
        const found = Array.from(document.querySelectorAll(SELECTOR));
        if (found.length > 0) scrollIfHidden(firstInPage(found));
      }, 150);
    };
    document.addEventListener('submit', handleSubmit);

    return () => {
      observer.disconnect();
      document.removeEventListener('submit', handleSubmit);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}

export default ScrollToMessages;