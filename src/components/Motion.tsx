'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
export default function Motion(){
 const pathname=usePathname();
 useEffect(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduce.matches)return;
  const root=document.documentElement;
  const cleanup:Array<()=>void>=[];
  const stage=document.querySelector<HTMLElement>('.video-hero');
  if(stage){
    try{
      if(!sessionStorage.getItem('lt-atelier-vista')){
        root.classList.add('first-edition');
        sessionStorage.setItem('lt-atelier-vista','1');
      }
    }catch{/* Storage can be unavailable in a private browser session. */}
  }
  const nodes=[...document.querySelectorAll<HTMLElement>('.reveal,.curated-card,.lead-photo,.chapter-piece,.area-paper,.mosaic-tile,.social-print,.archive-grid .card,.project-figure,.project-intro,.project-notes,.media-section h2,.author-portrait,.author-profile .bio,.profile-page .bio,.contact-page,.end-grid,.footer-signature')];
  const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('motion-entered');observer.unobserve(e.target)}},{threshold:.12,rootMargin:'0px 0px -12px 0px'});
  nodes.forEach(el=>{el.classList.add('motion-ready');const siblings=el.parentElement?Array.from(el.parentElement.children):[];el.style.setProperty('--sequence',String(Math.min(siblings.indexOf(el)%4,3)));observer.observe(el)});
  const manifest=document.querySelector<HTMLElement>('.editorial-manifest p');
  const words=manifest?[...manifest.querySelectorAll<HTMLElement>('.ink-word')]:[];
  const sections=[...document.querySelectorAll<HTMLElement>('.chapter,.video-areas,.video-mosaic,.video-social')];
  const progress=document.querySelector<HTMLElement>('.reading-progress');
  let frame=0;
  function render(){frame=0;const h=innerHeight;const max=document.documentElement.scrollHeight-h;progress?.style.setProperty('--read',String(max>0?scrollY/max:0));
   if(manifest){const r=manifest.getBoundingClientRect();const t=Math.max(0,Math.min(1,(h*.84-r.top)/(r.height+h*.45)));words.forEach((w,i)=>w.style.setProperty('--ink',String(Math.max(.28,Math.min(1,.28+(t*words.length-i)*.72)))))}
   for(const section of sections){const r=section.getBoundingClientRect();if(r.bottom>=0&&r.top<=h){const t=Math.max(0,Math.min(1,(h-r.top)/(h+r.height)));section.style.setProperty('--section-travel',String(t))}}
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render)}
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});schedule();
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
   for(const el of document.querySelectorAll<HTMLElement>('.area-paper,.social-print,.chapter-books .chapter-piece,.archive-grid .card-img,.curated-art,.project-art,.author-portrait')){
    function move(e:PointerEvent){const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--tilt-x',(-y*9)+'deg');el.style.setProperty('--tilt-y',(x*9)+'deg');el.style.setProperty('--shine-x',((x+.5)*100)+'%');el.style.setProperty('--shine-y',((y+.5)*100)+'%');el.classList.add('pointer-live')}
    function leave(){el.style.setProperty('--tilt-x','0deg');el.style.setProperty('--tilt-y','0deg');el.classList.remove('pointer-live')}
    el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);cleanup.push(()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);leave()})
   }
  }
  return()=>{observer.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);cancelAnimationFrame(frame);cleanup.forEach(f=>f());nodes.forEach(e=>e.classList.remove('motion-ready','motion-entered'));root.classList.remove('first-edition')}
 },[pathname]);return null
}
