import concurrent.futures,subprocess,json
urls={
"kenney":"https://kenney.nl/assets/space-kit",
"poly-haven":"https://polyhaven.com/license",
"ambientcg":"https://docs.ambientcg.com/license/",
"quaternius":"https://quaternius.com/packs/modularscifimegakit.html",
"mixamo":"https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html",
"cmu-mocap":"https://mocap.cs.cmu.edu/",
"freesound":"https://freesound.org/help/faq/",
"nasa-exoplanet-archive":"https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html",
"nasa-visualization":"https://eyes.nasa.gov/apps/exo/",
"redblob-hex":"https://www.redblobgames.com/grids/hexagons/",
"wfc-paper":"https://escholarship.org/uc/item/1fb9k44q",
"tiny-glb":"https://www.khronos.org/gltf/",
"occt":"https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html",
"wcag":"https://www.w3.org/TR/WCAG22/",
"developer-ink":"https://www.inklestudios.com/ink/",
"dag":"https://www.redblobgames.com/pathfinding/a-star/introduction.html"
}
def fetch(x):
 name,url=x
 p=subprocess.run(["curl","-LsS","--max-time","12","-o","/workspace/scratch/veyra-resources/"+name+".html","-w","%{http_code} %{url_effective}",url],capture_output=True,text=True,timeout=15)
 return name,[url,p.stdout,p.stderr]
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
 print(json.dumps(dict(pool.map(fetch,urls.items())),indent=2))
