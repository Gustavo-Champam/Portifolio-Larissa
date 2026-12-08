import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';const browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
const out='docs/validation/creative';await mkdir(out,{recursive:true});
const report=[];
for(const [width,height] of [[1440,900],[390,844]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<700,isMobile:width<700});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3000/',{waitUntil:'networkidle'});
 await page.waitForTimeout(1700);
 await page.screenshot({path:out+'/home-'+width+'.png',fullPage:false});
 assert.equal(await page.locator('.press-tab').count(),3);
 await page.locator('.press-tab').nth(1).click();
 assert.equal(await page.locator('.press-tab').nth(1).getAttribute('aria-expanded'),'true');
 await page.waitForTimeout(500);await page.locator('.press-desk').screenshot({path:out+'/press-'+width+'.png'});
 const print=page.locator('.loose-print').first();await print.scrollIntoViewIfNeeded();await page.waitForTimeout(1600);
 if(width>700){const b=await print.boundingBox();const before=await print.getAttribute('style');await page.mouse.move(b.x+b.width*.35,b.y+b.height*.3);await page.mouse.down();await page.mouse.move(b.x+b.width*.35+90,b.y+b.height*.3+35,{steps:8});await page.mouse.up();assert.notEqual(await print.getAttribute('style'),before);await page.getByRole('button',{name:/Reorganizar/}).click();}
 await page.locator('.photo-desk').screenshot({path:out+'/photos-'+width+'.png'});
 const clip=page.locator('.clip-toggle').first();await clip.scrollIntoViewIfNeeded();if(width>700)await page.mouse.move(0,0);await page.waitForTimeout(300);await clip.focus();await page.waitForTimeout(500);if(await page.locator(".clip-preview video").first().evaluate(v=>v.paused)){if(width>700){await clip.press("Enter")}else{await clip.tap()}}await page.waitForFunction(()=>!document.querySelector(".clip-preview video").paused,{},{timeout:7000});assert.equal(await page.locator('.clip-preview video').first().evaluate(v=>v.paused),false);if(width>700){await clip.press('Enter')}else{await clip.tap()}await page.locator('.cinema-strip').screenshot({path:out+'/cinema-'+width+'.png'});
 assert.equal(await page.locator('.shelf-volume').count(),3);await page.locator('.book-shelf').scrollIntoViewIfNeeded();await page.locator('.book-shelf').screenshot({path:out+'/shelf-'+width+'.png'});
 await page.locator('.phone-tabs button').nth(0).click();const counter=await page.locator('.phone-actions span').innerText();await page.getByRole('button',{name:'Próxima peça',exact:true}).click();assert.notEqual(await page.locator('.phone-actions span').innerText(),counter);await page.locator('.phone-studio').screenshot({path:out+'/phone-'+width+'.png'});
 await page.locator('.marquee-pause').click();assert.equal(await page.locator('.type-marquee').getAttribute('data-paused'),'true');
 await page.locator('.footer-monument').scrollIntoViewIfNeeded();await page.waitForTimeout(1300);await page.locator('.footer-monument').screenshot({path:out+'/footer-'+width+'.png'});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'horizontal overflow');
 await page.locator('.shelf-volume').first().click();await page.waitForURL('**/projetos/**');assert.equal(await page.locator('h1').count(),1);
 assert.deepEqual(errors,[]);report.push({width,press:true,photoDesk:true,videoPreview:true,shelf:true,phone:true,marquee:true,route:true,errors});await page.close();
}
await browser.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
