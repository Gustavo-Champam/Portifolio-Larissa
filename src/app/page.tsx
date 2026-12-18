import Preview from '../components/Preview';
import Link from 'next/link';
import Hero from '../components/Hero';
import AuthorPortrait from '../components/AuthorPortrait';
import Photo from '../components/Photo';
import {projects,quadra,href,cursorFor,projectAction,categories,filterHref} from '../content/catalog';
export default function Home(){
 const story=projects.find(p=>p.slug==='figurinos-do-teatro-das-moncoes')!;
 const editorial=projects.find(p=>p.slug==='revista-singular')!;
 const film=projects.find(p=>p.slug==='cagado-da-serra')!;
 const slides=[quadra,editorial,film].map(p=>{const action=projectAction(p===quadra?{...quadra,slug:'basquete'}:p);return {slug:p.slug,title:p.title,category:p.category,url:action.url,action:action.label,photo:p.cover}});
 const selection=['basquete','revista-cosmos','paineis-de-led','ativa-laser-day','assecex','black-fiber'].map(slug=>projects.find(p=>p.slug===slug)!);
 return <><Hero slides={slides}/>
 <section className="wrap lead-story" id="selecionados"><div className="lead-index micro"><span>01 / REPORTAGEM DE ABERTURA</span><span>AGÊNCIA FOCAS · 2026</span></div><div className="lead-spread"><figure className="lead-photo"><Link data-project-transition={story.slug} href={href(story)} data-cursor="Ler"><Photo photo={story.cover} eager/></Link><figcaption>{story.cover.caption}</figcaption></figure><div className="lead-copy reveal"><span className="eyebrow"><i/> Jornalismo / Cultura</span><h2>Por trás dos <em>figurinos.</em></h2><p>{story.description}</p><Link href={href(story)} data-project-transition={story.slug} className="button ink">Ler a reportagem <span aria-hidden="true">↗</span></Link></div></div></section>
 <section className="curated-section"><div className="wrap"><div className="curated-heading reveal"><div><span className="micro">02 / PROJETOS SELECIONADOS</span><h2>Meu trabalho,<br/><em>em movimento.</em></h2></div><p>Da reportagem ao vídeo, do enquadramento à página impressa. Escolhi alguns projetos que mostram diferentes formas de contar histórias.</p></div><div className="curated-grid">{selection.map((p,i)=>{const action=projectAction(p);return <article key={p.slug} className="curated-card">
   <Link href={href(p)} data-project-transition={p.slug} data-cursor={cursorFor(p)}>
     <div className="curated-art"><Photo photo={p.cover} small/>{!!p.videos?.length&&<Preview slug={p.slug}/>}<span className="curated-number">{String(i+1).padStart(2,'0')}</span></div>
     <div className="curated-copy"><span className="micro">{p.category}</span><h3>{p.title}</h3>
       {action.url===href(p)&&<span className="curated-action">{action.label} ↗</span>}
     </div>
   </Link>
   {action.url!==href(p)&&<Link href={action.url} className="curated-action">{action.label} ↗</Link>}
 </article>})}</div><Link className="button ink" href="/projetos/">Ver arquivo completo ↗</Link></div></section>
 <section className="wrap explore-index"><span className="micro">03 / EXPLORE O ACERVO</span><h2>Seis formas de <em>comunicar.</em></h2><nav aria-label="Editorias">{categories.map((cat,i)=><Link href={filterHref(cat)} key={cat}><span className="micro">0{i+1}</span><strong>{cat}</strong><span aria-hidden="true">↗</span></Link>)}<Link href="/projetos/eventos/"><span className="micro">06</span><strong>Eventos corporativos</strong><span aria-hidden="true">↗</span></Link></nav></section>
 <section className="wrap about author-profile" id="sobre"><AuthorPortrait/><div className="bio"><div className="eyebrow"><i/> Sobre a autora</div><h2>Prazer,<br/><em>Larissa.</em></h2><p>Estudo Jornalismo na Universidade de Sorocaba. O teatro faz parte da minha história e também das minhas pautas.</p><p>Na Ativa Laser, minha atuação em marketing passa pelo roteiro, pela captação e pela edição de vídeos. Gosto desse trânsito entre a rua, a câmera e a página, seja numa cobertura de evento ou na diagramação de uma publicação.</p><Link className="text-link" href="/sobre/">Conheça minha trajetória ↗</Link></div></section></>
}
