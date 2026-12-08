'use client';
import {useState,useRef} from 'react';
import type {Picture} from '../content/catalog';
import Photo from './Photo';
import Viewer from './Viewer';
export default function PhotoExperience({items}:{items:Picture[]}){
 const [index,setIndex]=useState(0),[expanded,setExpanded]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null), touch=useRef<{x:number;y:number}|null>(null);
 const n=items.length;if(!n)return null;
 const current=items[index];
 const step=(d:number)=>setIndex(i=>(i+d+n)%n);
 function open(){setExpanded(true);dialog.current?.showModal()}
 return <div className="photo-experience" tabIndex={0} aria-label="Exposição fotográfica" onKeyDown={e=>{if((e.target as HTMLElement).closest(".all-photos"))return;if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='ArrowRight'){e.preventDefault();step(1)}}}>
 <div className="exhibition-head"><span className="micro">EXPOSIÇÃO / ACERVO</span><span className="micro" aria-live="polite">{String(index+1).padStart(2,'0')} / {String(n).padStart(2,'0')}</span></div>
 <div className="exhibition-stage" onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{if(touch.current===null)return;const d=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;touch.current=null;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(dy)*1.3)step(d<0?1:-1)}}>
 <button className="exhibition-arrow prev" aria-label="Fotografia anterior" onClick={()=>step(-1)}>‹</button><button className="exhibition-photo" onClick={open} aria-label="Ampliar fotografia selecionada"><Photo key={current.src} photo={current} eager/><span className="exhibition-enlarge" aria-hidden="true">＋</span></button><button className="exhibition-arrow next" aria-label="Próxima fotografia" onClick={()=>step(1)}>›</button></div>
 <div className="exhibition-caption"><span>{current.caption||current.alt}</span><span className="micro">FOTO {String(index+1).padStart(2,'0')}</span></div>
 <div className="exhibition-strip" aria-label="Selecionar fotografia">{items.map((im,i)=><button key={im.src} className="exhibition-thumb" aria-label={'Selecionar foto '+(i+1)} aria-pressed={index===i} onClick={()=>setIndex(i)}><Photo photo={im}/><span>{String(i+1).padStart(2,'0')}</span></button>)}</div>
 <dialog ref={dialog} className="lightbox exhibition-lightbox" aria-label="Fotografia ampliada" onClose={()=>setExpanded(false)} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}><div className="light-head"><span>Fotografia {index+1} / {n}</span><button onClick={()=>dialog.current?.close()}>Fechar ×</button></div>{expanded&&<div className="light-stage"><button aria-label="Anterior" onClick={()=>step(-1)}>‹</button><Photo photo={current} eager/><button aria-label="Próxima" onClick={()=>step(1)}>›</button></div>}<p>{current.caption||current.alt}</p></dialog>
 <div className="all-photos"><span className="micro">FOLHA DE CONTATO / TODAS AS IMAGENS</span><Viewer items={items}/></div>
 </div>
}