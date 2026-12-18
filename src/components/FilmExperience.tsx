'use client';
import {useState,useRef} from 'react';
import type {Film} from '../content/catalog';
import Photo from './Photo';
import LedScreen from './LedScreen';
export default function FilmExperience({films,led=false}:{films:Film[];led?:boolean}){
 const [index,setIndex]=useState(0),[playing,setPlaying]=useState(false);
 const player=useRef<HTMLVideoElement>(null);
 const film=films[index];if(!film)return null;
 function select(i:number){player.current?.pause();setPlaying(false);setIndex(i)}
 const video=<video key={film.src} ref={player} controls controlsList={led?'nofullscreen':undefined} playsInline preload="none" width={film.width} height={film.height} poster={film.poster} aria-label={film.title} src={film.src} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}/>;
 return <div className={'film-experience '+(playing?'film-playing':'')+(led?' led-installation':'')}>
 {led?<LedScreen player={player}>{video}</LedScreen>:<>
 <div className="film-header"><span className="micro">SALA DE EXIBIÇÃO</span><span className="micro">{String(index+1).padStart(2,'0')} / {String(films.length).padStart(2,'0')}</span></div>
 <div className={'film-stage '+(film.height>film.width?'film-vertical':'')}>{video}</div>
 </>}
 <div className="film-caption"><span className="micro">EM EXIBIÇÃO</span><h3>{film.title}</h3></div>
 {films.length>1&&<div className="film-reel" aria-label="Selecionar vídeo">{films.map((f,i)=><button key={f.src} aria-pressed={index===i} onClick={()=>select(i)}><span className="film-frame-number">{String(i+1).padStart(2,'0')}<span aria-hidden="true">▷</span></span><Photo className="film-thumbnail" photo={{src:f.poster,width:f.width,height:f.height,alt:""}}/><span>{f.title}</span></button>)}</div>}
 </div>
}
