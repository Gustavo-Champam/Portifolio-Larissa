'use client';
import {useState} from 'react';
import type {Picture} from '../content/catalog';
import Photo from './Photo';

export default function Behind({pair,labels,copy,format='frame'}:{format?:'frame'|'page'|'stage';pair:Picture[];labels:string[];copy:string}){
 const [split,setSplit]=useState(format==='stage'?58:48);
 return <section className="behind">
  <div><span className="micro">Caderno de processo</span><h2>Por trás do <em>trabalho.</em></h2>
   <p>{copy}</p>
   <div className="pair-choices">{labels.map((label,i)=><button key={label} aria-pressed={split===(i?0:100)} onClick={()=>setSplit(i?0:100)}>{label}</button>)}</div>
  </div>
  <figure>
   <div className="compare" data-format={format} data-whole={split===0||split===100}>
    <Photo photo={pair[1]}/>
    <div style={{clipPath:'inset(0 '+(100-split)+'% 0 0)'}}><Photo photo={pair[0]}/></div>
    <i aria-hidden="true" style={{left:split+'%'}}>↔</i>
    <input type="range" min="0" max="100" value={split} aria-label={'Comparar '+labels.join(' e ')} aria-valuetext={split+'% '+labels[0]+', '+(100-split)+'% '+labels[1]} onChange={e=>setSplit(+e.target.value)}/>
   </div>
   <figcaption>Arraste a divisória para comparar as imagens.{format==='stage'&&' Foto em cena de Thaís Giovanna. Retrato do arquivo pessoal de Rosemeire dos Reis.'}</figcaption>
  </figure>
 </section>
}
