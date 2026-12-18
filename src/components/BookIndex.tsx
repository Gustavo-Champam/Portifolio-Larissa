'use client';
import {useRef,useState} from 'react';
import Photo from './Photo';
import type {Picture} from '../content/catalog';

export default function BookIndex({items,at,jump,busy}:{items:Picture[];at:number;jump:(i:number)=>void;busy:boolean}){
 const contents=useRef<HTMLDialogElement>(null);
 const [group,setGroup]=useState<number|null>(null);
 const highlights:[string,number][]=items[0].src.includes('singular')?
  [['Reportagem de capa',22],['Educação financeira',35]]:
  items[0].src.includes('cosmos')?[['Três Marias',4],['Buracos negros',5]]:
  items[0].src.includes('porto')?[['Araritaguaba',6],['Receita do cearense',10]]:[];
 const offset=(group??0)*8;
 return <>
  <button type="button" className="index-button" disabled={busy} onClick={()=>{setGroup(Math.floor(at/8));contents.current?.showModal()}}>
   <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z"/></svg>Sumário
  </button>
  <dialog ref={contents} className="page-index" aria-label="Sumário visual" onClose={()=>setGroup(null)} onClick={e=>{if(e.target===contents.current)contents.current?.close()}}>
   <header><strong>Sumário visual</strong><button onClick={()=>contents.current?.close()}>Fechar ×</button></header>
   <nav aria-label="Destaques da edição">{highlights.map(([title,page])=><button key={page} onClick={()=>{jump(page-1);contents.current?.close()}}>{title} · {page}</button>)}</nav>
   <div>{group!==null&&items.slice(offset,offset+8).map((item,j)=>{
     const i=offset+j;
     return <button key={item.src} aria-current={i===at?'page':undefined} aria-label={'Ir para página '+(i+1)} onClick={()=>{jump(i);contents.current?.close()}}><Photo photo={{...item,alt:''}} small/><span>{i===0?'Capa':i+1}</span></button>
   })}</div>
   {group!==null&&items.length>8&&<footer><button disabled={!group} onClick={()=>setGroup(group-1)}>← Anteriores</button><span>{group+1} / {Math.ceil(items.length/8)}</span><button disabled={offset+8>=items.length} onClick={()=>setGroup(group+1)}>Próximas →</button></footer>}
  </dialog>
 </>
}
