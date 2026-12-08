import Link from 'next/link';
import {Project,href} from '../content/catalog';
import Photo from './Photo';
export default function Card({p,lead=false}:{p:Project;lead?:boolean}){
 const kind=p.category==='Fotografia'?'photo':p.category==='Audiovisual'?'video':p.category==='Jornalismo'&&p.cover.height<=p.cover.width?'photo':'document';
 return <article className={'card '+(lead?'lead':'')} data-kind={kind}><Link href={href(p)}><div className="card-img"><Photo photo={p.cover}/><span className="archive-open" aria-hidden="true">↗</span></div><div className="card-byline micro">{p.category}{p.year?' / '+p.year:''}</div><h3>{p.title}</h3><p>{p.description}</p></Link></article>
}