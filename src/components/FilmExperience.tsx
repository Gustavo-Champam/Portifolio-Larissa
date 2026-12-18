'use client';
import {useState,useRef} from 'react';
import type {Film} from '../content/catalog';
import Photo from './Photo';
import LedScreen from './LedScreen';
export default function FilmExperience({films,led=false}:{films:Film[];led?:boolean}){
 const [index,setIndex]=useState(0),[playing,setPlaying]=useState(false);
 const player=useRef<HTMLVideoElement>(null);
 const track=useRef<HTMLInputElement>(null);
 function syncTime(video:HTMLVideoElement){
  if(!track.current)return;
  const ratio=video.currentTime/video.duration||0;
  track.current.value=String(Math.round(ratio*1000));
  track.current.parentElement?.style.setProperty('--playhead',ratio*100+'%');
  track.current.setAttribute('aria-valuetext',Math.floor(video.currentTime)+' segundos');
 }
 function seek(ratio:number){
  const video=player.current;
  if(!video)return;
  if(Number.isFinite(video.duration))video.currentTime=video.duration*ratio;
  else {
   video.onloadedmetadata=()=>{video.onloadedmetadata=null;video.currentTime=video.duration*ratio};
   if(video.networkState!==video.NETWORK_LOADING)video.load();
  }
 }
 const film=films[index];if(!film)return null;
 function select(i:number){player.current?.pause();track.current?.parentElement?.style.removeProperty("--playhead");setPlaying(false);setIndex(i)}
 const video=<video key={film.src} ref={player} controls controlsList={led?'nofullscreen':undefined} playsInline preload="none" width={film.width} height={film.height} poster={film.poster} aria-label={film.title}  onTimeUpdate={e=>syncTime(e.currentTarget)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}>{led&&<source media="(max-width: 800px)" src="/media/paineis-de-led/telao-mobile.mp4" type="video/mp4"/>}<source src={film.src} type="video/mp4"/></video>;
 return <div className={'film-experience '+(playing?'film-playing':'')+(led?' led-installation':'')}>
 {led?<LedScreen player={player}>{video}</LedScreen>:<>
 <div className="film-header"><span className="micro">SALA DE EXIBIÇÃO</span><span className="micro">{String(index+1).padStart(2,'0')} / {String(films.length).padStart(2,'0')}</span></div>
 <div className={'film-stage '+(film.height>film.width?'film-vertical':'')}>{video}</div>
 </>}
 <div className="edit-track"><i/><b/><b/><b/><b/><input ref={track} key={film.src} aria-label="Posição no vídeo" type="range" min={0} max={1000} defaultValue={0} onChange={e=>seek(+e.target.value/1000)}/></div>
 <div className="film-caption"><span className="micro">EM EXIBIÇÃO</span><h3>{film.title}</h3></div>
 {films.length>1&&<div className="film-reel" aria-label="Selecionar vídeo">{films.map((f,i)=><button key={f.src} aria-pressed={index===i} onClick={()=>select(i)}><span className="film-frame-number">{String(i+1).padStart(2,'0')}<span aria-hidden="true">▷</span></span><Photo className="film-thumbnail" photo={{src:f.poster,width:f.width,height:f.height,alt:""}}/><span>{f.title}</span></button>)}</div>}
 </div>
}
