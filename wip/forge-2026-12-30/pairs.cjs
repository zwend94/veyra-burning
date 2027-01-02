// Captioned pairs: node pairs.cjs OUT.jpg WIDTH a.png=before:x b.png=after:x-high ...
const {chromium}=require('playwright'),fs=require('fs');const [out,w,...rows]=process.argv.slice(2);(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:w*2+4,height:100}});
const u=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
await p.setContent(`<style>body{margin:0;background:#111;font:600 15px sans-serif;color:#eee;display:grid;grid-template-columns:${w}px ${w}px;gap:4px}figure{margin:0;position:relative}img{width:${w}px;display:block}figcaption{position:absolute;left:8px;top:8px;background:#000a;padding:3px 8px}</style>`+rows.map(r=>{const [f,c]=r.split('=');return `<figure><img src="${u(f)}"><figcaption>${c}</figcaption></figure>`}).join(''));
await p.waitForTimeout(200);await p.screenshot({path:out,fullPage:true,type:'jpeg',quality:82});await b.close()})()
