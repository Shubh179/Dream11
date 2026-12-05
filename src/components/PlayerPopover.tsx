'use client';

import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

type Props = {
  anchor: HTMLButtonElement;
  x: number;
  y: number;
  children: ReactNode;
  onDismiss: () => void;
};

const margin = 10;
const gap = 11;
const maxCardHeight = 320;

export function PlayerPopover({ anchor, x, y, children, onDismiss }: Props) {
  const popover = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const wrapper = popover.current;
    const card = wrapper?.firstElementChild;
    if (!wrapper || !(card instanceof HTMLElement)) return;

    function position() {
      if (!wrapper || !(card instanceof HTMLElement)) return;
      const bounds = anchor.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      if (bounds.bottom < 0 || bounds.top > viewportHeight) {
        wrapper.style.visibility = 'hidden';
        return;
      }

      const center = bounds.left + bounds.width / 2;
      const width = wrapper.offsetWidth;
      const left = Math.max(margin, Math.min(center - width / 2, viewportWidth - width - margin));
      const above = bounds.top - gap - margin;
      const below = viewportHeight - bounds.bottom - gap - margin;
      const desiredHeight = Math.min(maxCardHeight, card.scrollHeight + 2);
      const opensAbove = above >= desiredHeight || above >= below;
      const available = opensAbove ? above : below;
      const height = Math.min(desiredHeight, available);

      wrapper.style.left = left + 'px';
      wrapper.style.top = (opensAbove ? bounds.top - gap - height : bounds.bottom + gap) + 'px';
      wrapper.style.setProperty('--card-max-height', Math.max(0, available) + 'px');
      wrapper.style.setProperty('--card-arrow', Math.max(13, Math.min(width - 13, center - left)) + 'px');
      wrapper.dataset.placement = opensAbove ? 'above' : 'below';
      wrapper.style.visibility = 'visible';
    }

    position();
    const observer = new ResizeObserver(position);
    observer.observe(card);
    if (anchor.parentElement) observer.observe(anchor.parentElement);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);

    // Track the marker while the tactical map animates it into a new position.
    let frame = 0;
    const start = performance.now();
    function follow(now: number) {
      position();
      if (now - start < 600) frame = requestAnimationFrame(follow);
    }
    frame = requestAnimationFrame(follow);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [anchor, x, y]);

  useEffect(() => {
    popover.current?.querySelector('button')?.focus({ preventScroll: true });
    function dismissOutside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!anchor.contains(event.target) && !popover.current?.contains(event.target)) onDismiss();
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      anchor.focus({ preventScroll: true });
      onDismiss();
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [anchor, onDismiss]);

  return createPortal(
    <div className="player-popover" ref={popover} role="dialog" aria-labelledby="player-profile-title">{children}</div>,
    document.body,
  );
}
