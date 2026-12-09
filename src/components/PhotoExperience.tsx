'use client';
import {useState,useRef,type TouchEvent} from 'react';
import type {Picture} from '../content/catalog';
import Photo from './Photo';
import Viewer from './Viewer';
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
 function startSwipe(e:TouchEvent){touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}
 function endSwipe(e:TouchEvent){
   if(!touch.current)return;
   const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;
   touch.current=null;
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1);
 }
 const effect=pass?(basketball?<span className="burst-exposure" key={pass.id} aria-hidden="true">
   {[0,1,2].map(band=><span className="burst-blade" key={band}
     onAnimationEnd={band===2?e=>{if(e.target===e.currentTarget)setPass(active=>active?.id===pass.id?null:active)}:undefined}>
     <Photo photo={{...pass.previous,alt:''}} eager/>
   </span>)}
 <svg className="court-trace" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path pathLength="1" d="M16 20H584V340H16Z M300 20V340 M16 110H120V250H16 M584 110H480V250H584 M16 40A140 140 0 0 1 16 320 M584 40A140 140 0 0 0 584 320"/><circle pathLength="1" cx="300" cy="180" r="48"/><path className="court-accent" pathLength="1" d="M40 155V205 M560 155V205 M40 180H52 M560 180H548"/></svg><svg className="sport-trajectory" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M65 280 Q300 -25 535 200" pathLength="1"/><g><circle r="6" fill="#e5b780"/><path className="ball-seam" d="M-6 0H6M0 -6V6M-4 -4Q4 0 -4 4"/><animateMotion dur=".78s" path={pass.direction==="prev"?"M535 200 Q300 -25 65 280":"M65 280 Q300 -25 535 200"} fill="freeze"/></g></svg></span>:<span key={pass.id} className={"themed-cut cut-"+theme} aria-hidden="true" onAnimationEnd={e=>{if(e.target===e.currentTarget)setPass(active=>active?.id===pass.id?null:active)}}><Photo photo={{...pass.previous,alt:""}} eager/><i/><i/></span>):null;
 if(!n)return null;
 function open(i=index){revision.current++;requested.current=i;setIndex(i);setPass(null);setExpanded(true);dialog.current?.showModal()}
 return <div data-shot={!!pass} data-direction={pass?.direction} id={basketball?"sequencia-basquete":undefined} data-sport={basketball} className={"photo-experience "+(theme?"gallery-theme-"+theme:"")} tabIndex={0} aria-label="Exposição fotográfica" onKeyDown={e=>{const target=e.target as HTMLElement;if(!thematic&&target.closest(".all-photos")&&!target.closest(".exhibition-lightbox"))return;if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='ArrowRight'){e.preventDefault();step(1)}}}>
 <div className="exhibition-head">{basketball&&<span className="half-court" aria-hidden="true"/>}<span className="micro">{basketball?"BASQUETE / SEQUÊNCIA FOTOGRÁFICA":"EXPOSIÇÃO / ACERVO"}</span><span className={basketball?"micro sport-score":"micro"} aria-live="polite"><b key={index}>{String(index+1).padStart(2,'0')}</b> / {String(n).padStart(2,'0')}</span></div>
 <div className="exhibition-stage" onTouchStart={startSwipe} onTouchEnd={endSwipe}>
 <button className="exhibition-arrow prev" aria-label="Fotografia anterior" onClick={()=>step(-1)}>‹</button><button className="exhibition-photo" onClick={()=>open()} aria-label="Ampliar fotografia selecionada"><Photo key={current.src} photo={current} eager/>{effect}<span className="exhibition-enlarge" aria-hidden="true">＋</span></button><button className="exhibition-arrow next" aria-label="Próxima fotografia" onClick={()=>step(1)}>›</button></div>
 <div className="exhibition-caption"><span>{current.caption||current.alt}</span><span className="micro">FOTO {String(index+1).padStart(2,'0')}</span></div>
 <div className="exhibition-strip" aria-label="Selecionar fotografia">{items.map((im,i)=><button key={im.src} className="exhibition-thumb" aria-label={'Selecionar foto '+(i+1)} aria-pressed={index===i} onClick={()=>select(i)}><Photo photo={im}/><span>{i+1}</span></button>)}</div>

 <div className="all-photos"><span className="micro">FOLHA DE CONTATO / TODAS AS IMAGENS</span>{thematic?<div className="gallery">{items.map((im,i)=><button className="gallery-item" key={im.src} onClick={()=>open(i)} aria-label={"Ampliar foto "+(i+1)+". "+im.alt}><Photo photo={im} small/><span aria-hidden="true">＋</span></button>)}</div>:<Viewer items={items}/>} <dialog ref={dialog} className="lightbox exhibition-lightbox" aria-label="Fotografia ampliada" onClose={()=>{revision.current++;requested.current=index;setPass(null);setExpanded(false)}} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}><div className="light-head"><span>Fotografia {index+1} / {n}</span><button onClick={()=>dialog.current?.close()}>Fechar ×</button></div>{expanded&&<div className="light-stage" onTouchStart={startSwipe} onTouchEnd={endSwipe}><button aria-label="Anterior" onClick={()=>step(-1)}>‹</button><span className="enlarged-frame"><Photo key={current.src} photo={current} eager/>{effect}</span><button aria-label="Próxima" onClick={()=>step(1)}>›</button></div>}<p>{current.caption||current.alt}</p></dialog></div>
 </div>
}