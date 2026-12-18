// Regenerate the social cards with pnpm exec node scripts/cards.mjs.
import {chromium} from 'playwright';
import {existsSync,readFileSync,mkdirSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync('src/content/'+name+'.json','utf8'));
const projects=[...read('stories'),...Object.entries(read('media')).map(([slug,p])=>({...p,slug}))];
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await chromium.launch(existsSync(chrome)?{executablePath:chrome}:{});
try {
 const page=await browser.newPage({viewport:{width:1200,height:630}});
 const uri=(path,type)=>'data:'+type+';base64,'+readFileSync('public/'+path).toString('base64');
 mkdirSync('public/share',{recursive:true});
 await page.setContent(`<style>
 @font-face{font-family:Display;src:url(${uri('fonts/cormorant-garamond-normal.woff2','font/woff2')})}
 @font-face{font-family:Italic;src:url(${uri('fonts/cormorant-garamond-italic.woff2','font/woff2')})}
 *{margin:0}body{background:radial-gradient(at bottom left,#82264d,#29151f 80%);color:#fff5eb}
 article{position:absolute;inset:64px 640px 64px 64px;display:flex;flex-direction:column;justify-content:space-between}
 p{color:#ffbed4;font:600 21px monospace;text-transform:uppercase;letter-spacing:3px}
 h1{font:600 76px/.94 Display;letter-spacing:-3px;text-wrap:balance}
 footer{font:42px Italic;color:#ffbed4;border-top:1px solid #ffbed464;padding-top:18px}
 img{position:absolute;right:68px;top:54px;width:490px;height:490px;background:#251a21;object-fit:contain;border:14px solid #fff5eb;transform:rotate(3deg);box-shadow:16px 12px #a62452}
 </style><article><p></p><h1></h1><footer>Larissa Tirabassi</footer></article><img>`);
 for(const p of [...projects,{slug:'inicio',category:'Portfólio editorial',title:'Larissa Tirabassi',cover:{src:'/capa/quadra-2.webp'}}]){
   await page.evaluate(async({src,title,category,home})=>{
    const img=document.querySelector('img'),heading=document.querySelector('h1');
    img.src=src;
    heading.textContent=title;
    document.querySelector('p').textContent=category;
    document.querySelector('footer').textContent=home?'Jornalismo e comunicação':'Larissa Tirabassi';
    await img.decode();
    img.style.objectFit=img.naturalWidth>img.naturalHeight?'cover':'contain';
    let size=home?120:82;
    heading.style.fontSize=size+'px';
    await document.fonts.ready;
    while(size>44 && (heading.scrollHeight>340||heading.scrollWidth>heading.clientWidth)) heading.style.fontSize=(size-=2)+'px';
   },{src:uri(p.cover.src,'image/webp'),title:p.title,category:p.category,home:p.slug==='inicio'});
   await page.screenshot({path:'public/share/'+p.slug+'.jpg',quality:88});
 }
} finally {await browser.close()}
