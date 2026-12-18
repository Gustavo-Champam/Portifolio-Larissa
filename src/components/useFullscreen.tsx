'use client';

import {useEffect, useRef, useState} from 'react';

export default function useFullscreen() {
  const [expanded, setExpanded] = useState(false);
  const exhibit = useRef<HTMLDivElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const panel = exhibit.current;
    if (!panel) return;
    function sync() {
      setExpanded(document.fullscreenElement === panel);
    }
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  async function toggleScreen() {
    const panel = exhibit.current;
    if (!panel) return;
    if (document.fullscreenElement === panel) {
      await document.exitFullscreen();
      return;
    }
    if (expanded) {
      setExpanded(false);
      expandButton.current?.focus({preventScroll:true});
      return;
    }
    if (document.fullscreenEnabled && panel.requestFullscreen) {
      try {
        await panel.requestFullscreen();
        return;
      } catch {
        // Some browsers only allow native fullscreen for the video itself.
      }
    }
    setExpanded(true);
  }

  useEffect(() => {
    const panel = exhibit.current;
    if (!expanded || !panel || document.fullscreenElement === panel) return;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    if (panel.showPopover) {
      panel.popover = 'manual';
      panel.showPopover();
    }
    expandButton.current?.focus({preventScroll:true});
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !panel.querySelector('dialog[open]')) setExpanded(false);
    };
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
      document.documentElement.style.overflow = overflow;
      if (panel.popover) {
        if (panel.isConnected) panel.hidePopover();
        panel.removeAttribute('popover');
      }
    };
  }, [expanded]);

  const control = (
      <button ref={expandButton} type="button" className="expand-screen" onClick={toggleScreen}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d={expanded?'M9 3v6H3 M15 3v6h6 M3 15h6v6 M21 15h-6v6':'M3 9V3h6 M15 3h6v6 M3 15v6h6 M21 15v6h-6'}/>
        </svg>
        {expanded?'Sair da tela cheia':'Tela cheia'}
      </button>
  );
  return {exhibit, expanded, control};
}
