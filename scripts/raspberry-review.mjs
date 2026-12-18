import {chromium} from 'playwright';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const port=4175,base='http://127.0.0.1:'+port,dir='docs/validation/raspberry';
await mkdir(dir,{recursive:true});
const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:String(port)},stdio:'ignore'});
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
let browser;
const report=[];
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,150))}
 browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<700,isMobile:width<700,reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url())});
  await page.goto(base+'/',{waitUntil:'networkidle'});await page.waitForTimeout(1700);
  assert.equal(await page.locator('.curated-card').count(),6);assert.equal(await page.locator('.lead-story').count(),1);
  assert.equal(await page.locator('.chapter').count(),0);
  await page.screenshot({path:dir+'/hero-'+width+'.jpg',quality:86});
  for(const [name,selector] of [['lead','.lead-spread'],['selection','.curated-grid'],['index','.explore-index']]){
    const el=page.locator(selector);await el.scrollIntoViewIfNeeded();await el.locator('img').evaluateAll(async imgs=>{for(const img of imgs)img.loading='eager';await Promise.all(imgs.map(img=>img.decode()))});await page.waitForTimeout(700);await el.screenshot({path:dir+'/'+name+'-'+width+'.jpg',quality:83});
  }
  await page.locator('.curated-card').getByRole('link',{name:/Ver sequência fotográfica/}).click();
  await page.waitForURL('**/basquete/#sequencia-basquete');
  const exp=page.locator('.photo-experience');
  const next=exp.getByRole('button',{name:'Próxima fotografia',exact:true});
  await next.click();await page.waitForSelector('[data-shot=true] .shot-hoop',{state:'attached'});
  const travelled=await exp.locator('.shot-ball').evaluate(async ball=>{
    const start=ball.getCTM().e;
    const deadline=performance.now()+550;
    while(ball.isConnected&&performance.now()<deadline){
      await new Promise(resolve=>requestAnimationFrame(resolve));
      if(ball.isConnected&&Math.abs(ball.getCTM().e-start)>15)return true;
    }
    return false;
  });
  assert.ok(travelled,'A bola deve percorrer o arco da quadra');
  await page.waitForTimeout(150);
  await exp.locator('.exhibition-stage').screenshot({path:dir+'/sport-cut-'+width+'.jpg',quality:90,animations:'allow'});
  await page.waitForFunction(()=>document.querySelector('.photo-experience').dataset.shot==='false');
  assert.match(await exp.locator('.exhibition-head').innerText(),/02/);
  await exp.getByRole('button',{name:'Fotografia anterior',exact:true}).click();
  await page.waitForSelector('[data-direction=prev] .shot-hoop',{state:'attached'});
  await page.waitForFunction(()=>document.querySelector('.photo-experience').dataset.shot==='false');
  assert.match(await exp.locator('.exhibition-head').innerText(),/01/);
  await exp.getByRole('button',{name:'Ampliar fotografia selecionada',exact:true}).click();
  assert(await exp.locator('dialog').isVisible());await page.keyboard.press('ArrowRight');
  await page.waitForSelector('.enlarged-frame .shot-hoop',{state:'attached'});
  await page.waitForFunction(()=>document.querySelector('.photo-experience').dataset.shot==='false');await page.keyboard.press('Escape');
  assert.equal(await exp.locator('dialog').isVisible(),false);
  await page.emulateMedia({reducedMotion:'reduce'});await next.click();assert.equal(await exp.getAttribute('data-shot'),'false');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  for(const [category,selector] of [['jornalismo','.press-desk'],['audiovisual','.cinema-strip'],['fotografia','.photo-desk'],['design','.book-shelf'],['marketing','.phone-studio']]){
   await page.goto(base+'/projetos/categoria/'+category+'/',{waitUntil:'networkidle'});assert.equal(await page.locator('.chapter').count(),1);assert.equal(await page.locator(selector).count(),1);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  }
  assert.deepEqual(errors,[]);report.push({width,homepage:true,deepLink:true,basketball:true,reverse:true,lightbox:true,reducedMotion:true,categories:5,errors});await page.close();
 }
}finally{await browser?.close();server.kill();await writeFile(dir+'/report.json',JSON.stringify(report,null,2))}
console.log(JSON.stringify(report));
