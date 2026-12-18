'use client';
import {useEffect, useRef, useState} from 'react';
import type {Picture, Resource} from '../content/catalog';
import type {Theme} from '../content/entrances';
import Photo from './Photo';
import EntranceLayers, {Orion} from './EntranceLayers';

const stars = Array.from({length:26}, (_,i) => ({
  left:(i*37+13)%100+'%', top:(i*53+17)%100+'%', width:1+i%3, height:1+i%3
}));

type Props = {photo:Picture; theme:Theme; label:string; inside?:Picture; action?:Resource};

export default function ThemeArt({photo,theme,label,inside,action}:Props) {
  const [take,setTake]=useState(0);
  const stage=useRef<HTMLDivElement>(null);
  const serial=useRef(0);
  function play(){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setTake(++serial.current);
  }
  useEffect(()=>{
    const node=stage.current;
    if(!node)return;
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        observer.disconnect();
        play();
      }
    },{threshold:.35});
    if(!preference.matches)observer.observe(node);
    const change=()=>{if(preference.matches){observer.disconnect();setTake(0)}};
    preference.addEventListener('change',change);
    return ()=>{observer.disconnect();preference.removeEventListener('change',change)};
  },[]);
  useEffect(()=>{
    if(!take)return;
    const timer=window.setTimeout(()=>setTake(0),1500);
    return ()=>window.clearTimeout(timer);
  },[take]);

  return <div className={'theme-art theme-'+theme} data-playing={take>0}>
    <div className="theme-top micro">{label}</div>
    <div className="theme-stage" ref={stage}>
      <Photo photo={photo} eager/>
      {theme==='cosmos'&&<div className="theme-stars" aria-hidden="true">
        {stars.map((style,i)=><i key={i} style={style}/>)}<span className="orbit-ring ring-one"/><span className="orbit-ring ring-two"/><Orion/>
      </div>}
      {theme==='events'&&<div className="viewfinder" aria-hidden="true"><i/><i/><i/><i/><span>AF</span></div>}
      {theme==='basketball'&&<div className="theme-court" aria-hidden="true"><span/><i/></div>}
      {take>0&&<div className="entrance-layers" aria-hidden="true" key={take}><EntranceLayers theme={theme} photo={photo} inside={inside}/></div>}
    </div>
    <div className="theme-bottom"><div className="theme-actions">
      <button type="button" disabled={take>0} onClick={play} aria-label={'Rever abertura de '+label}>↻ Rever abertura</button>
      {action&&<a href={action.url}>{action.label}</a>}
    </div></div>
  </div>;
}
