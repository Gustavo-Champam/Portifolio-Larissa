import {chromium} from 'playwright';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='docs/validation/quality-review';await mkdir(dir,{recursive:true});
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
const results=[];
try{
for(const width of [1920,1630,1440,1024,768,390,360]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://127.0.0.1:3000/'))errors.push(r.status()+' '+r.url())});
 for(const route of ['/','/projetos/','/sobre/','/projetos/revista-singular/','/projetos/esporotricose-em-sorocaba/','/projetos/basquete/','/projetos/videos-para-instagram/']){
  await page.goto('http://127.0.0.1:3000'+route,{waitUntil:'networkidle'});
  await page.locator('img').evaluateAll(async imgs=>{for(const i of imgs)i.loading='eager';await Promise.all(imgs.map(i=>i.decode().catch(()=>{})))});
  const stat=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),thumbs:[...document.images].filter(i=>i.currentSrc.includes('-sm.webp')).length,distorted:[...document.querySelectorAll('.archive-grid .media-image,.chapter-work .media-image,.gallery-item .media-image,.detail-cover .media-image,.mosaic-tile .media-image')].filter(i=>getComputedStyle(i).objectFit!=='contain').map(i=>i.src),portrait:[...document.querySelectorAll('.portrait-photo img')].map(i=>[i.naturalWidth,i.clientWidth]),grid:[...document.querySelectorAll('.archive-grid .card-img')].slice(0,4).map(i=>[Math.round(i.clientWidth),Math.round(i.clientHeight)]),upsized:[...document.querySelectorAll('.archive-grid .media-image,.chapter-work .media-image,.gallery-item .media-image,.detail-cover .media-image,.mosaic-tile .media-image')].filter(i=>{const r=i.getBoundingClientRect(),f=Math.min(r.width/i.naturalWidth,r.height/i.naturalHeight);return f>1.03}).map(i=>({src:i.getAttribute('src'),natural:i.naturalWidth,display:i.clientWidth}))}));
  if(stat.overflow||stat.broken.length||stat.thumbs||stat.distorted.length||stat.upsized.length)console.log('CHECK',width,route,JSON.stringify(stat));
  results.push({width,route,...stat});
  if([1440,390].includes(width)){const name=route==='/'?'home':route.split('/').filter(Boolean).join('-');await page.screenshot({path:dir+'/'+name+'-'+width+'.jpg',quality:86});if(route==='/'){for(const [n,s] of [['press','.chapter-press'],['books','.chapter-books'],['mosaic','.video-mosaic'],['portrait','.author-profile']]){const el=page.locator(s);await el.scrollIntoViewIfNeeded();await el.screenshot({path:dir+'/'+n+'-'+width+'.jpg',quality:84})}}}
 }
 if(errors.length)console.log('ERRORS',width,JSON.stringify(errors));await page.close();
}
}finally{await browser.close();await writeFile(dir+'/report.json',JSON.stringify(results,null,2))}
const bad=results.filter(r=>r.overflow||r.broken.length||r.thumbs||r.distorted.length||r.upsized.length);
console.log(JSON.stringify({checks:results.length,issues:bad.length,portrait:results.filter(r=>r.portrait.length).slice(0,2).map(r=>r.portrait),grid:results.find(r=>r.width===1440&&r.route==='/projetos/')?.grid}));if(bad.length)process.exitCode=1;
