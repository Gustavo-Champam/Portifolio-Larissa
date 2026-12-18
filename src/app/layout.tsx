import type {Metadata} from 'next';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Motion from '../components/Motion';

import CreativeDetails from '../components/CreativeDetails';
import SharedMotion from '../components/SharedMotion';
import {profile,siteUrl} from '../content/catalog';
import './style.css';
import './edition.css';
import './video.css';
import './quality.css';
import './book.css';
import './motion.css';
import './creative.css';
import './palette.css';
import './raspberry.css';
import './immersive.css';
import './cover.css';
import './entrances.css';
import './atelier.css';
const description='Portfólio editorial de Larissa Tirabassi, estudante de Jornalismo na Universidade de Sorocaba. Reportagens, fotografias, audiovisual, design e marketing.';
export const metadata:Metadata={metadataBase:new URL(siteUrl||'http://localhost:3000'),title:{default:'Larissa Tirabassi · Portfólio editorial',template:'%s | Larissa Tirabassi'},description,icons:{icon:'/favicon.ico'},openGraph:{locale:'pt_BR',type:'website',title:'Larissa Tirabassi · Portfólio editorial',description,images:[{url:'/share/inicio.jpg',width:1200,height:630,alt:'Portfólio de Larissa Tirabassi'}]}};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="pt-BR"><body id="topo"><a href="#conteudo" className="skip">Pular para o conteúdo</a><div className="reading-progress" aria-hidden="true"/><Header/><main id="conteudo">{children}</main><Footer/><Motion/><CreativeDetails/><SharedMotion/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Person',name:profile.name,sameAs:[profile.linkedin],url:siteUrl,knowsAbout:['Jornalismo','Fotografia','Design editorial','Produção audiovisual','Marketing']})}}/></body></html>
}
