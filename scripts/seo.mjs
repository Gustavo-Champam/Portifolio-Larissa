import {readFile,writeFile} from 'node:fs/promises';
const base=new URL(process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:'http://localhost:3000'));
const data=async file=>JSON.parse(await readFile(new URL('../src/content/'+file,import.meta.url),'utf8'));
const stories=await data('stories.json'), media=await data('media.json');
const slugs=[...stories.map(s=>s.slug),...Object.keys(media)];
const paths=['/','/projetos/','/sobre/','/contato/','/projetos/eventos/',...['jornalismo','audiovisual','fotografia','design','marketing'].map(x=>'/projetos/categoria/'+x+'/'),...slugs.map(x=>'/projetos/'+x+'/')];
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+new URL(p,base).href+'</loc></url>').join('')+'</urlset>\n';
await writeFile(new URL('../out/sitemap.xml',import.meta.url),sitemap);
await writeFile(new URL('../out/robots.txt',import.meta.url),'User-agent: *\nAllow: /\nSitemap: '+new URL('/sitemap.xml',base).href+'\n');

/* Next static export emits nested segment files; the client requests flat
   dotted names. Keep both representations for ordinary static hosting. */
const {readdir,copyFile}=await import('node:fs/promises');
const path=await import('node:path');
const {fileURLToPath}=await import('node:url');
const root=fileURLToPath(new URL('../out/',import.meta.url));
async function flattenSegments(dir){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  if(!entry.isDirectory())continue;
  const full=path.join(dir,entry.name);
  if(entry.name.startsWith('__next.')){
   async function walk(sub,parts){
    for(const child of await readdir(sub,{withFileTypes:true})){
     const src=path.join(sub,child.name);
     if(child.isDirectory())await walk(src,[...parts,child.name]);
     else if(child.name.endsWith('.txt'))await copyFile(src,path.join(dir,[...parts,child.name].join('.')));
    }
   }
   await walk(full,[entry.name]);
  }else if(entry.name!=='_next')await flattenSegments(full);
 }
}
await flattenSegments(root);
