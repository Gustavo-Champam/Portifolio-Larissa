import Image from 'next/image';
import type {CSSProperties} from 'react';
import type {Picture} from '../content/catalog';
export default function Photo({photo,small=false,eager=false,className=''}:{photo:Picture;small?:boolean;eager?:boolean;className?:string}){
 const thumb=small&&photo.thumb; const scale=thumb?Math.min(1,720/Math.max(photo.width,photo.height)):1;
 return <Image className={'media-image '+className} src={small && photo.thumb ? photo.thumb : photo.src} width={Math.round(photo.width*scale)} height={Math.round(photo.height*scale)} alt={photo.alt} style={{'--native-width':Math.round(photo.width*scale)+'px','--native-height':Math.round(photo.height*scale)+'px','--native-ratio':photo.width+'/'+photo.height} as CSSProperties} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} unoptimized/>;
}