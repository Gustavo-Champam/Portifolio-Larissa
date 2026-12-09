'use client';
import {useEffect,useRef,useState} from 'react';
import type {Picture} from '../content/catalog';
import type {WebGLRenderer,Texture} from 'three';
import Photo from './Photo';

type Rig={view:(back:boolean)=>void;photo:(p:Picture)=>void;dispose:()=>void};
export default function CameraLab({items}:{items:Picture[]}){
 const [index,setIndex]=useState(0),[enabled,setEnabled]=useState(false),[status,setStatus]=useState<'idle'|'loading'|'ready'|'fallback'>('idle');
 const [sound,setSound]=useState(false),[flash,setFlash]=useState(0),[back,setBack]=useState(true);
 const host=useRef<HTMLDivElement>(null),rig=useRef<Rig|null>(null),latest=useRef(items[0]),modal=useRef<HTMLDialogElement>(null);
 const current=items[index];
 useEffect(()=>{latest.current=current;rig.current?.photo(current)},[current]);
 useEffect(()=>{
  if(!enabled||!host.current)return;
  let dead=false;const mount=host.current;
  let release:()=>void=()=>{};
  async function setup(){
   let renderer:WebGLRenderer|undefined;
   try{
    const [T,{RoundedBoxGeometry}]=await Promise.all([import('three'),import('three/addons/geometries/RoundedBoxGeometry.js')]);
    if(dead)return;
    renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=T.SRGBColorSpace;
    mount.replaceChildren(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
    const scene=new T.Scene();const camera=new T.PerspectiveCamera(37,1,.1,100);camera.position.set(0,1.25,8.0);camera.lookAt(0,0,0);
    scene.add(new T.HemisphereLight(0xffffff,0x6a4450,2.4));
    const key=new T.DirectionalLight(0xfff2e3,3.5);key.position.set(-4,5,6);scene.add(key);
    const rim=new T.DirectionalLight(0xdca2ba,2);rim.position.set(4,2,-5);scene.add(rim);
    const group=new T.Group();scene.add(group);
    const black=new T.MeshStandardMaterial({color:0x39363c,roughness:.58,metalness:.18});
    const grip=new T.MeshStandardMaterial({color:0x242228,roughness:.91});
    const metal=new T.MeshStandardMaterial({color:0x8e8a92,roughness:.38,metalness:.6});
    const glass=new T.MeshStandardMaterial({color:0x23414b,roughness:.18,metalness:.65});
    const red=new T.MeshStandardMaterial({color:0xa62452,roughness:.4,metalness:.25});
    const box=(w:number,h:number,d:number,x:number,y:number,z:number,mat=black)=>{const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.09,w/5,h/5,d/5)),mat);mesh.position.set(x,y,z);group.add(mesh);return mesh};
    const cylinder=(r:number,d:number,x:number,y:number,z:number,mat=black)=>{const mesh=new T.Mesh(new T.CylinderGeometry(r,r,d,48),mat);mesh.rotation.x=Math.PI/2;mesh.position.set(x,y,z);group.add(mesh);return mesh};
    box(3.55,2.15,.92,0,0,0);box(.76,2.08,1.17,1.52,-.03,.12,grip);
    box(1.05,.45,.72,-.25,1.24,.05);box(.55,.13,.40,-.25,1.52,.03,metal);
    box(.35,.17,.35,1.35,1.16,.18,metal);box(.22,.08,.21,1.35,1.29,.18,red);
    const dial=cylinder(.26,.13,-1.15,1.1,.06,metal);dial.rotation.x=0;
    const dialTop=cylinder(.225,.06,-1.15,1.19,.06,grip);dialTop.rotation.x=0;
    for(let i=0;i<20;i++){const a=i/20*Math.PI*2;box(.035,.12,.035,-1.15+Math.cos(a)*.248,1.1,.06+Math.sin(a)*.248,grip)}
    box(.23,.13,.06,-1.29,.81,.49,metal);box(.18,.08,.05,-1.29,.81,.53,glass);
    for(let i=0;i<5;i++)box(.20,.12,.05,1.45,-.6+i*.29,-.50,metal);
    cylinder(1.00,.18,-.28,-.06,.52,metal);cylinder(.94,.68,-.28,-.06,.91,grip);
    cylinder(.89,.18,-.28,-.06,1.31,metal);cylinder(.85,.30,-.28,-.06,1.51,black);
    cylinder(.80,.07,-.28,-.06,1.69,metal);cylinder(.71,.055,-.28,-.06,1.74,glass);
    cylinder(.49,.06,-.28,-.06,1.77,glass);cylinder(.28,.065,-.28,-.06,1.81,black);
    for(let i=0;i<44;i++){const a=i/44*Math.PI*2;const rib=box(.055,.07,.55,-.28+Math.cos(a)*.94,-.06+Math.sin(a)*.94,.92,black);rib.rotation.z=a;}
    box(2.45,1.67,.065,-.30,-.05,-.49,grip);box(.45,.26,.14,-.30,1.03,-.50,grip);
    const screenMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
    const screen=new T.Mesh(new T.PlaneGeometry(2.25,1.48),screenMat);screen.position.set(-.30,-.05,-.54);screen.rotation.y=Math.PI;group.add(screen);
    const screenBg=new T.MeshBasicMaterial({color:0x0e0d11});const backdrop=new T.Mesh(new T.PlaneGeometry(2.35,1.57),screenBg);backdrop.position.set(-.30,-.05,-.53);backdrop.rotation.y=Math.PI;group.add(backdrop);
    let tex:Texture|undefined;let serial=0;const loader=new T.TextureLoader();
    const updatePhoto=(p:Picture)=>{const n=++serial;loader.load(p.src,img=>{if(dead||n!==serial){img.dispose();return}tex?.dispose();tex=img;img.colorSpace=T.SRGBColorSpace;screenMat.map=img;screenMat.needsUpdate=true;const r=p.width/p.height;screen.scale.set(Math.min(1,1.48*r/2.25),Math.min(1,2.25/r/1.48),1);draw()})};
    let targetY=Math.PI,targetX=.04;group.rotation.set(targetX,targetY,0);
    let raf=0;const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    function draw(){if(dead||!renderer)return;renderer.render(scene,camera)}
    function tick(){raf=0;if(dead)return;const ease=reduce.matches?1:.19;group.rotation.x+=(targetX-group.rotation.x)*ease;group.rotation.y+=(targetY-group.rotation.y)*ease;draw();if(Math.abs(targetY-group.rotation.y)+Math.abs(targetX-group.rotation.x)>.001)raf=requestAnimationFrame(tick)}
    function request(){if(!raf)raf=requestAnimationFrame(tick)}
    function resize(){if(!renderer)return;const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.zoom=w/h>=1.25?1.18:Math.max(.94,w/h);camera.updateProjectionMatrix();draw()}
    const ro=new ResizeObserver(resize);ro.observe(mount);
    let drag:{id:number;x:number;y:number;rx:number;ry:number}|null=null;
    const down=(e:PointerEvent)=>{if(e.button!==0||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,rx:targetX,ry:targetY};mount.setPointerCapture(e.pointerId);mount.classList.add('camera-dragging')};
    const move=(e:PointerEvent)=>{if(!drag||e.pointerId!==drag.id)return;targetY=drag.ry+(e.clientX-drag.x)*.013;targetX=Math.max(-.75,Math.min(.75,drag.rx+(e.clientY-drag.y)*.007));request()};
    const up=(e:PointerEvent)=>{if(drag?.id!==e.pointerId)return;drag=null;mount.classList.remove('camera-dragging')};
    mount.addEventListener('pointerdown',down);mount.addEventListener('pointermove',move);mount.addEventListener('pointerup',up);mount.addEventListener('pointercancel',up);mount.addEventListener('lostpointercapture',up);
    const dispose=()=>{cancelAnimationFrame(raf);ro.disconnect();mount.removeEventListener('pointerdown',down);mount.removeEventListener('pointermove',move);mount.removeEventListener('pointerup',up);mount.removeEventListener('pointercancel',up);mount.removeEventListener('lostpointercapture',up);group.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});[black,grip,metal,glass,red,screenMat,screenBg].forEach(m=>m.dispose());tex?.dispose();renderer?.dispose();mount.replaceChildren()};
    release=dispose;rig.current={view:b=>{targetY=b?Math.PI:0;targetX=.04;request()},photo:updatePhoto,dispose};resize();updatePhoto(latest.current);setStatus('ready');
   }catch{renderer?.dispose();if(!dead)setStatus('fallback')}
  }
  setup();
  return()=>{dead=true;rig.current=null;release()};
 },[enabled]);
 function start(){setBack(true);setStatus('loading');setEnabled(true)}
 function turn(b:boolean){setBack(b);rig.current?.view(b)}
 function shutter(){setIndex(i=>(i+1)%items.length);setFlash(n=>n+1);turn(true);if(sound){try{const ctx=new AudioContext();const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.085),ctx.sampleRate);const d=buffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(d.length*.16))*.12;const node=ctx.createBufferSource();node.buffer=buffer;node.connect(ctx.destination);node.onended=()=>{void ctx.close()};node.start()}catch{/* Audio is optional. */}}}
 return <section className="camera-lab" aria-label="Câmera interativa"><div className="camera-lab-copy"><span className="micro">LABORATÓRIO / FOTOGRAFIA</span><h2>Por trás<br/><em>da lente.</em></h2><p>Explore os registros pelo visor, gire a câmera e pressione o obturador para descobrir a próxima fotografia.</p><div className="camera-control-row"><button onClick={()=>turn(false)} aria-pressed={!back}>Lente</button><button onClick={()=>turn(true)} aria-pressed={back}>Visor</button><button onClick={()=>setSound(v=>!v)} aria-pressed={sound}>Som {sound?'ligado':'desligado'}</button></div><div className="camera-control-row"><button className="shutter-action" onClick={shutter}>● Disparar</button><button onClick={()=>modal.current?.showModal()}>Ampliar foto ↗</button></div><span className="camera-counter micro" aria-live="polite">QUADRO {String(index+1).padStart(2,'0')} / {String(items.length).padStart(2,'0')}</span></div>
 <div className="camera-lab-stage"><div ref={host} className="camera-webgl" data-active={status==='ready'} aria-label="Modelo tridimensional de câmera, arraste para girar"/>{status!=='ready'&&<div className={'camera-fallback '+(back?'camera-back':'camera-front')}><div className="camera-fallback-screen">{back?<Photo photo={current}/>:<span className="camera-lens"/>}</div><span className="camera-fallback-brand">LT / DIGITAL</span></div>}{flash>0&&<span key={flash} className="camera-flash" aria-hidden="true"/>}{status==='idle'&&<button className="camera-enable" onClick={start}>Explorar câmera 3D ↗</button>}{status==='loading'&&<span className="camera-enable" role="status">Abrindo câmera…</span>}{status==='fallback'&&<span className="camera-fallback-note">Modo leve: visor interativo disponível.</span>}<span className="camera-stage-caption micro">{status==='ready'?'ARRASTE PARA GIRAR · WEBGL':'VISOR / ACERVO REAL'}</span></div>
 <dialog ref={modal} className="lightbox camera-dialog" onClick={e=>{if(e.target===modal.current)modal.current?.close()}} aria-label="Fotografia do visor"><div className="light-head"><span>Fotografia {index+1} / {items.length}</span><button onClick={()=>modal.current?.close()}>Fechar ×</button></div><div className="light-stage"><button onClick={()=>setIndex(i=>(i-1+items.length)%items.length)} aria-label="Foto anterior">‹</button><Photo photo={current} eager/><button onClick={()=>setIndex(i=>(i+1)%items.length)} aria-label="Foto seguinte">›</button></div><p>{current.caption||current.alt}</p></dialog></section>
}
