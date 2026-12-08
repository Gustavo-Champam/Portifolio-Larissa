'use client';
import {useEffect,useState} from 'react';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
export default function Opening(){const path=usePathname();const [visible,setVisible]=useState(false);
useEffect(()=>{if(path!=='/'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;try{if(sessionStorage.getItem('lt-seal-intro'))return;sessionStorage.setItem('lt-seal-intro','1')}catch{return}
const start=requestAnimationFrame(()=>setVisible(true));const end=setTimeout(()=>setVisible(false),950);return()=>{cancelAnimationFrame(start);clearTimeout(end)}},[path]);
return visible?<div className="opening-seal" aria-hidden="true"><Image src="/brand/simbolo.webp" width={100} height={100} alt=""/><span>Larissa Tirabassi</span></div>:null;}