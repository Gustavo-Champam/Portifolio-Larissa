'use client';
import {useState,useRef,type TouchEvent} from 'react';
import type {Picture} from '../content/catalog';
import Photo from './Photo';
import ZoomFrame from './ZoomFrame';
import Viewer from './Viewer';
import BasketballCut from './BasketballCut';
export default function PhotoExperience({items,basketball=false,theme}:{items:Picture[];basketball?:boolean;theme?:string}){
 const [index,setIndex]=useState(0),[expanded,setExpanded]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null), touch=useRef<{x:number;y:number}|null>(null);
 const n=items.length;
 const thematic=basketball||['anime','events','laser'].includes(theme||'');
 const current=items[index];
 const [pass,setPass]=useState<{previous:Picture;direction:string;id:number}|null>(null);
 const revision=useRef(0);
 const requested=useRef(index);

 async function select(i:number,direction=i>requested.current?'next':'prev'){
   if(i===requested.current)return;
   requested.current=i;
   const request=++revision.current;
   const animate=thematic&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(animate){
     const incoming=new window.Image();
     incoming.src=items[i].src;
     try{await incoming.decode()}catch{/* The actual image element handles its own load. */}
     if(request!==revision.current)return;
   }
   setPass(animate?{previous:current,direction,id:request}:null);
   setIndex(i);
 }
 const step=(d:number)=>select((requested.current+d+n)%n,d>0?'next':'prev');
 function startSwipe(e:TouchEvent){if(e.touches.length>1){touch.current=null;return}touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}
 function endSwipe(e:TouchEvent){
   if(!touch.current)return;
   const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;
   touch.current=null;
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1);
 }
 const effect=pass?(basketball?<BasketballCut key={pass.id} previous={pass.previous} reverse={pass.direction==="prev"} finish={()=>setPass(active=>active?.id===pass.id?null:active)}/>:<span key={pass.id} className={"themed-cut cut-"+theme} aria-hidden="true" onAnimationEnd={e=>{if(e.target===e.currentTarget)setPass(active=>active?.id===pass.id?null:active)}}><Photo photo={{...pass.previous,alt:""}} eager/><i/><i/></span>):null;
 if(!n)return null;
 function open(i=index){revision.current++;requested.current=i;setIndex(i);setPass(null);setExpanded(true);dialog.current?.showModal()}
 return <div data-shot={!!pass} data-direction={pass?.direction} id={basketball?"sequencia-basquete":undefined} data-sport={basketball} className={"photo-experience "+(theme?"gallery-theme-"+theme:"")} tabIndex={0} aria-label="Exposição fotográfica" onKeyDown={e=>{const target=e.target as HTMLElement;if(!thematic&&target.closest(".all-photos")&&!target.closest(".exhibition-lightbox"))return;if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='ArrowRight'){e.preventDefault();step(1)}}}>
 <div className="exhibition-head">{basketball&&<span className="half-court" aria-hidden="true"/>}<span className="micro">{basketball?"BASQUETE / SEQUÊNCIA FOTOGRÁFICA":"EXPOSIÇÃO / ACERVO"}</span><span className={basketball?"micro sport-score":"micro"} aria-live="polite"><b key={index}>{String(index+1).padStart(2,'0')}</b> / {String(n).padStart(2,'0')}</span></div>
 <div className="exhibition-stage" onTouchStart={startSwipe} onTouchEnd={endSwipe}>
 <button className="exhibition-arrow prev" aria-label="Fotografia anterior" onClick={()=>step(-1)}>‹</button><button className="exhibition-photo" data-cursor="Ampliar" onClick={()=>open()} aria-label="Ampliar fotografia selecionada"><Photo key={current.src} photo={current} eager/>{!expanded&&effect}<span className="exhibition-enlarge" aria-hidden="true">＋</span></button><button className="exhibition-arrow next" aria-label="Próxima fotografia" onClick={()=>step(1)}>›</button></div>
 <div className="exhibition-caption"><span>{current.caption||current.alt}</span><span className="micro">FOTO {String(index+1).padStart(2,'0')}</span></div>
 <div className="exhibition-strip" aria-label="Selecionar fotografia">{items.map((im,i)=><button key={im.src} className="exhibition-thumb" aria-label={'Selecionar foto '+(i+1)} aria-pressed={index===i} onClick={()=>select(i)}><Photo photo={im} small/><span>{i+1}</span></button>)}</div>

 <div className="all-photos"><span className="micro">FOLHA DE CONTATO / TODAS AS IMAGENS</span>{thematic?<div className="gallery">{items.map((im,i)=><button className="gallery-item" key={im.src} onClick={()=>open(i)} aria-label={"Ampliar foto "+(i+1)+". "+im.alt}><Photo photo={im} small/><span aria-hidden="true">＋</span></button>)}</div>:<Viewer items={items}/>} <dialog ref={dialog} className="lightbox exhibition-lightbox" aria-label="Fotografia ampliada" onClose={()=>{revision.current++;requested.current=index;setPass(null);setExpanded(false)}} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}><div className="light-head"><span>Fotografia {index+1} / {n}</span><button onClick={()=>dialog.current?.close()}>Fechar ×</button></div>{expanded&&<div className="light-stage"><button aria-label="Anterior" onClick={()=>step(-1)}>‹</button><ZoomFrame key={current.src} step={step}><span className="enlarged-frame"><Photo key={current.src} photo={current} eager/>{effect}</span></ZoomFrame><button aria-label="Próxima" onClick={()=>step(1)}>›</button></div>}<p>{current.caption||current.alt}</p></dialog></div>
 </div>
}