'use client';
import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';
type Flight={el:HTMLImageElement;rect:DOMRect;slug:string;timer:number};
export default function SharedMotion(){
 const path=usePathname(),flight=useRef<Flight|null>(null);
 useEffect(()=>{
  const clear=()=>{const f=flight.current;if(f){clearTimeout(f.timer);f.el.remove();flight.current=null}};
  const onClick=(e:MouseEvent)=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const a=(e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-project-transition]');if(!a||a.target==='_blank')return;const slug=a.dataset.projectTransition;if(!slug||location.pathname.includes('/'+slug+'/'))return;const img=a.querySelector<HTMLImageElement>('.curated-art img,.card-img img,.next-image img');if(!img?.naturalWidth)return;const r=img.getBoundingClientRect();if(r.width<20||r.height<20)return;clear();const el=img.cloneNode(false) as HTMLImageElement;el.className='shared-flight';el.removeAttribute('id');el.removeAttribute('style');el.alt='';el.setAttribute('aria-hidden','true');Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',maxWidth:'none',maxHeight:'none',margin:'0'});document.body.appendChild(el);flight.current={el,rect:r,slug,timer:window.setTimeout(clear,1800)}};
  document.addEventListener('click',onClick,true);return()=>{document.removeEventListener('click',onClick,true);clear()}
 },[]);
 useEffect(()=>{
  const f=flight.current;if(!f)return;
  if(!path.includes('/'+f.slug+'/'))return;
  let frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{const dest=document.querySelector<HTMLImageElement>('.project-art .media-image');const r=dest?.getBoundingClientRect();if(!r||r.bottom<0||r.top>innerHeight||!r.width){f.el.animate([{opacity:1},{opacity:0}],{duration:230}).finished.finally(()=>{f.el.remove()});return}
   const anim=f.el.animate([{transform:'none',opacity:1},{transform:'translate('+(r.left-f.rect.left)+'px,'+(r.top-f.rect.top)+'px) scale('+(r.width/f.rect.width)+','+(r.height/f.rect.height)+')',opacity:.97,offset:.86},{transform:'translate('+(r.left-f.rect.left)+'px,'+(r.top-f.rect.top)+'px) scale('+(r.width/f.rect.width)+','+(r.height/f.rect.height)+')',opacity:0}],{duration:560,easing:'cubic-bezier(.22,.75,.25,1)',fill:'forwards'});anim.finished.finally(()=>{f.el.remove();if(flight.current===f){clearTimeout(f.timer);flight.current=null}})})});
  return()=>cancelAnimationFrame(frame)
 },[path]);
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let dead=false;let dispose:()=>void=()=>{};
  async function setup(){const target=document.querySelector('.lead-photo');if(!target)return;const [{gsap},{ScrollTrigger}]=await Promise.all([import('gsap'),import('gsap/ScrollTrigger')]);if(dead)return;gsap.registerPlugin(ScrollTrigger);const ctx=gsap.context(()=>{gsap.fromTo(target,{y:12},{y:-12,ease:'none',scrollTrigger:{trigger:target,start:'top bottom',end:'bottom top',scrub:.7}})});dispose=()=>ctx.revert()}
  setup().catch(()=>{});return()=>{dead=true;dispose()}
 },[path]);
 return null
}