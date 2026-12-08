'use client';
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import type {CSSProperties,PointerEvent as ReactPointerEvent} from 'react';
import type {Picture} from '../content/catalog';
import Photo from './Photo';

const query='(max-width: 700px)';
const subscribe=(cb:()=>void)=>{const m=matchMedia(query);m.addEventListener('change',cb);return()=>m.removeEventListener('change',cb)};
const snapshot=()=>matchMedia(query).matches;
const serverSnapshot=()=>false;
type Direction=1|-1;
type Turn={to:number;direction:Direction;mode:'auto'|'drag'|'settle';progress:number;commit:boolean};
type Gesture={id:number;x:number;y:number;width:number;side:Direction;direction:Direction|null;to:number;progress:number;started:boolean};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export default function BookReader({items}:{items:Picture[]}){
 const single=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
 const [cursor,setCursor]=useState(0);
 const [turn,setTurn]=useState<Turn|null>(null);
 const [zoom,setZoom]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const gesture=useRef<Gesture|null>(null);
 const ignoreClick=useRef(0);
 const count=items.length;
 const anchor=(i:number)=>single||i===0?i:i%2===0?i-1:i;
 const at=anchor(Math.min(cursor,count-1));
 const target=(dir:Direction)=>single?at+dir:dir===1?(at===0?1:at+2):(at===0?-1:at===1?0:at-2);
 const left=(i:number)=>i===0?undefined:items[i];
 const right=(i:number)=>i===0?items[0]:items[i+1];
 const leftIndex=(i:number)=>i===0?undefined:i;
 const rightIndex=(i:number)=>i===0?0:i+1<count?i+1:undefined;
 const valid=(to:number)=>to>=0&&to<count&&to!==at;
 function flip(dir:Direction){
  if(turn||gesture.current)return;
  const to=target(dir);if(!valid(to))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setCursor(to);return}
  setTurn({to,direction:dir,mode:'auto',progress:0,commit:true});
 }
 useEffect(()=>{if(!turn||turn.mode==='drag')return;const t=setTimeout(()=>{if(turn.commit)setCursor(turn.to);setTurn(null)},turn.mode==='auto'?780:360);return()=>clearTimeout(t)},[turn]);
 useEffect(()=>{if(!count)return;for(const i of [at-2,at-1,at+1,at+2,at+3]){if(items[i]){const img=new window.Image();img.src=items[i].src}}},[at,count,items]);
 function open(i:number){if(turn||Date.now()<ignoreClick.current)return;setZoom(i);dialog.current?.showModal()}
 function zoomNext(dir:number){setZoom(i=>Math.min(count-1,Math.max(0,i+dir)))}
 function down(e:ReactPointerEvent<HTMLDivElement>){
  if(turn||gesture.current||!e.isPrimary||e.button!==0)return;
  const page=(e.target as HTMLElement).closest('.book-page:not(.book-blank)');
  if(!page||(e.target as HTMLElement).closest('.book-zoom'))return;
  const rect=e.currentTarget.getBoundingClientRect();
  const side:Direction=page.classList.contains('page-left')?-1:1;
  if(!single&&!valid(target(side)))return;
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,width:rect.width,side,direction:null,to:-1,progress:0,started:false};
 }
 function move(e:ReactPointerEvent<HTMLDivElement>){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.started){
   if(Math.abs(dx)<7)return;
   if(Math.abs(dy)>Math.abs(dx)*1.2){gesture.current=null;return}
   const dir:Direction=single?(dx<0?1:-1):g.side;
   const to=target(dir);if(!valid(to)||-dx*dir<=0){gesture.current=null;return}
   g.direction=dir;g.to=to;g.started=true;e.currentTarget.setPointerCapture(e.pointerId);
  }
  if(g.direction===null)return;
  e.preventDefault();
  g.progress=clamp(-dx*g.direction/(g.width*(single?.86:.78)));
  setTurn({to:g.to,direction:g.direction,mode:'drag',progress:g.progress,commit:false});
 }
 function finish(e:ReactPointerEvent<HTMLDivElement>,cancel=false){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  gesture.current=null;
  if(!g.started||g.direction===null)return;
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  ignoreClick.current=Date.now()+500;
  const commit=!cancel&&g.progress>=.30;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){if(commit)setCursor(g.to);setTurn(null);return}
  setTurn({to:g.to,direction:g.direction,mode:'settle',progress:commit?1:0,commit});
 }
 const face=(photo:Picture|undefined,side:string)=><div className={'leaf-face '+side}>{photo?<Photo photo={photo} eager/>:<div className="leaf-paper"/>}<span className="leaf-shade"/></div>;
 if(!count)return null;
 const before=target(-1),after=target(1),end=single||at===0?at:Math.min(count-1,at+1);
 const pageLabel=at===end?'Página '+(at+1)+' de '+count:'Páginas '+(at+1)+'–'+(end+1)+' de '+count;
 const baseLeft=turn&&turn.direction===-1?leftIndex(turn.to):leftIndex(at);
 const baseRight=turn&&turn.direction===1?rightIndex(turn.to):rightIndex(at);
 const front=turn?(single?items[at]:turn.direction===1?right(at):left(at)):undefined;
 const back=turn?(single?undefined:turn.direction===1?left(turn.to):right(turn.to)):undefined;
 const angle=turn?Math.acos(1-2*turn.progress)*180/Math.PI:0;
 const leafStyle=turn&&turn.mode!=='auto'?{'--drag-angle':(-turn.direction*angle*(single?.5:1))+'deg','--drag-shadow':Math.sin(turn.progress*Math.PI),'--drag-fade':single?1-Math.pow(turn.progress,8):1} as CSSProperties:undefined;
 return <div className="reader physical-reader" tabIndex={0} aria-label="Leitor de publicação" onKeyDown={e=>{if(dialog.current?.open)return;if(e.key==='ArrowRight'){e.preventDefault();flip(1)}if(e.key==='ArrowLeft'){e.preventDefault();flip(-1)}}}>
 <div className="book-toolbar"><span className="micro">LEITURA INTERATIVA</span><span className="book-hint">{single?'Arraste para folhear':'Segure e arraste a folha para virar'}</span></div>
 <div className="book-desk">
 <div className={'physical-book '+(single?'book-single':'book-spread')+(turn?' is-turning':'')+(at===0?' is-cover':'')+(turn?.mode==='drag'?' is-dragging':'')} style={{'--page-ratio':items[0].width+'/'+items[0].height} as CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>{if(e.target===e.currentTarget)finish(e,true)}} onPointerLeave={e=>{if(gesture.current?.id===e.pointerId&&!gesture.current.started)gesture.current=null}} onDragStart={e=>e.preventDefault()}>
 {single?<BookPage index={turn?turn.to:at} side="page-right" items={items} onOpen={open}/>:<><BookPage index={baseLeft} side="page-left" items={items} onOpen={open}/><BookPage index={baseRight} side="page-right" items={items} onOpen={open}/><div className="book-spine" aria-hidden="true"/></>}
 {turn&&<div key={at+'-'+turn.to} className={'turning-leaf '+(turn.direction===1?'turn-forward':'turn-backward')+(turn.mode==='drag'?' leaf-drag':turn.mode==='settle'?' leaf-settle':'')} style={leafStyle} aria-hidden="true">{face(front,'leaf-front')}{!single&&face(back,'leaf-back')}</div>}
 {before>=0&&!turn&&<button className="book-corner corner-left" aria-label="Folhear para trás" onClick={()=>flip(-1)}>‹</button>}
 {after<count&&!turn&&<button className="book-corner corner-right" aria-label="Folhear para frente" onClick={()=>flip(1)}>›</button>}
 </div></div>
 <div className="reader-nav physical-nav"><button type="button" aria-label="Página anterior" disabled={before<0} aria-disabled={!!turn||before<0} onClick={()=>flip(-1)}>‹</button><div className="book-progress"><span aria-live="polite">{pageLabel}</span><div className="book-progress-track"><i style={{width:((end+1)/count*100)+'%'}}/></div></div><button type="button" aria-label="Próxima página" disabled={after>=count} aria-disabled={!!turn||after>=count} onClick={()=>flip(1)}>›</button></div>
 <p className="book-help">Arraste a folha como em um livro físico. Clique sem arrastar para ampliar.</p>
 <dialog ref={dialog} className="lightbox" aria-label="Leitura ampliada" onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();zoomNext(1)}if(e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();zoomNext(-1)}}} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
 <div className="light-head"><span aria-live="polite">Página {zoom+1} / {count}</span><button onClick={()=>dialog.current?.close()}>Fechar ×</button></div><div className="light-stage"><button aria-label="Anterior" disabled={zoom===0} onClick={()=>zoomNext(-1)}>‹</button><Photo photo={items[zoom]} eager/><button aria-label="Próxima" disabled={zoom===count-1} onClick={()=>zoomNext(1)}>›</button></div><p>{items[zoom].caption||items[zoom].alt}</p></dialog>
 </div>
}
function BookPage({index,side,items,onOpen}:{index:number|undefined;side:string;items:Picture[];onOpen:(index:number)=>void}){
 return index!==undefined&&items[index]?<button className={'book-page '+side} aria-label={'Ampliar página '+(index+1)} onClick={()=>onOpen(index)}><Photo photo={items[index]} eager/><span className="book-zoom" aria-hidden="true">＋</span></button>:<div className={'book-page book-blank '+side} aria-hidden="true"><span>LT</span></div>;
}
