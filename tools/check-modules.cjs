// Parse static ES module edges, without executing gameplay or third-party code.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'), map=new Map();
const visited=new Set();
for(const page of ['index.html','asset-showroom.html']){
  const html=fs.readFileSync(path.join(root,page),'utf8');
  for(const m of html.matchAll(/<script\b[^>]*type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/gi)){
    for(const [key,to] of Object.entries(JSON.parse(m[1]).imports||{})){
      const full=path.resolve(root,to);
      if(map.has(key)&&map.get(key)!==full)throw Error('inconsistent import map: '+key);
      map.set(key,full);
    }
  }
}
function resolve(spec,from){
  if(spec.startsWith('./')||spec.startsWith('../'))return path.resolve(path.dirname(from),spec);
  if(spec.startsWith('/'))return path.resolve(root,'.'+spec);
  if(map.has(spec))return map.get(spec);
  const key=[...map.keys()].filter(k=>k.endsWith('/')&&spec.startsWith(k)).sort((a,b)=>b.length-a.length)[0];
  if(key)return path.resolve(map.get(key),spec.slice(key.length));
  throw Error('unmapped static import '+spec+' in '+path.relative(root,from));
}
function visit(file){
  if(visited.has(file))return;
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())throw Error('missing/invalid module: '+path.relative(root,file));
  visited.add(file);
  const mod=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{identifier:path.relative(root,file)});
  for(const {specifier} of mod.moduleRequests)visit(resolve(specifier,file));
}
for(const file of fs.readdirSync(path.join(root,'js')).filter(f=>f.endsWith('.js')))visit(path.join(root,'js',file));
for(const page of ['index.html','asset-showroom.html']){
  const html=fs.readFileSync(path.join(root,page),'utf8');
  for(const tag of html.matchAll(/<script\b[^>]*type=["']module["'][^>]*>/gi)){
    const src=tag[0].match(/\bsrc=["']([^"']+)["']/i);
    if(src)visit(path.resolve(root,src[1]));
  }
}
console.log(JSON.stringify({passed:true,staticModules:visited.size}));
