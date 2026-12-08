import {profile} from '../content/catalog';
import Image from 'next/image';
export default function Footer(){ return <footer id="contato"><div className="wrap">
  <div className="eyebrow light"><i/> Contato</div><div className="end-grid"><h2>Vamos contar uma<br/><em>história juntos?</em></h2><div className="end-links"><a href={'mailto:'+profile.email}>{profile.email}</a><a href={profile.linkedin}>LinkedIn</a><a href={profile.whatsapp}>WhatsApp · (15) 99118-8110</a></div></div>
  <div className="end-line"><span>Larissa Tirabassi</span><Image src="/brand/assinatura.webp" width={52} height={52} alt="Assinatura LT"/><a href="#topo">Voltar ao topo ↑</a></div></div></footer> }
