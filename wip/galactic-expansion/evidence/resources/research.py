import concurrent.futures,json,subprocess
repos={
"ink":"inkle/ink","inkjs":"y-lohse/inkjs","yarn-spinner":"YarnSpinnerTool/YarnSpinner","sugarcube":"tmedwards/sugarcube-2","quest-editor":"ThePix/QuestJS",
"pioneer":"pioneerspacesim/pioneer","endless-sky":"endless-sky/endless-sky","space-engineers":"KeenSoftwareHouse/SpaceEngineers","spacekit":"typpo/spacekit",
"fastnoise-lite":"Auburn/FastNoiseLite","wave-function-collapse":"mxgmn/WaveFunctionCollapse","mapgen4":"redblobgames/mapgen4","cityengine":"Esri/pyprt",
"yuka":"Mugen87/yuka","recast-navigation":"recastnavigation/recastnavigation","recast-navigation-js":"isaac-mason/recast-navigation-js","behavior3js":"behavior3/behavior3js","sim-js":"vittoriocuculo/simjs",
"openmw":"OpenMW/openmw","openra":"OpenRA/OpenRA","cataclysm-dda":"CleverRaven/Cataclysm-DDA","colyseus":"colyseus/colyseus",
"three-mesh-bvh":"gkjohnson/three-mesh-bvh","meshoptimizer":"zeux/meshoptimizer","gltf-transform":"donmccurdy/glTF-Transform","three-r170":"mrdoob/three.js","gltf-validator":"KhronosGroup/glTF-Validator","gltf-sample-assets":"KhronosGroup/glTF-Sample-Assets",
"vrm":"vrm-c/vrm-specification","three-vrm":"pixiv/three-vrm","makehuman":"makehumancommunity/makehuman","kaykit":"KayKit-Game-Assets/KayKit-Space-Base-Bits-1.0","phaser":"phaserjs/phaser","rot-js":"ondras/rot.js","xstate":"statelyai/xstate",
"playwright":"microsoft/playwright","fast-check":"dubzzz/fast-check","ajv":"ajv-validator/ajv","dependency-cruiser":"sverweij/dependency-cruiser","axe-core":"dequelabs/axe-core","lighthouse":"GoogleChrome/lighthouse","poly-haven-api":"Poly-Haven/Public-API"
}
def gh(path):
 p=subprocess.run(["gh","api","--method","GET",path],text=True,capture_output=True,timeout=15)
 return (json.loads(p.stdout),None) if p.returncode==0 else (None,p.stderr.strip())
def job(item):
 name,repo=item
 meta,err=gh("repos/"+repo)
 if err:return name,{"repo":repo,"error":err}
 ref="r170" if name=="three-r170" else meta["default_branch"]
 commit,err=gh("repos/"+repo+"/commits/"+ref)
 out={"repo":repo,"ref":ref,"sha":commit["sha"] if commit else None,"date":commit["commit"]["committer"]["date"] if commit else None,"pushed":meta["pushed_at"],"archived":meta["archived"],"spdx":(meta["license"] or {}).get("spdx_id"),"description":meta["description"],"homepage":meta["homepage"],"commitError":err}
 if commit:
  p,_=gh("repos/"+repo+"/license?ref="+commit["sha"])
  if p and p.get("download_url"):
   out.update(licenseUrl="https://github.com/"+repo+"/blob/"+commit["sha"]+"/"+p["path"],licenseName=p.get("license",{}).get("name"),licenseSize=p.get("size"))
 return name,out
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
 d=dict(pool.map(job,repos.items()))
print(json.dumps(d,indent=2))
