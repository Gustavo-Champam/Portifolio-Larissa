'use client';
import {useRef,useState} from 'react';
import Photo from './Photo';
import BookReader from './BookReader';
import ZoomFrame from './ZoomFrame';
import type {Picture} from '../content/catalog';

export default function Viewer({items,reader=false,social=false}:{items:Picture[];reader?:boolean;social?:boolean}){
 return reader?<BookReader items={items}/>:<Gallery items={items} social={social}/>
}

function Gallery({items,social}:{items:Picture[];social:boolean}){
 const [index,setIndex]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const current=items[index];
 function next(offset:number){setIndex(i=>(i+offset+items.length)%items.length)}
 function open(i:number){setIndex(i);dialog.current?.showModal()}
 if(!current)return null;
 return <div className={social?'social-desk':'gallery'}>
  {social?<article>
   <header><strong>Assecex</strong><span className="micro">LinkedIn · Instagram</span></header>
   <p aria-live="polite">{current.alt}</p>
   <button className="social-piece" onClick={()=>open(index)} aria-label="Ampliar publicação"><Photo photo={current}/></button>
   <footer><button onClick={()=>next(-1)} aria-label="Publicação anterior">←</button><span className="micro">{index+1} / {items.length}</span><button onClick={()=>next(1)} aria-label="Próxima publicação">→</button></footer>
  </article>:null}
  <div className={social?'social-grid':'gallery-contents'}>
   {items.map((im,i)=><button className="gallery-item" key={im.src} onClick={()=>social?setIndex(i):open(i)} aria-pressed={social?index===i:undefined} aria-label={(social?'Selecionar publicação ':'Ampliar imagem ')+(i+1)+'. '+im.alt}><Photo photo={im} small/><span aria-hidden="true">{social?i+1:'＋'}</span></button>)}
  </div>
  <dialog ref={dialog} className="lightbox" aria-label="Galeria ampliada" onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();next(1)}if(e.key==='ArrowLeft'){e.preventDefault();next(-1)}}} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
   <div className="light-head"><span aria-live="polite">Imagem {index+1} / {items.length}</span><button onClick={()=>dialog.current?.close()}>Fechar ×</button></div>
   <div className="light-stage">
    {items.length>1&&<button aria-label="Anterior" onClick={()=>next(-1)}>‹</button>}
    <ZoomFrame key={current.src} step={next}><Photo photo={current}/></ZoomFrame>
    {items.length>1&&<button aria-label="Próxima" onClick={()=>next(1)}>›</button>}
   </div><p>{current.caption||current.alt}</p>
  </dialog>
 </div>
}
