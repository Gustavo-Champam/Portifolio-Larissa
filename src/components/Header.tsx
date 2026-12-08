'use client';
import {useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
export default function Header(){
  const path=usePathname();
  const [open,setOpen]=useState(false);
  const toggle=useRef<HTMLButtonElement>(null);
  const items=[['Início','/'],['Trabalhos','/projetos/'],['Sobre','/sobre/'],['Contato','/contato/']];
  return <header className="masthead" onKeyDown={e=>{if(e.key==='Escape'&&open){setOpen(false);toggle.current?.focus()}}}>
    <div className="wrap mast-inner"><Link className="brand" href="/" onClick={()=>setOpen(false)}><Image src="/brand/simbolo.webp" width={52} height={52} alt=""/><span>Larissa Tirabassi<span className="brand-small">Portfólio editorial</span></span></Link>
    <button ref={toggle} className="menubtn" aria-expanded={open} aria-controls="main-nav" onClick={()=>setOpen(!open)}>{open?'Fechar':'Menu'} <span aria-hidden="true">{open?'×':'☰'}</span></button>
    <nav id="main-nav" aria-label="Navegação principal" data-open={open}>{items.map(([label,url])=><Link key={url} className={url==='/contato/'?'nav-contact':''} aria-current={(url==='/'&&path==='/')||(url==='/projetos/'&&path.startsWith('/projetos'))?'page':undefined} href={url} onClick={()=>setOpen(false)}>{label}</Link>)}</nav></div></header>;
}
