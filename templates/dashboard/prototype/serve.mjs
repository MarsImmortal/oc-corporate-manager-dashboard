import http from 'node:http';
import fs from 'node:fs/promises';
const file=new URL('./dist/index.html',import.meta.url);
const server=http.createServer(async(req,res)=>{
  if(req.url!=='/'&&req.url!=='/index.html'){res.writeHead(404);res.end('Not found');return;}
  try{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(await fs.readFile(file));}
  catch{res.writeHead(500);res.end('Build the prototype first.');}
});
server.listen(4178,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4178'));
