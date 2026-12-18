'use client';
import {useRef, useState} from 'react';
import Link from 'next/link';
import type {Picture} from '../content/catalog';
import Photo from './Photo';

type Slide = {title: string; category: string; url: string; photo: Picture; action: string};
const folio = (n: number) => String(n + 1).padStart(2, '0');

export default function Hero({slides}: {slides: Slide[]}) {
  const [index, setIndex] = useState(0);
  const [underlay, setUnderlay] = useState<Picture | null>(null);
  const [direction, setDirection] = useState('next');
  const requested = useRef(0);
  const revision = useRef(0);
  const current = slides[index];

  async function turn(step: number) {
    const next = (requested.current + step + slides.length) % slides.length;
    requested.current = next;
    const request = ++revision.current;
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate) {
      const image = new window.Image();
      image.src = slides[next].photo.src;
      try { await image.decode(); } catch { /* The caption and project link remain available. */ }
    }
    if (request !== revision.current) return;
    setUnderlay(animate && next !== index ? current.photo : null);
    setDirection(step > 0 ? 'next' : 'prev');
    setIndex(next);
  }

  return <section className="cover-edition video-hero" aria-labelledby="cover-title">
    <div className="cover-spread">
      <div className="cover-author">
        <p className="cover-imprint">Portfólio editorial</p>
        <h1 id="cover-title"><span>Larissa</span> <em>Tirabassi</em></h1>
        <p className="cover-intro">Conto histórias em reportagens, fotografias e páginas de revista.</p>
        <a className="cover-explore" href="#selecionados">Explorar trabalhos <span aria-hidden="true">↓</span></a>
      </div>
      <div className="cover-exhibit" role="group" aria-label="Capas do portfólio"
        onKeyDown={e => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            void turn(e.key === 'ArrowRight' ? 1 : -1);
          }
        }}>
        <div className="cover-print" data-direction={direction}>
          <Link href={current.url} className="cover-plate" aria-label={current.action + ' · ' + current.title}>
            {underlay && <span aria-hidden="true" className="cover-exposure cover-underlay" data-portrait={underlay.height > underlay.width}>
              <Photo photo={{...underlay, alt: ''}} eager/>
            </span>}
            <span className="cover-exposure" key={current.url} onAnimationEnd={() => setUnderlay(null)} data-portrait={current.photo.height > current.photo.width}>
              <Photo photo={current.photo} eager/>
            </span>
          </Link>
          <div className="cover-caption">
            <div aria-live="polite" aria-atomic="true">
              <span className="cover-medium">{current.category}</span>
              <Link className="cover-work" href={current.url}>{current.title} <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="cover-paging">
              <button aria-label="Capa anterior" onClick={() => void turn(-1)}>←</button>
              <span className="slide-count">{folio(index)} / {folio(slides.length - 1)}</span>
              <button aria-label="Próxima capa" onClick={() => void turn(1)}>→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="cover-colophon"><span>Jornalismo · Fotografia · Audiovisual · Design · Marketing</span><span>Sorocaba, SP</span></div>
  </section>;
}
