import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

const base='http://127.0.0.1:4182';
const dir='docs/validation/entradas';
const stories=JSON.parse(await readFile('src/content/stories.json','utf8'));
const media=JSON.parse(await readFile('src/content/media.json','utf8'));
const slugs=[...stories.map(p=>p.slug),...Object.keys(media)];
const featured=['figurinos-do-teatro-das-moncoes','revista-singular','revista-cosmos','o-que-porto-feliz-me-conta'];
const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'4182'},stdio:'ignore'});
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const report=[];
let browser;
try {
  await mkdir(dir,{recursive:true});
  for(let i=0;i<50;i++){
    try{if((await fetch(base)).ok)break}catch{}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
  for(const width of [1280,390]){
    const page=await browser.newPage({viewport:{width,height:880},reducedMotion:'no-preference'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      new MutationObserver(()=>{
        const frame=document.querySelector('.theme-art[data-playing=true] .entrance-layers');
        if(frame?.getAnimations({subtree:true}).length)window.entranceObserved=true;
      }).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['data-playing']});
    });
    for(const slug of slugs){
      const response=await page.goto(base+'/projetos/'+slug+'/',{waitUntil:'domcontentloaded'});
      assert.equal(response.status(),200);
      const art=page.locator('.theme-art');
      await art.locator('.theme-stage').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForFunction(()=>window.entranceObserved,null,{timeout:6000}).catch(()=>assert.fail('Entrada ausente em '+slug+' / '+width));
      if(featured.includes(slug)){
        const repeat=art.getByRole('button',{name:/Rever abertura/});
        await repeat.click();
        await page.waitForTimeout(220);
        await art.screenshot({path:dir+'/'+slug+'-'+width+'.jpg',quality:84});
        await page.waitForSelector('.theme-art[data-playing=false]');
        assert.equal(await art.locator('.entrance-layers').count(),0);
      }
      assert.ok(await art.locator('.theme-stage>.media-image').evaluate(img=>img.complete&&img.naturalWidth>0),slug);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,slug);
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const slug of featured){
      await page.goto(base+'/projetos/'+slug+'/');
      const art=page.locator('.theme-art');
      await art.scrollIntoViewIfNeeded();
      assert.equal(await art.locator('button').isVisible(),false);
      assert.equal(await art.getAttribute('data-playing'),'false');
    }
    await page.goto(base+'/projetos/');
    const cosmos=page.locator('.card').filter({has:page.getByRole('heading',{name:/Cosmos/})});
    await cosmos.locator('a[data-project-transition]').click();
    await page.waitForURL('**/projetos/revista-cosmos/');
    await page.locator('.theme-actions a').click();
    await page.waitForURL('**/#folhear');
    assert.deepEqual(errors,[]);
    report.push({width,entradas:slugs.length,replay:featured.length,reducedMotion:featured.length,errors});
    await page.close();
  }
  await writeFile(dir+'/report.json',JSON.stringify(report,null,2));
  console.log(report);
}finally{await browser?.close();server.kill()}
