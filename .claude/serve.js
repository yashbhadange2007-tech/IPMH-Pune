const http=require('http'),https=require('https'),fs=require('fs'),path=require('path');
const root=process.argv[2],port=+process.argv[3];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};

// Node 14 has no global fetch; api/translate.js needs one.
if(typeof global.fetch!=='function'){
  global.fetch=(url,opts={})=>new Promise((resolve,reject)=>{
    const u=new URL(url);
    const r=https.request({hostname:u.hostname,path:u.pathname+u.search,method:opts.method||'GET',headers:opts.headers||{}},res=>{
      let b='';res.on('data',d=>b+=d);res.on('end',()=>resolve({
        ok:res.statusCode>=200&&res.statusCode<300,status:res.statusCode,
        json:()=>Promise.resolve(JSON.parse(b)),text:()=>Promise.resolve(b)
      }));
    });
    r.on('error',reject); if(opts.body)r.write(opts.body); r.end();
  });
}

// Run the real serverless function locally so the UI can be tested against it.
function api(req,res){
  let raw='';
  req.on('data',d=>raw+=d);
  req.on('end',()=>{
    delete require.cache[require.resolve(path.resolve(root,'api/translate.js'))];
    const handler=require(path.resolve(root,'api/translate.js'));
    let code=200;const headers={'Content-Type':'application/json'};
    const shim={
      setHeader:(k,v)=>{headers[k]=v;},
      status:c=>{code=c;return shim;},
      json:b=>{res.writeHead(code,headers);res.end(JSON.stringify(b));return shim;}
    };
    handler({method:req.method,body:raw},shim);
  });
}

http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]);
  if(p==='/api/translate')return api(req,res);
  if(p==='/')p='/index.html';
  const f=path.join(root,p);
  fs.readFile(f,(e,d)=>{
    if(e){res.writeHead(404);res.end('not found');return;}
    res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});
    res.end(d);
  });
}).listen(port,()=>console.log('listening on '+port));
