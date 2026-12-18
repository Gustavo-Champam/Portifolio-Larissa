'use client';
import {useEffect, useId, useState} from 'react';
import type {Picture} from '../content/catalog';

export type Direction = 1 | -1;
export type Turn = {
  to: number;
  direction: Direction;
  mode: 'auto' | 'drag' | 'settle';
  progress: number;
  bias: number;
  commit: boolean;
};

type Props = {
  turn: Turn; ratio: number;
  front: Picture; onFinish: (page: number | null)=>void;
};

export default function PaperTurn({turn,ratio,front,onFinish}:Props) {
  const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const [frame,setFrame]=useState({mode:turn.mode,value:turn.progress});
  const {progress,mode,commit,direction,to,bias}=turn;
  useEffect(()=>{
    if(mode==='drag')return;
    const end=commit?1:0;
    const duration=mode==='auto'?710:180+300*Math.abs(end-progress);
    const start=performance.now();
    let request=0;
    const tick=(now:number)=>{
      const t=Math.min(1,(now-start)/duration);
      // Button turns accelerate gently. A released sheet already has momentum.
      const eased=mode==='auto'?t*t*(3-2*t):1-Math.pow(1-t,2.6);
      setFrame({mode,value:progress+(end-progress)*eased});
      if(t<1)request=requestAnimationFrame(tick);
      else onFinish(commit?to:null);
    };
    request=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(request);
  },[progress,mode,commit,to,onFinish]);

  const p=mode==='drag'||frame.mode!==mode?progress:frame.value;
  const width=800, height=width/ratio;
  const edge=direction===1?width:0;
  const bound=width-edge;
  const crease=direction===1?width*(1-p):width*p;
  const lift=Math.sin(Math.PI*p);
  // The held end of the page moves first. Both ends meet the spine on landing.
  const skew=direction*bias*width*.42*lift;
  const top=crease+skew, bottom=crease-skew;
  const slope=(bottom-top)/height;
  const norm=1+slope*slope;
  // Reflect the lifted portion across x - slope*y = top.
  const reflection=[1-2/norm,2*slope/norm,2*slope/norm,1-2*slope*slope/norm,2*top/norm,-2*slope*top/norm];
  const strip=(a:number,b:number,c:number,d:number)=>`${a},0 ${b},0 ${c},${height} ${d},${height}`;
  const flat=strip(bound,top,bottom,bound);
  const folded=strip(top,edge,edge,bottom);
  const shadeWidth=direction*(4+width*.16*lift);
  const gradient=(name:string)=>`url(#${id}-${name})`;
  const paper=(photo:Picture|undefined)=>photo&&<image href={photo.src} width={width} height={height} preserveAspectRatio="xMidYMid meet"/>;
  return <div className={'turning-leaf fold-viewport leaf-'+mode} aria-hidden="true">
    <svg className={'fold-sheet '+(direction===1?'fold-right':'fold-left')} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <defs>
        <clipPath id={id+'-flat'}><polygon points={flat}/></clipPath>
        <clipPath id={id+'-fold'}><polygon points={folded}/></clipPath>
        <linearGradient id={id+'-shadow'} gradientUnits="userSpaceOnUse" x1={top} y1="0" x2={top+shadeWidth/norm} y2={-slope*shadeWidth/norm}>
          <stop stopColor="#241823" stopOpacity=".46"/><stop offset="1" stopColor="#241823" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id={id+'-bend'} gradientUnits="userSpaceOnUse" x1={top} y1="0" x2={top+shadeWidth*1.7/norm} y2={-slope*shadeWidth*1.7/norm}>
          <stop stopColor="#584151" stopOpacity=".38"/><stop offset=".25" stopColor="#fff" stopOpacity=".45"/>
          <stop offset=".62" stopColor="#fff" stopOpacity=".12"/><stop offset="1" stopColor="#968273" stopOpacity=".11"/>
        </linearGradient>
      </defs>
      <polygon points={strip(top,top+shadeWidth,bottom+shadeWidth,bottom)} fill={gradient('shadow')} opacity={lift}/>
      <g clipPath={gradient('flat')}><rect width={width} height={height} className="fold-paper"/>{paper(front)}</g>
      <g transform={`matrix(${reflection.join(' ')})`}><g clipPath={gradient('fold')}>
        <rect width={width} height={height} className="fold-paper"/>
        <g opacity=".10">{paper(front)}</g>
        <rect width={width} height={height} fill={gradient('bend')} opacity={lift}/>
      </g></g>
      <path d={`M${top} 0 L${bottom} ${height}`} fill="none" stroke="#fff7e7" strokeWidth="1.4" opacity={lift*.8}/>
    </svg>
  </div>;
}
