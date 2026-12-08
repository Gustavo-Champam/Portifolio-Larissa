import Image from 'next/image';
import type {CSSProperties} from 'react';
import type {Picture} from '../content/catalog';
export default function Photo({photo,eager=false,className=''}:{photo:Picture;small?:boolean;eager?:boolean;className?:string}){
 return <Image className={'media-image '+className} src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} style={{'--native-width':photo.width+'px','--native-height':photo.height+'px','--native-ratio':photo.width+'/'+photo.height} as CSSProperties} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} unoptimized/>;
}