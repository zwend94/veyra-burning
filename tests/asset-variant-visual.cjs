// Matched diagnostic captures using Chandra's actual civic model mount.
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
      await page.goto('http://127.0.0.1:'+server.address().port);
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
      for(const variant of [false,true]){
        const info=await page.evaluate(async ({variant,width,height})=>{
          const {THREE}=await import('/js/core.js');
          const {acquireAsset}=await import('/js/asset-library.js');
          const {civicFixtures,mountCivicModels}=await import('/js/chandra-orbit-civic.js');
          const scene=new THREE.Scene();
          scene.background=new THREE.Color(0x17242c);
          const fixture=mountCivicModels(scene,civicFixtures.slice(0,1),variant?undefined:acquireAsset);
          if(!(await fixture.ready)[0])throw new Error('Chandra booth GLB unavailable');
          const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
          renderer.setSize(width,height);
          document.body.replaceChildren(renderer.domElement);
          scene.add(new THREE.HemisphereLight(0xe4f8ff,0x6d5c4b,2.2));
          const light=new THREE.DirectionalLight(0xfff1df,2);
          light.position.set(-4,8,5);scene.add(light);
          const camera=new THREE.PerspectiveCamera(34,width/height,.1,100);
          camera.position.set(-4.8,-45.8,-70);
          camera.lookAt(-9,-47.8,-76.5);
          renderer.render(scene,camera);
          const result={...renderer.info.render};
          fixture.dispose();
          renderer.dispose();
          return result;
        },{variant,width,height});
        assert.ok(info.calls>0&&info.triangles>0);
        await page.screenshot({path:path.join(shots,'chandra-civic-'+name+'-'+(variant?'variant':'base')+'.png')});
        console.log(name,variant?'variant':'base',JSON.stringify(info));
      }
      const ship=await page.evaluate(async ({width,height})=>{
        const {THREE}=await import('/js/core.js');
        const {buildShip}=await import('/js/ships.js');
        const {acquireSpacecraftDemonstration}=await import('/js/spacecraft-demonstrations.js');
        const [base,example]=[buildShip('finch'),await acquireSpacecraftDemonstration('scientific')];
        const scene=new THREE.Scene();
        scene.background=new THREE.Color(0x17242c);
        base.position.x=-7;example.group.position.x=7;
        scene.add(base,example.group,new THREE.HemisphereLight(0xdceaff,0x596075,2.5));
        const key=new THREE.DirectionalLight(0xffebd4,3);
        key.position.set(-10,15,8);scene.add(key);
        const camera=new THREE.PerspectiveCamera(36,width/height,.1,100);
        camera.position.set(8,18,17);camera.lookAt(0,0,0);
        const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
        renderer.setSize(width,height);
        document.body.replaceChildren(renderer.domElement);
        renderer.render(scene,camera);
        const result={...renderer.info.render};
        example.release();
        renderer.dispose();
        return result;
      },{width,height});
      assert.ok(ship.calls>4&&ship.triangles>0);
      await page.screenshot({path:path.join(shots,'scientific-spacecraft-'+name+'.png')});
      console.log(name,'scientific spacecraft',JSON.stringify(ship));
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally { await browser?.close();server.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
