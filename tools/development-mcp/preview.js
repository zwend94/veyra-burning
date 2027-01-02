if(!['http:','https:'].includes(location.protocol)||!['localhost','127.0.0.1','[::1]'].includes(location.hostname))throw new Error('Development preview requires a loopback host');
const {THREE,G}=await import('../../js/core.js');
const {previewDevelopmentNpc}=await import('../../js/development-npc.js');
const {createCrowdFigures,WEAR}=await import('../../js/crowd-figure.js');

const stage=document.querySelector('#stage'), status=document.querySelector('#status');
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.toneMapping=THREE.ACESFilmicToneMapping; stage.append(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x8a8f96); scene.add(new THREE.HemisphereLight(0xdfe8ff,0x6a5a4a,1.6)); const sun=new THREE.DirectionalLight(0xfff0dc,3); sun.position.set(4,6,6); scene.add(sun);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({color:0x77706a})); floor.rotation.x=-Math.PI/2; scene.add(floor);
const people=new THREE.Group();scene.add(people);const crowd=createCrowdFigures(people,1); const cam=G.cam=new THREE.PerspectiveCamera(30,1,.1,100);cam.position.set(0,1.3,5);cam.lookAt(0,1,0);G.quality=2;
let person=null,frame=0,stopped=false;
function render(){if(stopped)return;const width=stage.clientWidth||600,height=stage.clientHeight||500; if(renderer.domElement.width!==Math.floor(width*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(height*renderer.getPixelRatio())){renderer.setSize(width,height,false);cam.aspect=width/height;cam.updateProjectionMatrix();}cam.updateMatrixWorld();G.time+=.016;crowd.begin(.016);if(person){crowd.add(person,0,0,0,.25,0,person.h,new Float32Array(11),3);if(crowd.ready && crowd.levels.near.g!==crowd.levels.mid.g){status.textContent=JSON.stringify({ready:true,name:person.name,job:person.job,species:person.sp,modules:Object.entries(WEAR).filter(([,v])=>person.kit.mask&v).map(([k])=>k),seed:person.previewSeed},null,2);}}crowd.end();stage.dataset.visibleInstances=String(Object.values(crowd.levels).reduce((sum,l)=>sum+(l.m.visible?l.m.count:0),0));renderer.render(scene,cam);frame=requestAnimationFrame(render);}render();
function dispose(){if(stopped)return;stopped=true;cancelAnimationFrame(frame);person=null;crowd.dispose();folkCleanup();floor.geometry.dispose();floor.material.dispose();renderer.dispose();renderer.domElement.remove();stage.dataset.visibleInstances='0';stage.dataset.disposed='true';document.querySelector('#show').disabled=true;}
function folkCleanup(){people.removeFromParent();people.clear();}
window.addEventListener('pagehide',dispose,{once:true});
document.querySelector('#show').addEventListener('click',()=>{try{const definition=JSON.parse(document.querySelector('#definition').value);person=previewDevelopmentNpc(definition);status.textContent='Loading crowd models…';}catch(e){person=null;status.textContent='Expected a matching civilian or military station definition. '+String(e);}});
