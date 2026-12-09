import {chromium} from 'playwright';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const dir='docs/validation/immersive',base='http://127.0.0.1:4177';await mkdir(dir,{recursive:true});
const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'4177'},stdio:'ignore'});
let browser;const report=[];
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
 browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference',hasTouch:width<700,isMobile:width<700});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url())});
  const go=async path=>{assert.equal((await page.goto(base+path,{waitUntil:'networkidle'})).status(),200);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,path)};
  for(const [slug,theme] of [['figurinos-do-teatro-das-moncoes','theater'],['revista-cosmos','cosmos'],['anime-arts','anime'],['ativa-laser-day','events'],['ativa-laser','laser'],['basquete','basketball']]){
   await go('/projetos/'+slug+'/');
   const art=page.locator('.theme-'+theme);assert.equal(await art.count(),1);
   await art.scrollIntoViewIfNeeded();await page.waitForTimeout(1300);await art.locator('button').click();assert.equal(await art.getAttribute('data-playing'),'true');await page.waitForTimeout(300);await art.screenshot({path:dir+'/'+theme+'-effect-'+width+'.jpg',quality:85,animations:'allow'});await page.waitForFunction(()=>document.querySelector('.theme-art').dataset.playing==='false');
   if(['anime','events','laser','basketball'].includes(theme)){const ex=page.locator('.photo-experience');await ex.getByRole('button',{name:'Próxima fotografia',exact:true}).click();await page.waitForSelector(theme==='basketball'?'.sport-trajectory':'.themed-cut',{state:'attached'});await ex.locator('.exhibition-stage').screenshot({path:dir+'/'+theme+'-gallery-'+width+'.jpg',quality:86,animations:'allow'});await page.waitForFunction(()=>document.querySelector('.photo-experience').dataset.shot==='false');assert.match(await ex.locator('.exhibition-head').innerText(),/02/)}
  }
  const lab=page.locator('.camera-lab');await lab.scrollIntoViewIfNeeded();await lab.getByRole('button',{name:'Explorar câmera 3D',exact:false}).click();await page.waitForFunction(()=>document.querySelector('.camera-webgl').dataset.active==='true'||document.querySelector('.camera-fallback-note'),{},{timeout:20000});
  const webgl=await lab.locator('.camera-webgl').getAttribute('data-active');assert.equal(webgl,'true','WebGL should render using software adapter');await page.waitForTimeout(1200);await lab.screenshot({path:dir+'/camera-back-'+width+'.jpg',quality:90});await lab.getByRole('button',{name:'Lente',exact:true}).click();await page.waitForTimeout(800);await lab.screenshot({path:dir+'/camera-front-'+width+'.jpg',quality:90});
  if(width>700){const b=await lab.locator('.camera-webgl').boundingBox();await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5);await page.mouse.down();await page.mouse.move(b.x+b.width*.65,b.y+b.height*.55,{steps:12});await page.mouse.up();await page.waitForTimeout(500)}
  await lab.getByRole('button',{name:'Disparar',exact:false}).click();assert.match(await lab.locator('.camera-counter').innerText(),/02/);await lab.getByRole('button',{name:'Ampliar foto',exact:false}).click();assert(await lab.locator('dialog').isVisible());await page.keyboard.press('Escape');assert(!(await lab.locator('dialog').isVisible()));
  await go('/sobre/');assert.equal(await page.locator('.timeline-list li').count(),5);assert.equal(await page.locator('.skill-card').count(),6);assert.equal((await page.request.get(base+'/curriculo-larissa-tirabassi.pdf')).status(),200);
  await go('/projetos/assecex/');assert.equal(await page.locator('.case-grid>div').count(),3);
  await go('/projetos/');const card=page.locator('.card a[data-project-transition="figurinos-do-teatro-das-moncoes"]');await card.scrollIntoViewIfNeeded();await card.locator('img').evaluate(i=>i.decode());await card.click();await page.waitForURL('**/figurinos-do-teatro-das-moncoes/');await page.waitForTimeout(1900);assert.equal(await page.locator('.shared-flight').count(),0);
  await page.emulateMedia({reducedMotion:'reduce'});await go('/projetos/anime-arts/');await page.locator('.photo-experience').getByRole('button',{name:'Próxima fotografia',exact:true}).click();assert.equal(await page.locator('.themed-cut').count(),0);
  assert.deepEqual(errors,[]);report.push({width,themes:6,gallery:4,camera:'WebGL',pdf:true,case:true,transition:true,reducedMotion:true,errors});await page.close();
 }
}finally{await browser?.close();server.kill();await writeFile(dir+'/report.json',JSON.stringify(report,null,2))}
console.log(JSON.stringify(report));
