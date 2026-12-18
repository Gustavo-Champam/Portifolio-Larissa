'use client';
import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';
export default function CreativeDetails(){
 const path=usePathname(),cursor=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const main=document.querySelector<HTMLElement>('main');
  main?.animate([{opacity:.65,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'});
  const clean:Array<()=>void>=[];
  if(fine){
   const c=cursor.current;
   const follow=(e:PointerEvent)=>{if(!c)return;const t=(e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');c.style.transform='translate3d('+Math.min(e.clientX,innerWidth-92)+'px,'+Math.min(e.clientY,innerHeight-54)+'px,0)';c.dataset.visible=t?'true':'false';c.textContent=t?.dataset.cursor||''};
   const hide=()=>{if(c)c.dataset.visible='false'};
   window.addEventListener('pointermove',follow,{passive:true});window.addEventListener('blur',hide);document.addEventListener('pointerleave',hide);window.addEventListener('scroll',hide);clean.push(()=>{window.removeEventListener('pointermove',follow);window.removeEventListener('blur',hide);window.removeEventListener('scroll',hide);document.removeEventListener('pointerleave',hide);hide()});
   for(const el of document.querySelectorAll<HTMLElement>('.hero-explore,.archive-call .button,.end-links a,.nav-contact,.project-read')){
    const move=(e:PointerEvent)=>{const r=el.getBoundingClientRect();el.style.setProperty('--mag-x',((e.clientX-r.left-r.width/2)*.10)+'px');el.style.setProperty('--mag-y',((e.clientY-r.top-r.height/2)*.14)+'px')};
    const leave=()=>{el.style.setProperty('--mag-x','0px');el.style.setProperty('--mag-y','0px')};el.classList.add('magnetic');el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);clean.push(()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);leave();el.classList.remove('magnetic')})
   }
  }
  const header=document.querySelector<HTMLElement>('.masthead');
  const update=()=>header?.classList.toggle('nav-scrolled',scrollY>80);
  update();window.addEventListener('scroll',update,{passive:true});clean.push(()=>window.removeEventListener('scroll',update));
  return()=>clean.forEach(f=>f())
 },[path]);
 return <div className="creative-cursor" ref={cursor} aria-hidden="true"/>
}