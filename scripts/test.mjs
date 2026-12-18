import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
const base='http://127.0.0.1:4173';
const dir=new URL('../docs/validation/',import.meta.url);
await mkdir(dir,{recursive:true});
const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'4173'},stdio:'ignore'});
let browser;
const report={routes:[],viewports:[],interactions:[],errors:[],externalLinks:[]};
try {
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break}catch{} await new Promise(r=>setTimeout(r,250))}
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
 browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 page.on('pageerror',e=>report.errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))report.errors.push(r.status()+' '+r.url())});
 const stories=JSON.parse(await readFile('src/content/stories.json','utf8'));
 const media=JSON.parse(await readFile('src/content/media.json','utf8'));
 const paths=['/','/projetos/','/sobre/','/contato/','/projetos/eventos/',...['jornalismo','audiovisual','fotografia','design','marketing'].map(x=>'/projetos/categoria/'+x+'/'),...stories.map(x=>'/projetos/'+x.slug+'/'),...Object.keys(media).map(x=>'/projetos/'+x+'/')];
 const go=async path=>{const res=await page.goto(base+path,{waitUntil:'networkidle'});assert.equal(res.status(),200,path);await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('h1').count(),1,path+' h1');};
 const shot=async name=>{await page.locator('img').evaluateAll(async imgs=>{for(const i of imgs)i.loading='eager';await Promise.all(imgs.map(i=>i.decode().catch(()=>{})))});await page.screenshot({path:new URL(name+'.png',dir).pathname.replace(/^\/(?=[A-Z]:)/i,''),fullPage:true,animations:'disabled'});};
 for(const path of paths){await go(path); const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src));assert.deepEqual(broken,[],path);report.routes.push(path);}
 for(const width of [1920,1440,1024,768,390,360]){await page.setViewportSize({width,height:900});await go('/');const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false,'overflow '+width);report.viewports.push(width);if(width===1440||width===390){await page.screenshot({path:new URL('hero-'+width+'.png',dir).pathname.replace(/^\/(?=[A-Z]:)/i,''),animations:'disabled'});await shot('home-'+width)}}
 await page.getByRole('button',{name:'Menu'}).click();assert.equal(await page.locator('#main-nav').isVisible(),true);await shot('menu-mobile');await page.keyboard.press('Escape');assert.equal(await page.locator('#main-nav').isVisible(),false);report.interactions.push('mobile menu + Escape');
 await page.setViewportSize({width:1440,height:900});await go('/');await page.getByRole('button',{name:'Próxima capa'}).click();assert.match(await page.locator('.slide-count').innerText(),/02/);report.interactions.push('cover carousel');
 await go('/projetos/');await shot('archive');await page.locator('.filter-nav').getByRole('link',{name:'Fotografia'}).click();await page.waitForURL('**/categoria/fotografia/');assert.equal(await page.locator('.card').count(),[...stories,...Object.values(media)].filter(p=>p.category==='Fotografia').length);report.interactions.push('category filter');
 await go('/projetos/basquete/');await shot('project');await page.locator('.gallery-item').first().click();assert.equal(await page.locator('.all-photos dialog').isVisible(),true);await page.keyboard.press('ArrowRight');assert.match(await page.locator('.all-photos .light-head').innerText(),/2\s*\//);await shot('lightbox');await page.keyboard.press('Escape');assert.equal(await page.locator('.all-photos dialog').isVisible(),false);report.interactions.push('lightbox keyboard');
 await go('/projetos/revista-cosmos/');await page.getByRole('button',{name:'Próxima página'}).click();assert.match(await page.locator('.reader-nav').innerText(),/Página 2 de 8/);await shot('editorial');const pdf=await fetch(base+'/editorial/cosmos.pdf');assert.equal(pdf.status,200);report.interactions.push('reader + PDF');
 await go('/projetos/cagado-da-serra/');await shot('audiovisual');const video=page.locator('video').first();await video.evaluate(v=>{v.muted=true;return v.play()});await page.waitForFunction(()=>document.querySelector('video').currentTime>0);await video.evaluate(v=>v.pause());report.interactions.push('video playback');
 await go('/contato/');await shot('contact');assert.equal(await page.locator('a[href^="mailto:"]').count()>0,true);assert.equal(await page.locator('a[href^="https://wa.me/"]').count()>0,true);report.interactions.push('contact links');
 await page.setViewportSize({width:390,height:844});
 await go('/projetos/eventos/');
 assert.equal(await page.locator('.card').count(),Object.values(media).filter(p=>p.collection==='eventos').length);
 const expo=page.locator('.card').filter({hasText:'Vídeo para painel de LED na Expo Print'});
 const frame=await expo.locator('.card-img').boundingBox();
 assert.ok(Math.abs(frame.width/frame.height-16/9)<0.01);
 await expo.getByRole('link',{name:'Assistir ao vídeo',exact:true}).click();
 await page.waitForURL('**/paineis-de-led/#videos');
 const panel=page.locator('#videos video');
 await panel.evaluate(async player=>{
   player.muted=true;
   await player.play();
   player.pause();
 });
 const duration=await panel.evaluate(player=>player.duration);
 assert.ok(Math.abs(duration-406.18)<.2,'Conferir a edição completa do telão da Expo Print');
 assert.match(await page.locator('.project-intro .dek').innerText(),/Produzi e editei todos os vídeos/);
 report.interactions.push('Expo Print full-length video and production credit');
 report.interactions.push('event collection + landscape card on mobile');
 await go('/projetos/ativa-laser-day/');
 const series=page.locator('section.media-section').filter({has:page.getByRole('heading',{name:'Divulgação das palestras'})});
 await series.locator('.gallery-item').first().click();
 assert.equal(await series.locator('dialog').isVisible(),true);
 await page.keyboard.press('Escape');
 report.interactions.push('event artwork gallery');
 assert.match(await page.locator('meta[property="og:image"]').getAttribute('content'),/share\/ativa-laser-day.jpg/);
 await go('/projetos/assecex/');
 await page.getByRole('button',{name:'Próxima publicação'}).click();
 assert.match(await page.locator('.social-desk article p').innerText(),/Mercosul/);
 await go('/projetos/revista-cosmos/');
 await page.locator('.expand-screen').click();
 await page.locator('.index-button').click();
 await page.getByRole('button',{name:'Ir para página 5'}).click();
 await page.locator('.book-page').click();
 await page.getByRole('button',{name:'Aumentar zoom'}).click();
 assert.equal(await page.getByRole('button',{name:'Restaurar zoom'}).innerText(),'150%');
 await page.locator('dialog[open] .light-head button').click();
 await page.locator('.expand-screen').click();
 await go('/projetos/revista-cosmos/');
 assert.match(await page.locator('.book-progress').innerText(),/Página 5 de 8/);
 await page.locator('.pair-choices button').last().click();
 assert.equal(await page.locator('.compare input').inputValue(),'0');
 report.interactions.push('post carousel + fullscreen reader + index + zoom + bookmark + comparison');
 const mediaPaths=new Set(['/share/inicio.jpg','/media/paineis-de-led/telao-mobile.mp4']);
 for(const slug of [...stories.map(p=>p.slug),...Object.keys(media)]){
  mediaPaths.add('/share/'+slug+'.jpg');
  if(media[slug]?.videos?.length)mediaPaths.add('/previews/'+slug+'.mp4');
 }
 for(const p of [...stories,...Object.values(media)]){for(const i of [p.cover,...(p.images||[]),...(p.pages||[]),...(p.series||[]).flatMap(s=>s.images)]){if(i?.src)mediaPaths.add(i.src);if(i?.thumb)mediaPaths.add(i.thumb)}for(const v of p.videos||[]){mediaPaths.add(v.src);mediaPaths.add(v.poster)}for(const d of p.documents||[]){if(d.url.startsWith('/'))mediaPaths.add(d.url)}}
 for(const src of mediaPaths){assert.equal((await fetch(new URL(src,base),{method:'HEAD'})).status,200,src)}report.mediaAssets=mediaPaths.size;
 assert.deepEqual(report.errors,[]);
 console.log(JSON.stringify(report,null,2));
} catch(e){report.errors.push(String(e));console.error(e);process.exitCode=1}
finally{await writeFile(new URL('report.json',dir),JSON.stringify(report,null,2));await browser?.close();server.kill()}
