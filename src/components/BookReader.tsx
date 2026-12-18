'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import type {CSSProperties,PointerEvent as ReactPointerEvent} from 'react';
import type {Picture} from '../content/catalog';
import ZoomFrame from './ZoomFrame';
import BookIndex from './BookIndex';
import Photo from './Photo';
import useFullscreen from './useFullscreen';
import PaperTurn,{type Direction,type Turn} from './PaperTurn';

type Gesture={id:number;x:number;y:number;width:number;height:number;bias:number;grip:number;direction:Direction|null;to:number;progress:number;started:boolean;lastX:number;time:number;speed:number;reduced:boolean};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export default function BookReader({items}:{items:Picture[]}){
 const {exhibit,expanded,control}=useFullscreen();
 const [cursor,setCursor]=useState(0);
 const [turn,setTurn]=useState<Turn|null>(null);
 const [zoom,setZoom]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const gesture=useRef<Gesture|null>(null);
 const ignoreClick=useRef(0);
 const count=items.length;
 const key='lt:leitura:'+items[0]?.src;
 const ready=useRef('');
 useEffect(()=>{
  const id=requestAnimationFrame(()=>{
   let page=0;
   try{page=Number(localStorage.getItem(key))}catch{/* Private browsing */}
   ready.current=key;
   setCursor(Number.isInteger(page)&&page>=0&&page<count?page:0);
  });
  return ()=>cancelAnimationFrame(id);
 },[key,count]);
 useEffect(()=>{
  if(ready.current===key)try{localStorage.setItem(key,String(cursor))}catch{/* Optional bookmark */}
 },[key,cursor]);
 useEffect(()=>{
  const panel=exhibit.current;
  if(!panel||!expanded||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let timer:number;
  const wake=()=>{
    panel.removeAttribute('data-idle');
    clearTimeout(timer);
    timer=window.setTimeout(()=>{if(!panel.querySelector('dialog[open]'))panel.dataset.idle='true'},3600);
  };
  const events=['pointermove','pointerdown','keydown','focusin','close'];
  wake();
  events.forEach(event=>panel.addEventListener(event,wake,true));
  return ()=>{clearTimeout(timer);panel.removeAttribute('data-idle');events.forEach(event=>panel.removeEventListener(event,wake,true))};
 },[expanded,exhibit]);
 const at=Math.min(cursor,count-1);
 const target=(dir:Direction)=>at+dir;
 const valid=(to:number)=>to>=0&&to<count&&to!==at;
 function flip(dir:Direction){
  if(turn||gesture.current)return;
  const to=target(dir);if(!valid(to))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setCursor(to);return}
  setTurn({to,direction:dir,mode:'auto',progress:0,bias:.8,commit:true});
 }
 const endTurn=useCallback((page:number|null)=>{if(page!==null)setCursor(page);setTurn(null)},[]);
 useEffect(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function cancel(){gesture.current=null;setTurn(null)}
  motion.addEventListener('change',cancel);
  return ()=>{motion.removeEventListener('change',cancel)};
 },[]);
 useEffect(()=>{if(!count||!exhibit.current)return;
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   observer.disconnect();
   for(const i of [at-1,at+1])if(items[i]){const img=new window.Image();img.src=items[i].src}
  },{rootMargin:'360px'});
  observer.observe(exhibit.current);
  return ()=>observer.disconnect();
 },[at,count,items,exhibit]);
 function open(i:number){if(turn)return;setZoom(i);dialog.current?.showModal()}
 function zoomNext(dir:number){setZoom(i=>Math.min(count-1,Math.max(0,i+dir)))}
 function down(e:ReactPointerEvent<HTMLDivElement>){
  if(turn||gesture.current||!e.isPrimary||e.button!==0)return;
  ignoreClick.current=0;
  const page=(e.target as HTMLElement).closest('.book-page,.book-corner');
  if(!page||(e.target as HTMLElement).closest('.book-zoom'))return;
  const rect=e.currentTarget.getBoundingClientRect();
  const grip=2*clamp((e.clientY-rect.top)/rect.height)-1;
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,width:rect.width,height:rect.height,grip,bias:grip,direction:null,to:-1,progress:0,started:false,lastX:e.clientX,time:e.timeStamp,speed:0,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
 }
 function move(e:ReactPointerEvent<HTMLDivElement>){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.started){
   if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
   if(Math.abs(dy)>Math.abs(dx)){gesture.current=null;return}
   const dir:Direction=dx<0?1:-1;
   const to=target(dir);if(!valid(to)||-dx*dir<=0){gesture.current=null;return}
   g.direction=dir;g.to=to;g.started=true;e.currentTarget.setPointerCapture(e.pointerId);
  }
  if(g.direction===null)return;
  e.preventDefault();
  g.progress=clamp(-dx*g.direction/(2*g.width));
  g.speed=-g.direction*(e.clientX-g.lastX)/Math.max(1,e.timeStamp-g.time);
  g.time=e.timeStamp;g.lastX=e.clientX;
  g.bias=Math.max(-1,Math.min(1,g.grip-dy/g.height));
  if(!g.reduced)setTurn({to:g.to,direction:g.direction,mode:'drag',progress:g.progress,bias:g.bias,commit:false});
 }
 function finish(e:ReactPointerEvent<HTMLDivElement>,cancel=false){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  gesture.current=null;
  if(!g.started||g.direction===null)return;
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  ignoreClick.current=Date.now()+500;
  const speed=e.timeStamp-g.time<95?g.speed:0;
  const commit=!cancel&&((g.progress>=.16&&speed>-.45)||(g.progress>.055&&speed>.48));
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){if(commit)setCursor(g.to);setTurn(null);return}
  setTurn({to:g.to,direction:g.direction,mode:'settle',progress:g.progress,bias:g.bias,commit});
 }
 if(!count)return null;
 const before=target(-1),after=target(1);
 const pageLabel='Página '+(at+1)+' de '+count;
 return <div ref={exhibit} data-expanded={expanded} className="reader physical-reader" tabIndex={0} aria-label="Leitor de publicação" onKeyDown={e=>{if(e.currentTarget.querySelector("dialog[open]"))return;if(e.key==='ArrowRight'){e.preventDefault();flip(1)}if(e.key==='ArrowLeft'){e.preventDefault();flip(-1)}}}>
 <div className="book-toolbar"><span className="micro">LEITURA INTERATIVA</span><BookIndex items={items} at={at} jump={setCursor} busy={!!turn}/><span className="book-hint">Arraste para folhear</span>{control}</div>
 <div className="book-desk">
 <div className={'physical-book book-single'+(turn?' is-turning':'')+(at===0?' is-cover':'')+(turn?.mode==='drag'?' is-dragging':'')} style={{'--page-ratio':items[0].width/items[0].height} as CSSProperties} onClickCapture={e=>{if(e.detail>0&&Date.now()<ignoreClick.current){e.preventDefault();e.stopPropagation()}}} onPointerDown={down} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>{if(e.target===e.currentTarget)finish(e,true)}} onPointerLeave={e=>{if(gesture.current?.id===e.pointerId&&!gesture.current.started)gesture.current=null}} onDragStart={e=>e.preventDefault()}>
 <button type="button" className="book-page page-right" aria-label={'Ampliar página '+((turn?.to??at)+1)} onClick={()=>open(at)}><Photo photo={items[turn?.to??at]} eager/><span className="book-zoom" aria-hidden="true">＋</span></button>
 {turn&&<PaperTurn key={at+'-'+turn.to} turn={turn} ratio={items[0].width/items[0].height} front={items[at]} onFinish={endTurn}/>}
 {before>=0&&!turn&&<button className="book-corner corner-left" aria-label="Folhear para trás" onClick={()=>flip(-1)}>‹</button>}
 {after<count&&!turn&&<button className="book-corner corner-right" aria-label="Folhear para frente" onClick={()=>flip(1)}>›</button>}
 </div></div>
 <div className="reader-nav physical-nav"><button type="button" aria-label="Página anterior" disabled={before<0} aria-disabled={!!turn||before<0} onClick={()=>flip(-1)}>‹</button><div className="book-progress"><span aria-live="polite">{pageLabel}</span><div className="book-progress-track"><i style={{width:((at+1)/count*100)+'%'}}/></div></div><button type="button" aria-label="Próxima página" disabled={after>=count} aria-disabled={!!turn||after>=count} onClick={()=>flip(1)}>›</button></div>
 <p className="book-help">Selecione a página para ampliar.</p>
 <dialog ref={dialog} onClose={()=>setCursor(zoom)} className="lightbox" aria-label="Leitura ampliada" onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();zoomNext(1)}if(e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();zoomNext(-1)}}} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
 <div className="light-head"><span aria-live="polite">Página {zoom+1} / {count}</span><button onClick={()=>dialog.current?.close()}>Fechar ×</button></div><div className="light-stage"><button aria-label="Anterior" disabled={zoom===0} onClick={()=>zoomNext(-1)}>‹</button><ZoomFrame key={zoom} step={zoomNext}><Photo photo={items[zoom]}/></ZoomFrame><button aria-label="Próxima" disabled={zoom===count-1} onClick={()=>zoomNext(1)}>›</button></div><p>{items[zoom].caption||items[zoom].alt}</p></dialog>
 </div>
}
