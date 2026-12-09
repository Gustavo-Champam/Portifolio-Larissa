import http from 'node:http';
import {createGzip} from 'node:zlib';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../out/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.webp':'image/webp','.woff2':'font/woff2','.ico':'image/x-icon','.mp4':'video/mp4','.pdf':'application/pdf'};
const port=Number(process.env.PORT||3000);
const server=http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method||'')){res.writeHead(405).end();return}
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+pathname);
  if(path.relative(root,file).startsWith('..')||path.isAbsolute(path.relative(root,file))){res.writeHead(403).end();return}
  const target=(await stat(file)).isDirectory()?path.join(file,'index.html'):file;
  const {size}=await stat(target);
  const headers={'Content-Type':types[path.extname(target)]||'application/octet-stream','Accept-Ranges':'bytes'};
  let first=0,last=size-1,status=200;
  if(req.headers.range){
    const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(!match||(!match[1]&&!match[2])){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return}
    first=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
    last=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1;
    if(first>last||first>=size){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return}
    headers['Content-Range']='bytes '+first+'-'+last+'/'+size;status=206;
  }
  const textAsset=/^(text\/|application\/(?:json|xml))/.test(headers['Content-Type']);
  const gzip=status===200 && textAsset && size>1024 && /\bgzip\b/.test(req.headers['accept-encoding']||'');
  if(textAsset)headers.Vary='Accept-Encoding';
  if(gzip)headers['Content-Encoding']='gzip';
  else headers['Content-Length']=last-first+1;
  res.writeHead(status,headers);
  if(req.method==='HEAD'||!size){res.end();return}
  const stream=createReadStream(target,{start:first,end:last});
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  if(gzip)stream.pipe(createGzip()).pipe(res);
  else stream.pipe(res);
 }catch{
  if(!res.headersSent){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});const stream=createReadStream(path.join(root,'404.html'));stream.on('error',()=>res.end('Página não encontrada'));stream.pipe(res)}
 }
});
server.listen(port,'127.0.0.1',()=>console.log('Portfólio em http://localhost:'+port));
