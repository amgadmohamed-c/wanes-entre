import { useEffect, useRef, useState } from 'react';

/* Reveal an element the first time it scrolls into view. */
export function useReveal({ threshold = 0.12, once = true } = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('in');
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            if (once) io.unobserve(entry.target);
          } else if (!once) {
            entry.target.classList.remove('in');
          }
        });
      },
      { threshold, rootMargin: '0px 0px -6% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);
  return ref;
}

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(query).matches;
  });
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const onChange = (event) => setMatches(event.matches);
    setMatches(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, [query]);
  return matches;
}

/* Lock page scrolling while a dialog is open without losing the scroll position. */
export function useBodyLock(locked) {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return undefined;
    const { body } = document;
    const previous = body.style.overflow;
    const pad = body.style.paddingRight;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    return () => {
      body.style.overflow = previous;
      body.style.paddingRight = pad;
    };
  }, [locked]);
}

export function useEscape(active, onEscape) {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onEscape?.(event);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, onEscape]);
}

/* Focus the first sensible control when a dialog opens. */
export function useAutoFocus(active, ref) {
  useEffect(() => {
    if (!active) return undefined;
    const t = window.setTimeout(() => {
      const root = ref?.current;
      if (!root) return;
      const target = root.querySelector('[data-autofocus]') || root.querySelector('input, button, [tabindex]');
      if (target) target.focus({ preventScroll: true });
    }, 40);
    return () => window.clearTimeout(t);
  }, [active, ref]);
}

export function useReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
