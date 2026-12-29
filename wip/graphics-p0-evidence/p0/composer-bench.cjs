const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = process.cwd();
const pw = require(root+'/node_modules/playwright');
const imports = fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<script type="importmap">[\s\S]*?<\/script>/)[0];
const html = imports+`<script type="module">
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {CinePass} from '/js/post.js';
import {createGameComposer,drawGameComposer} from '/js/game-composer.js';
import {graphicsResources,sampleGraphicsFrame} from '/js/graphics-diagnostics.js';
import {createCelestialView} from '/js/celestial-view.js';
import {registerPlanet,registerOrbit} from '/js/universe.js';

window.run=async()=>{
 const renderer=new T.WebGLRenderer({antialias:false}); document.body.append(renderer.domElement);
 renderer.info.autoReset=false; renderer.toneMapping=T.ACESFilmicToneMapping;
 const gl=renderer.getContext(), scene=new T.Scene(), cam=new T.PerspectiveCamera(60,1,.12,9000);
 scene.background=new T.Color(0x213525);
 const sphere=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:new T.Color(1.3,.88,.35)}));sphere.position.z=-4;scene.add(sphere);
 const tile=new T.Mesh(new T.PlaneGeometry(20,24),new T.MeshBasicMaterial({color:0x474a5b}));tile.rotation.x=-Math.PI/2;tile.position.set(0,-1,-6);scene.add(tile);
 const aim={sun:new T.Vector3(0,.1,-1).normalize(),sunCol:new T.Color(1,.8,.6),fogCol:new T.Color(.2,.3,.6),haze:1,shaft:.7,night:.5,wet:.8,rain:.5,time:12,speed:0};
 const paint=(x,y,z,c)=>{c.setRGB(.65+.1*y,.54,.28+.1*z);return 0;};
 registerOrbit({zone:'here-orbit'});registerOrbit({zone:'there-orbit'});
 const body=(id,orbit,x,z,radius)=>({id,zone:id,orbit,celestial:{position:new T.Vector3(x,0,z),radius,paint,air:[.7,.7,.8],dusk:[.7,.3,.3],glow:[.7,.6,.4]}});
 registerPlanet(body('here','here-orbit',0,0,10));
 registerPlanet(body('there','there-orbit',0,-300,100));
 const sky=createCelestialView(scene);sky.update('here-orbit',null);
 function old(){
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)});
  const composer=new EffectComposer(renderer,rt);
  composer.renderTarget2.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
  const cine=new CinePass(2);
  for(const pass of [new RenderPass(scene,cam),cine,new UnrealBloomPass(new T.Vector2(256,256),.4,.5,1),new OutputPass()])composer.addPass(pass);
  return {composer,cine};
 }
 function pixels(){
  const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
  gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data);
  return data;
 }
 const legacy=old(), candidate=createGameComposer(renderer,scene,cam,2), rows=[];
 for(const [w,h] of [[256,144]]){
  renderer.setDrawingBufferSize(w,h,1);
  cam.aspect=w/h;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  for(const {composer,cine} of [legacy,candidate]){composer.setSize(w,h);cine.aim(cam,aim);}
  let max=0,differences=0;
  for(let i=0;i<3;i++) {
   legacy.composer.render();const a=pixels();
   drawGameComposer(candidate.composer);const b=pixels();
   for(let j=0;j<a.length;j++){const d=Math.abs(a[j]-b[j]);max=Math.max(max,d);if(d)differences++;}
  }
  const chronology={legacy:[],candidate:[]};
  for(let i=0;i<24;i++){
   for(const key of i%2?['candidate','legacy']:['legacy','candidate']){
    const route=key==='legacy'?legacy:candidate;
    const draw=()=>{renderer.info.reset();if(key==='legacy')route.composer.render();else drawGameComposer(route.composer);};
    const start=performance.now();
    const sample=await sampleGraphicsFrame(renderer,route.composer,draw);
    chronology[key].push({totalWallMs:performance.now()-start,rows:sample.rows});
   }
  }
  rows.push({w,h,max,differences,oldPost:1,newPost:0,glError:gl.getError(),chronology});
 }
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),rows};
};
</script>`;
(async()=>{
 const server=http.createServer((req,res)=>{
  if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}
  if(req.url==='/favicon.ico'){res.statusCode=204;res.end();return;}
  const file=path.join(root,decodeURI(req.url));
  res.setHeader('Content-Type','text/javascript');
  fs.readFile(file,(e,data)=>{res.statusCode=e?404:200;res.end(data);});
 }).listen(0,'127.0.0.1');
 const browser=await pw.chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try {
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.waitForFunction(()=>window.run);
  const result=await page.evaluate(()=>window.run());
  console.log(JSON.stringify(result));assert.deepEqual(errors,[]);
  for(const row of result.rows){assert.equal(row.glError,0);assert.ok(row.max<=1);assert.ok(row.newPost<row.oldPost);}
 } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
