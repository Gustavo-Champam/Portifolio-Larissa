'use client';

import useFullscreen from './useFullscreen';
import {useEffect, useRef, useState, type ReactNode, type RefObject} from 'react';

export default function LedScreen({player, children}: {
  player: RefObject<HTMLVideoElement | null>;
  children: ReactNode;
}) {
  const [enabled, setEnabled] = useState(true);
  const {exhibit, expanded, control} = useFullscreen();
  const light = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const video = player.current;
    const canvas = light.current;
    const context = canvas?.getContext('2d', {alpha:false});
    if (!enabled || !canvas || !context || !video) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    let visible = false;
    const refresh = () => {
      clearTimeout(timer);
      if (!visible || document.hidden || reduced.matches || video.readyState < 2) {
        canvas.style.opacity = '0';
        return;
      }
      // A tiny frame supplies the light around the panel from the same video.
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.style.opacity = '1';
      if (!video.paused && !video.ended) timer = window.setTimeout(refresh, 125);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(video);
    const events = ['loadeddata', 'playing', 'pause', 'seeked', 'ended'];
    events.forEach(event => video.addEventListener(event, refresh));
    reduced.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      events.forEach(event => video.removeEventListener(event, refresh));
      reduced.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [enabled, player]);

  return <div ref={exhibit} className="led-exhibit" data-led={enabled} data-expanded={expanded}>
    <div className="film-header">
      <span className="micro">Expo Print</span>
      <button type="button" aria-pressed={enabled} onClick={() => setEnabled(value => !value)}>
        <span aria-hidden="true" className="led-switch"/> Efeito de LED
      </button>
      {control}
    </div>
    <div className="film-stage led-stage">
      <div className="led-cabinet">
        <canvas ref={light} className="led-light" width="32" height="18" aria-hidden="true"/>
        {children}
        <div className="led-matrix" aria-hidden="true"/>
      </div>
    </div>
  </div>;
}
