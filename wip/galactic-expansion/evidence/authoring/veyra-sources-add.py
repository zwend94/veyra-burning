import urllib.request, concurrent.futures,re,json
S={
'kotor-store':('BioWare and LucasArts KOTOR store listing','https://store.steampowered.com/app/32370/STAR_WARS__Knights_of_the_Old_Republic/','developer-publisher-listing'),
'kotor2-store':('Obsidian and Aspyr KOTOR II store listing','https://store.steampowered.com/app/208580/STAR_WARS_Knights_of_the_Old_Republic_II__The_Sith_Lords/','developer-publisher-listing'),
'tfu-store':('LucasArts The Force Unleashed store listing','https://store.steampowered.com/app/32430/STAR_WARS_The_Force_Unleashed_Ultimate_Sith_Edition/','developer-publisher-listing'),
'tfu2-store':('LucasArts The Force Unleashed II store listing','https://store.steampowered.com/app/32500/STAR_WARS_The_Force_Unleashed_II/','developer-publisher-listing'),
'knight-store':('LucasArts Jedi Knight collection store listing','https://store.steampowered.com/sub/2103/','developer-publisher-listing'),
'prh-thrawn-direct':('Penguin Random House Thrawn novel catalogue record','https://www.penguinrandomhouse.com/books/549940/thrawn-star-wars-by-timothy-zahn/','publisher'),
'prh-essential':('Penguin Random House Essential Legends collection','https://www.penguinrandomhouse.com/series/SX7/star-wars-the-essential-legends-collection/','publisher'),
'swtor-story':('Star Wars: The Old Republic The Story So Far','https://www.swtor.com/info/media/trailers/star-wars-the-old-republic-the-story-so-far-legacy-of-the-sith/','developer'),
'swtor-8':('Star Wars: The Old Republic game update 8.0 publication','https://www.swtor.com/info/news/game-update-8-0-masters-of-the-force-is-now-live/','developer'),
'lucasfilm-outlaws-pass':('Star Wars Outlaws season pass and two story packs','https://www.ubisoft.com/en-us/game/star-wars/outlaws/season-pass','publisher'),
}
def run(item):
 k,r=item
 try:
  with urllib.request.urlopen(urllib.request.Request(r[1],headers={'user-agent':'Mozilla/5.0'}),timeout=13) as res:
   data=res.read().decode(errors='replace'); title=re.findall(r'<title[^>]*>([^<]+)',data,re.I)
   open('/workspace/scratch/veyra-check-'+k+'.html','w').write(data)
   print(k,res.status,res.url,title[:1])
   if res.status==200 and not any(p in ' '.join(title).lower() for p in ['page not found','age check','welcome to steam']):
    return k,[r[0],res.url,r[2]]
 except Exception as e: print(k,e)
 return None
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
 result=dict(x for x in ex.map(run,S.items()) if x)
open('/workspace/scratch/veyra-narrative-sources.json','w').write(json.dumps(result))
