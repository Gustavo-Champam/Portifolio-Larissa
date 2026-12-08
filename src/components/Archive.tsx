import Link from 'next/link';
import Card from './Card';
import {categories,Category,projects,filterHref} from '../content/catalog';
export default function Archive({category}:{category?:Category}){
 const shown=projects.filter(p=>!category||p.category===category);
 return <section className="wrap archive"><header className="archive-heading"><div><div className="eyebrow"><i/> Arquivo de trabalhos</div><h1>{category||'Arquivo'}<em>.</em></h1></div><p>Reportagens, imagens, publicações e campanhas. Explore os projetos e conheça a participação de Larissa em cada trabalho.</p></header>
 <nav className="filter-nav" aria-label="Filtrar projetos"><Link aria-current={!category?'page':undefined} href="/projetos/">Todos</Link>{categories.map(c=><Link key={c} aria-current={c===category?'page':undefined} href={filterHref(c)}>{c}</Link>)}</nav>
 <p className="result-count micro">{shown.length} {shown.length===1?'projeto':'projetos'} · Acervo editorial</p><div className="archive-grid">{shown.map(p=><Card p={p} key={p.slug}/>)}</div></section>
}