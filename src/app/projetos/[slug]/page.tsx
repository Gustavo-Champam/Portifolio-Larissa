import Link from 'next/link';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import Viewer from '../../../components/Viewer';
import Photo from '../../../components/Photo';
import PhotoExperience from '../../../components/PhotoExperience';
import FilmExperience from '../../../components/FilmExperience';
import ProjectNext from '../../../components/ProjectNext';
import {projects,href,filterHref,siteUrl} from '../../../content/catalog';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return projects.map(({slug})=>({slug}))}
async function getProject(params:Props['params']){const {slug}=await params;return projects.find(p=>p.slug===slug)||notFound()}
export async function generateMetadata({params}:Props):Promise<Metadata>{const p=await getProject(params);return {title:p.title,description:p.description,alternates:siteUrl?{canonical:href(p)}:undefined,openGraph:{locale:'pt_BR',type:'article',title:p.title,description:p.description,images:[{url:p.cover.src,alt:p.cover.alt}]}}}
export default async function Detail({params}:Props){
 const p=await getProject(params),next=projects[(projects.indexOf(p)+1)%projects.length];
 const pages=p.pages||[],resources=[...(p.links||[]),...(p.documents||[])],journal=p.category==='Jornalismo';
 const kind=p.category==='Design'||p.category==='Marketing'||(journal&&p.cover.src!=='/editorial/rosemeire.webp'&&p.cover.height>p.cover.width)?'document':p.cover.height>p.cover.width?'portrait':'landscape';
 return <article className={'wrap detail editorial-detail detail-'+p.category.toLowerCase()}>
 <nav className="crumb micro" aria-label="Caminho"><Link href="/projetos/">← Trabalhos</Link><span>/</span><Link href={filterHref(p.category)}>{p.category}</Link></nav>
 <div className="project-edition micro"><span>ACERVO / {p.category}</span><span>{p.year||'PORTFÓLIO'} · LARISSA TIRABASSI</span></div>
 <div className={'project-feature feature-'+kind}>
 <header className="project-intro"><div className="eyebrow"><i/>{p.category}{p.year&&' / '+p.year}</div><h1>{p.title}</h1><p className="dek">{p.description}</p>
 {(p.vehicle||p.date)&&<div className="project-publication"><span className="micro">Publicação</span><span>{[p.vehicle,p.date].filter(Boolean).join(' · ')}</span></div>}
 {journal&&resources.length>0&&<a className="button ink project-read" href={resources[0].url}>{resources[0].label} <span aria-hidden="true">↗</span></a>}
 {!journal&&p.participation&&<div className="project-publication"><span className="micro">Participação</span><span>{p.participation}</span></div>}
 </header>
 <figure className="project-figure"><div className="project-art"><Photo photo={p.cover} eager/></div><figcaption>{p.cover.caption||p.cover.alt}</figcaption></figure>
 </div>
 {(p.headline||p.participation||p.credits)&&<section className="project-notes"><div className="micro notes-label">01 / FICHA DO PROJETO</div><div>{p.headline&&<div className="original-headline"><span className="micro">Manchete original</span><h2>{p.headline}</h2></div>}<dl className="project-credits">{p.participation&&<div><dt>Participação de Larissa</dt><dd>{p.participation}</dd></div>}{p.credits&&<div><dt>Créditos</dt><dd>{p.credits}</dd></div>}</dl></div></section>}
 {!!p.videos?.length&&<section className="media-section"><div className="project-section-kicker micro">ACERVO / VÍDEOS</div><h2>Em <em>movimento.</em></h2><FilmExperience films={p.videos}/></section>}
 {pages.length>0&&<section className="media-section"><div className="project-section-kicker micro">ACERVO / PUBLICAÇÃO</div><h2>Por <em>dentro.</em></h2><Viewer reader items={pages}/></section>}
 {p.images?.length>0&&<section className="media-section"><div className="project-section-kicker micro">ACERVO / IMAGENS</div><h2>{p.category==='Fotografia'?'Folha de contato.':'Galeria do projeto.'}</h2>{p.category==="Fotografia"?<PhotoExperience items={p.images}/>:<Viewer items={p.images}/>}</section>}
 {resources.length>0&&<section className="resources"><h2>Para consultar</h2><div>{resources.map(link=><a key={link.url} className="text-link" href={link.url}>{link.label}</a>)}</div></section>}
 <ProjectNext next={next}/></article>
}