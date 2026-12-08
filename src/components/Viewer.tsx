'use client';
import {useRef,useState} from 'react';
import Photo from './Photo';
import BookReader from './BookReader';
import type {Picture} from '../content/catalog';
export default function Viewer({items,reader=false}:{items:Picture[];reader?:boolean}){return reader?<BookReader items={items}/>:<Gallery items={items}/>}
function Gallery({items}:{items:Picture[]}){const reader=false;
  const [index,setIndex]=useState(0);
  const dialog=useRef<HTMLDialogElement>(null);
  const start=useRef<{x:number;y:number}|null>(null);
  const current=items[index];
  function next(offset:number){setIndex(i=>(i+offset+items.length)%items.length)}
  function open(i:number){setIndex(i);dialog.current?.showModal()}
  const caption=reader?'Página':'Imagem';
  if(!current)return null;
  return <div className={reader?'reader':'gallery'}>
  {reader?<><div className="reading-sheet"><button aria-label="Ampliar página atual" onClick={()=>open(index)}><Photo key={current.src} photo={current}/></button></div><div className="reader-nav"><button aria-label="Página anterior" onClick={()=>next(-1)} disabled={index===0}>‹</button><span aria-live="polite">Página {index+1} de {items.length}</span><button aria-label="Próxima página" onClick={()=>next(1)} disabled={index===items.length-1}>›</button></div></>:
    items.map((im,i)=><button className="gallery-item" key={im.src} onClick={()=>open(i)} aria-label={'Ampliar imagem '+(i+1)+'. '+im.alt}><Photo photo={im} small/><span aria-hidden="true">＋</span></button>)}
  <dialog ref={dialog} className="lightbox" aria-label={reader?'Leitura ampliada':'Galeria ampliada'} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();next(1)}if(e.key==='ArrowLeft'){e.preventDefault();next(-1)}}} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
    <div className="light-head"><span aria-live="polite">{caption} {index+1} / {items.length}</span><button onClick={()=>dialog.current?.close()}>Fechar ×</button></div>
    <div className="light-stage" onTouchStart={e=>{start.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{if(!start.current)return;const dx=e.changedTouches[0].clientX-start.current.x;const dy=e.changedTouches[0].clientY-start.current.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))next(dx<0?1:-1);start.current=null}}>
      {items.length>1&&<button aria-label="Anterior" onClick={()=>next(-1)}>‹</button>}<Photo photo={current}/>{items.length>1&&<button aria-label="Próxima" onClick={()=>next(1)}>›</button>}</div><p>{current.caption||current.alt}</p>
  </dialog></div>
}
