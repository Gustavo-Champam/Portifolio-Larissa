'use client';
import {useState,useEffect,useRef} from 'react';
import type {Picture} from '../content/catalog';
import Photo from './Photo';
export type Theme='theater'|'cosmos'|'laser'|'anime'|'events'|'basketball';
const config:Record<Theme,{label:string;action:string;hint:string}>={theater:{label:'BASTIDORES / CENA 01',action:'Abrir cortinas',hint:'Uma entrada de palco para a reportagem.'},cosmos:{label:'COSMOS / ÓRBITA 01',action:'Entrar em órbita',hint:'Mova o cursor para explorar o universo.'},laser:{label:'ATIVA / FEIXE 01',action:'Ativar revelação',hint:'Um feixe revela o trabalho gráfico.'},anime:{label:'ANIME ARTS / QUADRO 01',action:'Virar quadro',hint:'Uma sequência visual inspirada em mangás.'},events:{label:'COBERTURA / VIEWFINDER',action:'Disparar câmera',hint:'O visor marca a entrada em cena.'},basketball:{label:'QUADRA / AQUECIMENTO',action:'Iniciar sequência',hint:'A quadra entra em jogo.'}};
const stars=Array.from({length:38},(_,i)=>({x:(i*37+13)%100,y:(i*53+17)%100,s:1+(i%3),d:(i%7)*.3}));
export default function ThemeArt({photo,theme}:{photo:Picture;theme:Theme}){
 const [play,setPlay]=useState(0);
 const [active,setActive]=useState(false);
 const stage=useRef<HTMLDivElement>(null);
 const cfg=config[theme];
 function run(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;setPlay(p=>p+1);setActive(true)}
 useEffect(()=>{if(!active)return;const timer=setTimeout(()=>setActive(false),1200);return()=>clearTimeout(timer)},[play,active]);
 useEffect(()=>{const node=stage.current;if(!node||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let done=false;const obs=new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!done){done=true;obs.disconnect();setPlay(p=>p+1);setActive(true)}},{threshold:.3});obs.observe(node);return()=>obs.disconnect()},[]);
 return <div className={'theme-art theme-'+theme} data-playing={active} ref={stage} onPointerMove={e=>{if(e.pointerType!=='mouse')return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*14+'px');e.currentTarget.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*14+'px')}} onPointerLeave={e=>{e.currentTarget.style.setProperty('--mx','0px');e.currentTarget.style.setProperty('--my','0px')}}>
 <div className="theme-top micro"><span>{cfg.label}</span><span>LT / ACERVO</span></div>
 <div className="theme-stage"><Photo photo={photo} eager/>
 {theme==='cosmos'&&<div className="theme-stars" aria-hidden="true">{stars.map((s,i)=><i key={i} style={{left:s.x+'%',top:s.y+'%',width:s.s,height:s.s,animationDelay:s.d+'s'}}/>)}<span className="orbit-ring ring-one"/><span className="orbit-ring ring-two"/></div>}
 {theme==='events'&&<div className="viewfinder" aria-hidden="true"><i/><i/><i/><i/><span>AF</span></div>}
 {theme==='basketball'&&<div className="theme-court" aria-hidden="true"><span/><i/></div>}
 {active&&<div key={play} className="theme-animation" aria-hidden="true"><i/><i/><i/><i/></div>}</div>
 <div className="theme-bottom"><span>{cfg.hint}</span><div className="theme-actions"><button onClick={run}>{cfg.action} ↗</button>{theme==="cosmos"&&<a href="#folhear">Folhear edição ↓</a>}</div></div>
 </div>
}