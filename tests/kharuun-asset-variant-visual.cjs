// Matched software-WebGL fixture of Kharuun's actual native placement and quality path.
const { chromium } = require('playwright');
const fs = require('fs/promises');
const path = require('path');
const http = require('http');
const assert = require('node:assert/strict');
const root = path.join(__dirname,'..');
const shots = path.resolve(process.argv[2] || path.join(__dirname,'shots'));

(async()=>{
  await fs.mkdir(shots,{recursive:true});
  const server=http.createServer(async(req,res)=>{
    const file=new URL(req.url,'http://localhost').pathname;
    if(file==='/favicon.ico')return res.writeHead(204).end();
    if(file==='/'){
      res.setHeader('Content-Type','text/html');
      return res.end('<style>body{margin:0;background:#17242c}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/js/vendor/three/build/three.module.min.js"}}</script>');
    }
    try {
      const bytes=await fs.readFile(path.join(root,file));
      if(file.endsWith('.js'))res.setHeader('Content-Type','text/javascript');
      res.end(bytes);
    } catch {res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({
      executablePath:process.env.VB_CHROMIUM || undefined,
      args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'],
    });
    for(const [name,width,height] of [['desktop',960,540],['phone',844,390]]){
      const phone=name==='phone';
      const page=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone});
      const errors=[];page.on('pageerror',error=>errors.push(error.message));
      page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
      await page.goto('http://127.0.0.1:'+server.address().port);
      for(const model of ['kharuun-hab','cargo-tug']){
        let baseline;
        for(const styled of [false,true]){
          const info=await page.evaluate(async ({model,styled,width,height})=>{
            const {THREE}=await import('/js/core.js');
            const {acquireAsset,acquireRegional}=await import('/js/asset-library.js');
            const {KHARUUN_VARIANTS}=await import('/js/regional-asset-variants.js');
            const {placeAssets}=await import('/js/asset-places.js');
            const scene=new THREE.Scene();scene.background=new THREE.Color(0x2f343a);
            const placed=placeAssets({parent:scene,zone:'kharuun',rows:[{id:model,at:[0,0],range:100}],
              acquire:styled?acquireRegional(KHARUUN_VARIANTS):acquireAsset,provide:()=>()=>{},quality:()=>2});
            placed.update(0,{x:1,y:1,z:2});
            if(await placed.ready!==1)throw new Error('Native model unavailable '+model);
            const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
            renderer.setSize(width,height);document.body.replaceChildren(renderer.domElement);
            scene.add(new THREE.HemisphereLight(0xe4f8ff,0x6d5c4b,2.2));
            const light=new THREE.DirectionalLight(0xffebd4,2.5);light.position.set(-4,8,5);scene.add(light);
            const bounds=new THREE.Box3().setFromObject(placed.group),center=bounds.getCenter(new THREE.Vector3());
            const radius=bounds.getSize(new THREE.Vector3()).length();
            const camera=new THREE.PerspectiveCamera(34,width/height,.1,1000);
            camera.position.copy(center).add(new THREE.Vector3(.65,.38,.88).multiplyScalar(radius*1.6));camera.lookAt(center);
            renderer.render(scene,camera);
            const result={...renderer.info.render,asset:placed.group.children[0].userData.assetVariantId};
            placed.dispose();renderer.dispose();return result;
          },{model,styled,width,height});
          assert.ok(info.calls>0&&info.triangles>0);
          if(styled)assert.deepEqual(info,baseline,'Regional finish must retain same selected model and draw/triangle cost');
          else baseline=info;
          assert.equal(info.asset,model==='kharuun-hab'?'kharuun-hab-high':model);
          await page.screenshot({path:path.join(shots,model+'-'+name+'-'+(styled?'variant':'base')+'.png')});
          console.log(model,name,styled?'variant':'base',JSON.stringify(info));
        }
      }
      assert.deepEqual(errors,[]);await page.close();
    }
  } finally { await browser?.close();server.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
