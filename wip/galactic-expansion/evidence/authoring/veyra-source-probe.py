import urllib.request, concurrent.futures,re
S={
'prh':'https://www.penguinrandomhouse.com/series/SWX/star-wars-x-wing-legends/',
'prh-rogue':'https://www.penguinrandomhouse.com/books/197569/rogue-squadron-star-wars-legends-x-wing-by-michael-a-stackpole/',
'prh-thrawn':'https://www.penguinrandomhouse.com/books/195697/heir-to-the-empire-star-wars-legends-the-thrawn-trilogy-by-timothy-zahn/',
'prh-kotor':'https://www.penguinrandomhouse.com/series/SWE/star-wars-the-essential-legends-collection/',
'prh-lotf':'https://www.penguinrandomhouse.com/series/SWF/star-wars-legacy-of-the-force-legends/',
'prh-newjedi':'https://www.penguinrandomhouse.com/series/SWN/star-wars-the-new-jedi-order-legends/',
'prh-fate':'https://www.penguinrandomhouse.com/series/SWO/star-wars-fate-of-the-jedi-legends/',
'prh-canon':'https://www.penguinrandomhouse.com/series/SWT/star-wars-thrawn/',
'prh-starwars':'https://www.penguinrandomhouse.com/star-wars-books/',
'starwars-books':'https://www.starwars.com/news/category/books-comics',
'starwars-kotor':'https://www.starwars.com/games-apps/star-wars-knights-of-the-old-republic',
'starwars-kotor2':'https://www.starwars.com/games-apps/star-wars-knights-of-the-old-republic-ii-the-sith-lords',
'swtor':'https://www.swtor.com/',
'swtor-story':'https://www.swtor.com/holonet',
'ea-jedi':'https://www.ea.com/games/starwars/jedi/jedi-survivor',
'ea-fallen':'https://www.ea.com/games/starwars/jedi-fallen-order',
'darkhorse':'https://www.darkhorse.com/Books/22-330/Star-Wars-Legacy-Volume-1-Broken-TPB',
'marvel':'https://www.marvel.com/comics/issue/57030/star_wars_legacy_2006_1',
}
def run(item):
 k,u=item
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0'}),timeout=10) as res:
   data=res.read().decode(errors='replace');title=re.findall(r'<title[^>]*>([^<]+)',data,re.I)
   open('/workspace/scratch/veyra-check-'+k+'.html','w').write(data)
   print(k,res.status,res.url,title[:1])
 except Exception as e: print(k,e)
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex: list(ex.map(run,S.items()))
