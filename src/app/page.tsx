import Image from 'next/image';
import Link from 'next/link';
import Hero from '../components/Hero';
import TypeMarquee from '../components/TypeMarquee';
import Chapters from '../components/Chapters';
import AuthorPortrait from '../components/AuthorPortrait';
import {Areas,Mosaic,SocialDeck} from '../components/VideoInspired';
import {categories,projects,quadra,href,filterHref} from '../content/catalog';
export default function Home(){
 const editorial=projects.find(p=>p.slug==='revista-singular')!;
 const film=projects.find(p=>p.slug==='cagado-da-serra')!;
 const slides=[quadra,editorial,film].map(p=>({title:p.title,category:p.category,url:p===quadra?'/projetos/basquete/':href(p),photo:p.cover}));
 return <><Hero slides={slides} back={editorial.cover}/>
 <section className="manifest editorial-manifest" id="selecionados"><div className="wrap"><div className="manifest-meta"><span className="eyebrow light"><i/> Nota da autora</span><span className="micro">ENTRE PALAVRAS E IMAGENS</span></div><p className="reveal">{["Uma história pode começar numa conversa, numa fotografia ou no detalhe de um figurino. ", "É daí que vem a pauta."].map((line,i)=>{const words=line.split(/(\s+)/).map((word,j)=>word.trim()?<span className="ink-word" key={j}>{word}</span>:word);return i===1?<em key={i}>{words}</em>:<span key={i}>{words}</span>})}</p><div className="manifest-end"><span className="micro">Larissa Tirabassi</span><Image src="/brand/simbolo.webp" width={80} height={80} alt="" /></div></div></section>
 <div className="edition-index"><div className="wrap"><div className="micro index-label">Nesta edição</div><nav aria-label="Editorias">{categories.map(cat=><Link key={cat} href={filterHref(cat)}>{cat}</Link>)}</nav></div></div>
 <Areas/><TypeMarquee/><Mosaic/><SocialDeck/><Chapters/>
 <section className="archive-call"><div className="wrap"><span className="eyebrow"><i/> Índice de trabalhos</span><h2>O arquivo <em>completo.</em></h2><p>{projects.length} projetos, cinco editorias e diferentes maneiras de comunicar.</p><Link className="button ink" href="/projetos/">Ver todos os projetos <span aria-hidden="true">↗</span></Link></div></section>
 <section className="wrap about author-profile" id="sobre"><AuthorPortrait/><div className="bio"><div className="eyebrow"><i/> Sobre a autora</div><h2>Prazer,<br/><em>Larissa.</em></h2><p>Estudo Jornalismo na Universidade de Sorocaba. O teatro faz parte da minha história e também das minhas pautas.</p><p>Na Ativa Laser, minha atuação em marketing passa pelo roteiro, pela captação e pela edição de vídeos. Gosto desse trânsito entre a rua, a câmera e a página, seja numa cobertura de evento ou na diagramação de uma publicação.</p><Link className="text-link" href="/sobre/">Conheça minha trajetória ↗</Link></div></section></>
}