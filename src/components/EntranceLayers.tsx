import type {Picture} from '../content/catalog';
import type {Theme} from '../content/entrances';
import Photo from './Photo';

function PatternPaper() {
  return <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="tailor-pattern">
    <g fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M146 35 105 54Q125 99 83 124L109 165 83 266Q140 279 199 276M254 35 295 54Q275 99 317 124L291 165 317 266Q260 279 201 276M146 35Q200 106 254 35"/>
      <path strokeDasharray="4 4" d="M143 43 114 58Q130 100 94 126L118 165 93 259Q145 269 195 267M257 43 286 58Q270 100 306 126L282 165 307 259Q255 269 205 267M150 46Q200 111 250 46M200 14V286"/>
      <path d="m148 169 6-59 7 59-7 50z m91 0 7-59 6 59-6 50zM112 169Q200 183 288 169" opacity=".65"/>
    </g>
  </svg>;
}

export function Orion() {
  return <svg className="orion-map" viewBox="0 0 300 160" aria-hidden="true">
    <path d="m38 127 87-47 36-15 40-18 58-29"/>
    {[[125,80],[161,65],[201,47]].map(([x,y],i)=><g key={x} style={{animationDelay:i*100+'ms'}}>
      <circle cx={x} cy={y} r="7"/><path d={`M${x-5} ${y}h10M${x} ${y-5}v10`}/>
    </g>)}
  </svg>;
}

export default function EntranceLayers({theme,photo,inside}:{theme:Theme;photo:Picture;inside?:Picture}) {
  if(theme==='theater') return <div className="tailor-scene">
    {['left','right'].map(side=><div className={'pattern-half pattern-'+side} key={side}><PatternPaper/></div>)}
  </div>;
  if(theme==='print'&&inside)return <div className="proof-volume"><div><Photo photo={{...inside,alt:''}}/><span><Photo photo={{...photo,alt:''}} eager/></span></div></div>;
  if(theme==='print') return <div className="print-proof">
    {['cyan','magenta'].map(ink=><div className={'proof-pass proof-'+ink} key={ink}><Photo photo={{...photo,alt:''}} eager/></div>)}
  </div>;
  if(['booklet','stack','contact','notice','catalogue','diptych'].includes(theme)) return <div className={'paper-pass paper-'+theme}>
    {theme==='booklet'&&<><svg className="river" viewBox="0 0 500 300"><path d="M-15 226Q120 287 110 156T300 104T530 33" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="8 6"/></svg><b>Porto Feliz</b></>}
    <div className="sample-sheet"><Photo photo={{...(inside||photo),alt:''}} small eager/></div>
  </div>;
  if(theme==='cosmos') return <div className="orbital-light"/>;
  return <div className="theme-animation"><i/><i/><i/><i/></div>;
}
