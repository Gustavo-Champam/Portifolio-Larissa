import Link from 'next/link';
import Card from './Card';
import Chapters from './Chapters';
import CameraLab from './CameraLab';
import {categories,Category,projects,filterHref} from '../content/catalog';
export default function Archive({category,events=false}:{category?:Category;events?:boolean}){
 const shown=events?projects.filter(p=>p.collection==='eventos'):projects.filter(p=>!category||p.category===category);
 return <section className="wrap archive"><header className="archive-heading"><div><div className="eyebrow"><i/> Arquivo de trabalhos</div><h1>{events?'Caderno de eventos':category||'Arquivo'}<em>.</em></h1></div><p>{events?'Da plateia ao painel de LED, fotografias, vídeos e peças de divulgação registram o que acontece antes e durante cada encontro.':'Reportagens, imagens, publicações e campanhas. Explore meus projetos e conheça minha participação em cada trabalho.'}</p></header>
 <nav className="filter-nav" aria-label="Filtrar projetos"><Link aria-current={!category&&!events?'page':undefined} href="/projetos/">Todos</Link>{categories.map(c=><Link key={c} aria-current={c===category?'page':undefined} href={filterHref(c)}>{c}</Link>)}<Link href="/projetos/eventos/" aria-current={events?'page':undefined}>Eventos</Link></nav>
 {category&&<div className="editoria-experience"><Chapters category={category}/></div>}{category==="Fotografia"&&<CameraLab items={shown.flatMap(p=>p.images).slice(0,12)}/>}<p className="result-count micro">{shown.length} {shown.length===1?'projeto':'projetos'} · Acervo editorial</p><div className="archive-grid">{shown.map(p=><Card p={p} key={p.slug}/>)}</div></section>
}