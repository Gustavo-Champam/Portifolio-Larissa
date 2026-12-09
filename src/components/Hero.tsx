'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type {Picture} from '../content/catalog';
import Photo from './Photo';
import OrbitSeal from './OrbitSeal';
type Slide={title:string;category:string;url:string;photo:Picture};
export default function Hero({slides,back}:{slides:Slide[];back:Picture}){
 const [index,setIndex]=useState(0), stage=useRef<HTMLElement>(null);
 useEffect(()=>{const el=stage.current;if(!el||!matchMedia('(prefers-reduced-motion: no-preference)').matches)return;let frame=0;const update=()=>{if(frame)return;frame=requestAnimationFrame(()=>{const r=el.getBoundingClientRect();el.style.setProperty('--travel',String(Math.max(0,Math.min(1,-r.top/r.height))));frame=0})};addEventListener('scroll',update,{passive:true});update();return()=>{removeEventListener('scroll',update);cancelAnimationFrame(frame)}},[]);
 const current=slides[index];const change=(n:number)=>setIndex(i=>(i+n+slides.length)%slides.length);
 return <section className="video-hero" ref={stage} onPointerMove={e=>{if(e.pointerType!=='mouse')return;const b=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--mx',((e.clientX-b.left)/b.width-.5)*28+'px');e.currentTarget.style.setProperty('--my',((e.clientY-b.top)/b.height-.5)*20+'px')}} onPointerLeave={e=>{e.currentTarget.style.setProperty('--mx','0px');e.currentTarget.style.setProperty('--my','0px')}}>
 <div className="video-hero-meta"><span>EDIÇÃO 01 — PORTFÓLIO</span><span>SOROCABA · BRASIL</span></div>
 <div className="constellation" aria-label="Trabalhos em destaque">
 <Link prefetch={false} className="float-piece float-a" href="/projetos/revista-singular/"><div className="float-inner"><Photo photo={{...back,src:back.src}} eager/><span>01 / DESIGN EDITORIAL</span></div></Link>
 <Link prefetch={false} className="float-piece float-b" href="/projetos/cinema-na-estacao-paula-souza/"><div className="float-inner"><Image src="/capa/jornal.webp" width={1150} height={1480} alt="Página de jornal sobre cinema na Estação Paula Souza" priority/><span>02 / JORNALISMO</span></div></Link>
 <Link prefetch={false} className="float-piece float-c" href={current.url} key={current.url}><div className="float-inner"><Photo photo={current.photo} small eager/><span>{current.category} / {current.title}</span></div></Link>
 <Link prefetch={false} className="float-piece float-d" href="/projetos/ativa-laser/"><div className="float-inner"><Image src="/media/ativa-laser/01.webp" width={945} height={1680} alt="Campanha gráfica para Ativa Laser" priority/><span>04 / MARKETING</span></div></Link>
 <Link prefetch={false} className="float-piece float-e" href="/projetos/revista-cosmos/"><div className="float-inner"><Image src="/editorial/cosmos-01.webp" width={1024} height={1449} alt="Capa da revista Cosmos" priority/><span>05 / PUBLICAÇÃO</span></div></Link>
 <Link prefetch={false} className="float-piece float-f" href="/projetos/cagado-da-serra/"><div className="float-inner"><Photo photo={slides[2].photo} small eager/><span>06 / AUDIOVISUAL</span></div></Link>
 <div className="hero-center opening"><div className="hero-author">LARISSA TIRABASSI</div><h1>O mundo através<br/>do <em>meu olhar.</em></h1><p>Sou Larissa Tirabassi. Faço reportagens, fotografo eventos e diagramo revistas.</p><Link prefetch={false} href="#selecionados" className="hero-explore">Explorar trabalhos <span aria-hidden="true">↓</span></Link></div>
 </div>
 <OrbitSeal/><div className="video-hero-foot"><span>JORNALISMO · AUDIOVISUAL · FOTOGRAFIA · DESIGN · MARKETING</span><div className="slide-control"><span aria-live="polite" className="slide-count">{String(index+1).padStart(2,'0')} / {String(slides.length).padStart(2,'0')}</span><button aria-label="Capa anterior" onClick={()=>change(-1)}>‹</button><button aria-label="Próxima capa" onClick={()=>change(1)}>›</button></div></div>
 </section>
}