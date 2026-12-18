import {chromium} from 'playwright';import {existsSync} from 'node:fs';import {mkdir,writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const dir='docs/validation/drag-reader';await mkdir(dir,{recursive:true});
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
const results=[];
try{for(const slug of ['revista-singular','revista-cosmos','o-que-porto-feliz-me-conta']){
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:3000/projetos/'+slug+'/',{waitUntil:'networkidle'});const book=page.locator('.physical-book');await book.scrollIntoViewIfNeeded();const box=await book.boundingBox();const x=box.x+box.width*.87,y=box.y+box.height*.64;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-box.width*.13,y,{steps:10});assert(await book.locator('.leaf-drag').count()===1);const a=await book.locator('.leaf-drag').evaluate(e=>e.querySelector('clipPath polygon').getAttribute('points'));await page.mouse.move(x-box.width*.22,y,{steps:8});const b=await book.locator('.leaf-drag').evaluate(e=>e.querySelector('clipPath polygon').getAttribute('points'));assert.notEqual(a,b);await page.mouse.move(x-box.width*.08,y,{steps:8});await page.mouse.up();await page.waitForSelector('.turning-leaf',{state:'detached'});assert.match(await page.locator('.book-progress').innerText(),/Página 1 de/);
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-box.width*.4,y,{steps:20});await book.screenshot({path:dir+'/'+slug+'-drag.jpg',quality:90,animations:'allow'});await page.mouse.up();await page.waitForSelector('.turning-leaf',{state:'detached'});assert.match(await page.locator('.book-progress').innerText(),/Página 2 de/);assert.equal(await page.locator('.physical-reader dialog.lightbox').isVisible(),false);
 const lx=box.x+box.width*.13;await page.mouse.move(lx,y);await page.mouse.down();await page.mouse.move(lx+box.width*.4,y,{steps:20});await page.mouse.up();await page.waitForSelector('.turning-leaf',{state:'detached'});assert.match(await page.locator('.book-progress').innerText(),/Página 1 de/);
 await book.getByRole('button',{name:'Ampliar página 1',exact:true}).click();assert(await page.locator('.physical-reader dialog.lightbox').isVisible());await page.keyboard.press('Escape');assert.deepEqual(errors,[]);results.push({slug,desktop:'follow, cancel, advance, reverse, zoom'});await page.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
 try{
  await mobile.goto('http://127.0.0.1:3000/projetos/'+slug+'/#folhear',{waitUntil:'networkidle'});
  const reader=mobile.locator('.physical-reader');
  const book=reader.locator('.physical-book');
  await book.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
  const box=await book.boundingBox();
  const touch=await mobile.context().newCDPSession(mobile);
  async function point(type,x,y){
   await touch.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x:box.x+x*box.width,y:box.y+y*box.height}]});
  }
  async function checkPage(n){
   await mobile.waitForSelector('.turning-leaf',{state:'detached'});
   assert.match(await reader.locator('.book-progress').innerText(),new RegExp('Página '+n+' de'));
   assert.equal(await reader.locator('dialog.lightbox').isVisible(),false);
  }
  async function crease(){
   const points=await book.locator('clipPath polygon').first().getAttribute('points');
   const [top,bottom]=points.split(' ').slice(1,3).map(pair=>Number(pair.split(',')[0]));
   return top-bottom;
  }
  // The crease must lean towards the finger at the bottom or the top.
  await point('touchStart',.86,.81);
  await point('touchMove',.75,.80);
  await point('touchMove',.53,.78);
  assert.ok(await crease()>0);
  await book.screenshot({path:dir+'/'+slug+'-mobile.jpg',quality:90});
  await point('touchCancel');
  await checkPage(1);
  await point('touchStart',.86,.17);
  await point('touchMove',.72,.18);
  await point('touchMove',.67,.2);
  assert.ok(await crease()<0);
  await mobile.waitForTimeout(130);
  await point('touchEnd');
  await checkPage(1);
  // Flick through less than the distance needed for a slow turn.
  await point('touchStart',.89,.60);
  await point('touchMove',.82,.60);
  await point('touchMove',.67,.60);
  await point('touchEnd');
  await checkPage(2);
  await point('touchStart',.14,.65);
  await point('touchMove',.32,.64);
  await point('touchMove',.71,.62);
  await point('touchEnd');
  await checkPage(1);
  await mobile.emulateMedia({reducedMotion:'reduce'});
  await point('touchStart',.85,.58);
  await point('touchMove',.41,.58);
  assert.equal(await book.locator('.turning-leaf').count(),0);
  await point('touchEnd');
  await checkPage(2);
  const beforeScroll=await mobile.evaluate(()=>scrollY);
  await point('touchStart',.49,.75);
  await point('touchMove',.49,.58);
  await point('touchMove',.50,.36);
  await point('touchEnd');
  await mobile.waitForFunction(previous=>Math.abs(scrollY-previous)>15,beforeScroll);
  await checkPage(2);
  results.push({slug,mobile:'corner direction, cancel, slow release, flick, reverse, reduced motion, vertical scroll'});
 }finally{await mobile.close()}
}}finally{await browser.close();await writeFile(dir+'/report.json',JSON.stringify(results,null,2))}console.log(JSON.stringify(results));