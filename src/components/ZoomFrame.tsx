'use client';
import {useRef,useState,type ReactNode,type PointerEvent} from 'react';

type Point={x:number;y:number};
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v:number,b:number)=>Math.min(b,Math.max(-b,v));

export default function ZoomFrame({children,step}:{children:ReactNode;step:(dir:number)=>void}){
 const pointers=useRef(new Map<number,Point>());
 const swipe=useRef<Point|null>(null);
 const [view,setView]=useState({x:0,y:0,scale:1});
 const frame=useRef<HTMLDivElement>(null);
 function zoom(factor:number,center:Point={x:0,y:0},delta:Point={x:0,y:0}){
  const el=frame.current!;
  const w=el.clientWidth,h=el.clientHeight;
  setView(old=>{
    const scale=Math.max(1,Math.min(5,old.scale*factor));
    const k=scale/old.scale;
    return {scale,x:clamp((old.x-center.x)*k+center.x+delta.x,w*(scale-1)/2),
      y:clamp((old.y-center.y)*k+center.y+delta.y,h*(scale-1)/2)};
  });
 }
 function down(e:PointerEvent<HTMLDivElement>){
  if(e.button!==0)return;
  e.currentTarget.setPointerCapture(e.pointerId);
  const p={x:e.clientX,y:e.clientY};
  pointers.current.set(e.pointerId,p);
  swipe.current=pointers.current.size===1&&view.scale===1?p:null;
 }
 function move(e:PointerEvent<HTMLDivElement>){
  const points=pointers.current,old=points.get(e.pointerId);
  if(!old)return;
  const p={x:e.clientX,y:e.clientY};
  points.set(e.pointerId,p);
  const delta={x:p.x-old.x,y:p.y-old.y};
  if(points.size===2){
   const other=Array.from(points.entries()).find(([id])=>id!==e.pointerId)![1];
   const rect=e.currentTarget.getBoundingClientRect();
   zoom(distance(p,other)/Math.max(1,distance(old,other)),
    {x:(old.x+other.x-rect.width)/2-rect.left,y:(old.y+other.y-rect.height)/2-rect.top},
    {x:delta.x/2,y:delta.y/2});
  }else if(view.scale>1)zoom(1,undefined,delta);
 }
 function release(e:PointerEvent<HTMLDivElement>){
  pointers.current.delete(e.pointerId);
  const a=swipe.current;swipe.current=null;
  if(!a||e.type!=='pointerup')return;
  const dx=e.clientX-a.x;
  if(Math.abs(dx)>Math.max(45,Math.abs(e.clientY-a.y)*1.25))step(dx<0?1:-1);
 }
 return <div className="zoom-shell">
  <div className="zoom-area" ref={frame} onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onDragStart={e=>e.preventDefault()} onDoubleClick={()=>zoom(view.scale>1?0:2)}>
   <div className="zoom-plane" style={{transform:'translate('+view.x+'px,'+view.y+'px) scale('+view.scale+')'}}>{children}</div>
  </div>
  <div className="zoom-buttons"><button aria-label="Diminuir zoom" disabled={view.scale===1} onClick={()=>zoom(1/1.5)}>−</button><button aria-label="Restaurar zoom" onClick={()=>zoom(0)}>{Math.round(view.scale*100)}%</button><button aria-label="Aumentar zoom" disabled={view.scale===5} onClick={()=>zoom(1.5)}>+</button></div>
 </div>
}
