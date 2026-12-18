'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import Photo from './Photo';
import type {Picture} from '../content/catalog';

type Moment={title:string;label:string;text:string;url:string;action:string;photo:Picture};
export default function Trajectory({moments}:{moments:Moment[]}){
 const [current,setCurrent]=useState(0);
 const section=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const rows=Array.from(section.current!.querySelectorAll('li'));
  let frame=0;
  function measure(){
   frame=0;
   let best=Infinity,index=0;
   const center=innerWidth<=760&&innerHeight>520?(section.current!.querySelector('aside')!.getBoundingClientRect().height+72+innerHeight)/2:innerHeight*.5;
   rows.forEach((row,i)=>{
    const r=row.getBoundingClientRect();
    const distance=Math.abs(r.top+r.height/2-center);
    if(distance<best){best=distance;index=i}
   });
   setCurrent(index);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
  schedule();
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[]);
 const active=moments[current];
 return <div className="journey" ref={section}>
  <aside>
   <div className="journey-picture"><Photo key={active.url} photo={active.photo} small/></div>
   <nav aria-label="Etapas da trajetória">{moments.map((m,i)=><a href={'#etapa-'+i} key={m.url} aria-current={current===i?'step':undefined} aria-label={m.title}>0{i+1}</a>)}</nav>
  </aside>
  <ol>{moments.map((m,i)=><li id={'etapa-'+i} data-current={current===i} key={m.title}>
   <span className="micro">{m.label}</span><h3>{m.title}</h3>
   <p>{m.text}</p><Link className="chapter-link" href={m.url}>{m.action} ↗</Link>
  </li>)}</ol>
 </div>
}
