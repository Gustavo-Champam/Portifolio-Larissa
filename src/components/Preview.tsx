'use client';
import {useEffect,useRef,useState} from 'react';

export default function Preview({slug}:{slug:string}){
 const marker=useRef<HTMLSpanElement>(null);
 const [active,setActive]=useState(false);
 useEffect(()=>{
  const host=marker.current?.closest('a');
  if(!host)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(hover:none)');
  const save=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
  if(save)return;
  let timer:number;
  function stop(){clearTimeout(timer);setActive(false)}
  function start(){
   if(!reduce.matches){clearTimeout(timer);timer=window.setTimeout(()=>setActive(true),240)}
  }
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)stop();
    else if(touch.matches && entry.intersectionRatio>=.72)start();
  },{threshold:[0,.72]});
  observer.observe(marker.current!);
  host.addEventListener('pointerenter',start);
  host.addEventListener('pointerleave',stop);
  host.addEventListener('focus',start);
  host.addEventListener('blur',stop);
  reduce.addEventListener('change',stop);
  return ()=>{
   clearTimeout(timer);observer.disconnect();
   host.removeEventListener('pointerenter',start);host.removeEventListener('pointerleave',stop);
   host.removeEventListener('focus',start);host.removeEventListener('blur',stop);
   reduce.removeEventListener('change',stop);
  };
 },[]);
 return <span ref={marker} className="clip-preview" aria-hidden="true">{active&&<video muted playsInline autoPlay src={'/previews/'+slug+'.mp4'} onPlaying={e=>e.currentTarget.dataset.ready='true'} onEnded={()=>setActive(false)}/>}</span>
}
