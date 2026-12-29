from pathlib import Path
from datetime import datetime, timezone
import json,re,unicodedata

scratch=Path('/workspace/scratch')
repo=Path('/workspace/veyra-burning')
out=repo/'docs/data/galactic-campaign-catalogue.json'
named=(scratch/'veyra-narrative-named.txt').read_text().splitlines()
children=(scratch/'veyra-narrative-constituents.txt').read_text().splitlines()
families={
 'meridian-squadron':['Meridian Squadron','Civilian flying, cooperative crews, skills and oversight',['Zenith simulator','orbital flight and existing crew dispatch','companion reactions'],['playwright']],
 'second-republic':['Second Republic','Local autonomy, interport governance and civic reconstruction',['Chandra civic interactions','public authority and reputation','commerce and travel'],['inkjs','playwright']],
 'ascendancy-chronicles':['Ascendancy Chronicles','Interpreters, regional institutions and consented cross-cultural contact',['local dialogue','persistent reputation','planetary travel'],['inkjs','playwright']],
 'hush-academy':['Hush Academy','Mentorship without a moral alignment, voluntary practice and transfer of skill',['Orrery Collegium','companion relationship state','local quest and dialogue conditions'],['inkjs','playwright']],
 'ancient-hush':['Ancient Hush','History inferred from material culture, institutions and disputed practice',['deep-level traversal','original ruins and relics','journal and local quest conditions'],['inkjs','ambientcg']],
 'the-abyss':['The Abyss','Remote voyages, conflicting time records and personal histories',['skip transitions and orbital discovery','local quest flags','protected testimony patterns'],['spacekit','inkjs']],
 'generational-legacy':['Generational Legacy','Relationships, retirement, succession and obligation beyond inheritance',['shared reputation and ownership','dialogue and quest flags','existing location lifecycle'],['inkjs','playwright']],
 'lost-institutions':['Lost Institutions','Displacement, ordinary workers and the aftermath of state transition',['Veyra lower districts and archive interiors','quest and job templates','persistent access and reputation'],['inkjs','ambientcg']],
 'extragalactic-contact':['Extragalactic Contact','Communication, ecological uncertainty, reciprocity and scientific responsibility',['Elyndra fieldwork patterns','orbital survey and discovery','bounded conversation and narrative state'],['spacekit','inkjs']],
 'frontier-chronicles':['Frontier Chronicles','Commerce, reclamation, tenant rights and independent transit',['freight and salvage jobs','merchant registry','public planetary transport'],['kenney','poly-haven','playwright']]
}
eras={
 'pre-charter':'Before the signed Veyra civic eras. Pre-FR/early FR histories require source reconciliation.',
 'quiet-schools':'Veyran Quiet Schools and early Listener history. Dates and offworld connections require review.',
 'allocation':'Veyra Allocation period. Other regions use local chronologies until a cross-reference is approved.',
 'counting':'Sovereign Act and Counting period on Veyra. No future chronology changes the established Act.',
 'post-burning':'The years after the Burning, including the base era where approved. Earlier local histories may diverge.',
 'passage-years':'Provisional next period of reciprocal travel agreements after the existing five-world campaigns.',
 'succession':'Provisional later generations. Returning cast requires lifetime and availability review.'
}
sources={
 'lucasfilm-continuity':('Lucasfilm on Legends and the story-group transition','https://www.starwars.com/news/the-legendary-star-wars-expanded-universe-turns-a-new-page','official'),
 'lucasfilm-films':('Lucasfilm film directory and official titles','https://www.starwars.com/films','official'),
 'lucasfilm-games':('Lucasfilm game directory','https://www.starwars.com/games-apps','official-index'),
 'lucasfilm-books':('Lucasfilm books and comics news','https://www.starwars.com/news/category/books-+-comics','official-index'),
 'prh-x-wing':('Penguin Random House X-Wing – Legends, series and linked individual publisher titles','https://www.penguinrandomhouse.com/series/SWX/star-wars-x-wing---legends/','publisher'),
 'prh-legacy-force':('Penguin Random House Legacy of the Force – Legends, series and linked individual publisher titles','https://www.penguinrandomhouse.com/series/SWF/star-wars-legacy-of-the-force---legends/','publisher'),
 'disney-books':('Disney Publishing Star Wars catalogue','https://books.disney.com/brand/star-wars/','publisher-index'),
 'youtini-legends':('Youtini Legends timeline and individual bibliographic entries','https://youtini.com/timeline/legends','secondary'),
 'swtor':('Star Wars: The Old Republic, publisher story and update index','https://www.swtor.com/','developer'),
 'ea-fallen':('Electronic Arts Fallen Order product description','https://www.ea.com/games/starwars/jedi-fallen-order','publisher'),
 'ea-survivor':('Electronic Arts Survivor product description','https://www.ea.com/games/starwars/jedi/jedi-survivor','publisher'),
 'ubisoft-outlaws':('Ubisoft Outlaws product description','https://www.ubisoft.com/en-us/game/star-wars/outlaws','publisher'),
}
if (scratch/'veyra-narrative-sources.json').exists():
 sources.update({k:tuple(v) for k,v in json.loads((scratch/'veyra-narrative-sources.json').read_text()).items()})

def slug(s):
 s=unicodedata.normalize('NFKD',s.lower()).replace('’','').replace("'",'')
 return re.sub(r'[^a-z0-9]+','-',s).strip('-')

def separate(s):
 return [item.strip() for item in s.split(';')]

def refs_for(title,kind,source_parent=None):
 title=source_parent or title
 if title.startswith('Episode ') or title in {'Rogue One','Solo'}: return ['lucasfilm-films','lucasfilm-continuity']
 if title=='Star Wars Jedi: Fallen Order': return ['ea-fallen','lucasfilm-continuity']
 if title=='Star Wars Jedi: Survivor': return ['ea-survivor','lucasfilm-continuity']
 if title=='Star Wars Outlaws': return ['ubisoft-outlaws','lucasfilm-continuity']
 if title=='Star Wars: The Old Republic': return ['swtor','youtini-legends']
 if title in squadron: return ['prh-x-wing','youtini-legends']
 if title=='Legacy of the Force': return ['prh-legacy-force','youtini-legends']
 if title in modern: return ['lucasfilm-books','disney-books','lucasfilm-continuity']
 if title in games: return ['lucasfilm-games','youtini-legends']
 return ['youtini-legends','lucasfilm-continuity']

modern={'Thrawn','Thrawn: Alliances','Thrawn: Treason','Thrawn Ascendancy: Chaos Rising','Thrawn Ascendancy: Greater Good','Thrawn Ascendancy: Lesser Evil','Star Wars Jedi: Fallen Order','Star Wars Jedi: Survivor','Star Wars Outlaws','Rogue One','Solo'}
games={'Knights of the Old Republic','Knights of the Old Republic II','The Force Unleashed','The Force Unleashed II','Jedi Knight series','Star Wars: The Old Republic','Star Wars Jedi: Fallen Order','Star Wars Jedi: Survivor','Star Wars Outlaws'}
squadron={'Rogue Squadron','Wedge’s Gamble','The Krytos Trap','The Bacta War','Wraith Squadron','Iron Fist','Solo Command','Isard’s Revenge','Starfighters of Adumar','Mercy Kill'}
series={s[1:-1] for s in children if s.startswith('[')}

def continuity(title):
 if title.startswith(('Episode I –','Episode II –','Episode III –','Episode IV –','Episode V –','Episode VI –')): return 'films-shared'
 if title in modern or title.startswith('Episode '): return 'modern-canon'
 return 'legends'

def ref_id(title,parent=None):
 return 'ref-'+('-'.join([slug(parent),slug(title)]) if parent else slug(title))

references=[]
campaigns=[]
packs=[]
characters={}
by_title={}
def record_reference(title, type_, parent, technique, campaign_id):
 ref={'id':ref_id(title,parent),'title':title,'scope':type_,'continuity':continuity(parent or title),
   'sources':refs_for(title,type_,parent),'technique':technique,'campaignId':campaign_id}
 if parent: ref['parentId']=ref_id(parent)
 references.append(ref)
 return ref['id']

def cast(person,era):
 name,role=[x.strip() for x in person.split(',',1)]
 id=slug(name)
 assert id not in characters
 characters[id]={'id':id,'name':name,'role':role,'chronologyEra':era,'status':'provisional'}
 return id

def branches(id, alternatives):
 options=[]
 for opt in separate(alternatives):
  label,consequence=[x.strip() for x in opt.split('~',1)]
  options.append({'id':slug(label),'label':label,'consequence':consequence})
 return {'id':id+'-outcome','defaultForOtherCampaigns':'unplayed','options':options}

def requirements(gameplay):
 return ['Complete the campaign from a new eligible save and with unrelated packs disabled.',
   'Verify both outcomes and unplayed defaults on reload; keep ordinary base entry and rollback recovery.',
   'Verify the native input, accessibility, resource and lifecycle budgets for '+gameplay+'.',
   'Approve original cast, local authority, disclosure and geography before public activation.']

for line in named:
 family,title,original,era,setting,first,second,orgs,technique,premise,missions,companion,choices=line.split('|')
 id=slug(original)
 pack=family+'-'+id
 film=title.startswith('Episode ') or title in {'Rogue One','Solo'}
 type_='named-film' if film else 'named-work'
 ref=record_reference(title,type_,None,technique,id)
 c={
  'id':id,'title':original,'expansionId':pack,'assignment':'standalone-campaign','status':'planned-dormant','referenceId':ref,
  'era':era,'setting':setting,'principalCharacters':[cast(first,era)],'supportingCharacters':[cast(second,era)],
  'institutions':separate(orgs),'premise':premise,'gameplayIdentity':technique,'missionStructure':separate(missions),
  'companionInteraction':companion,'decision':branches(id,choices),
  'requiredExpansionDependencies':[],'optionalExpansionDependencies':[],
  'existingContentReuse':families[family][2],'externalResourceCandidates':families[family][3],
  'complexity':'high' if title in series or family=='extragalactic-contact' else 'medium',
  'independentReleaseRequirements':requirements(technique)}
 campaigns.append(c)
 record={'id':pack,'title':original,'familyId':family,'state':'planned','coreCampaignId':id,'campaignIds':[id],
         'requiredExpansionDependencies':[],'optionalExpansionDependencies':[],'defaultActivation':False}
 packs.append(record)
 by_title[title]=(c,record)

parent=None
for line in children:
 if not line.strip(): continue
 if line.startswith('['): parent=line[1:-1]; continue
 title,original,technique,premise,missions,choices=line.split('|')
 pc,pack=by_title[parent]
 id=slug(original)
 ref=record_reference(title,'constituent',parent,technique,id)
 child={
   **pc,'id':id,'title':original,'referenceId':ref,'assignment':'independently-testable-act',
   'premise':premise,'gameplayIdentity':technique,'missionStructure':separate(missions),
   'decision':branches(id,choices),'complexity':'medium',
   'independentReleaseRequirements':requirements(technique),
   'optionalPriorCampaignState':{'campaignId':pc['id'],'unplayedDefault':'local brief; no prior witness authority'}}
 campaigns.append(child)
 pack['campaignIds'].append(id)

counts=lambda k:len([r for r in references if r['scope']==k])
catalogue={
 'formatVersion':1,'status':'authoring-only-planned',
 'sourceVerification':{
  'method':'Public publisher, developer and index pages. Technique assessments use public descriptions and bibliographies, with no acquisition of full works. Sources apply at individual or parent bibliography level.',
  'limits':'Legacy youth books and older comics may have secondary-only title verification. Commentary about original implementation is an authoring proposal and does not establish source canon.'},
 'families':[{'id':id,'name':d[0],'scope':d[1]} for id,d in families.items()],
 'eras':[{'id':id,'status':'provisional','placement':d} for id,d in eras.items()],
 'sources':[{'id':id,'title':d[0],'url':d[1],'type':d[2]} for id,d in sources.items()],
 'references':references,'packs':packs,'campaigns':campaigns,'characters':list(characters.values())
}
out.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+'\n')

human=repo/'docs/GALACTIC_REFERENCE_MATRIX.md'
h=[
'# Galactic literary reference matrix',
'',
'This is the authoring index for the original expansion packs, campaigns, acts and proposed cast. Use the [machine-readable catalogue](data/galactic-campaign-catalogue.json) for stable IDs, branches, places, mission sequences, requirements and per-entry source IDs. These proposals use public descriptions to extract techniques. The packs remain planned and dormant.',
'',
f"The matrix includes {counts('named-work')} named non-film works, {counts('named-film')} films and {counts('constituent')} separately evaluated constituent works.",
'',
'## Source practice and continuity',
'',
'- Lucasfilm kept the origin films in the core story and established Legends as a separate publishing line. This catalogue labels Episodes I–VI as shared film foundations, Episodes VII–IX and the two anthology films as modern canon, and pre-transition Expanded Universe works as Legends. The continuity labels describe the references. Original proposals use the Veyra timeline.',
'- Use the publisher and developer destinations in the data for official packaging, descriptions and franchise status. Supplement out-of-print territory with the Youtini bibliographic index. Technique statements are authoring judgments based on those records. Several older youth and comics entries still need stronger edition-specific official citations.',
'- Reuse the game systems named in each pack and adapt visual or mechanical routines to the local setting. Technical resources are candidates whose approval and licensing live in the external resource register.',
'- A pack may ship its core campaign alone, or with any of its individually verified acts. All entries need their own playable acceptance evidence, original-IP review, Format-2 progress migration and rollback evidence, ordinary entry, and budget checks. Unplayed optional predecessors use the independent local brief and grant no witness authority.',
'- The existing Veyra cast, campaign and canon definitions remain under the [canon index](lore/CANON.md), [existing campaigns](GALACTIC_CAMPAIGNS.md), and [local chronology](lore/HISTORY.md). The [revelation matrix](lore/STORY.md#9-the-revelation-matrix) still limits Hush disclosures. Proposed places and later-era dates need approval before use.',
'',
'## Named works and films',
'',
'| Reference | Continuity | Original campaign | Expansion ID | Technique to evaluate |',
'| --- | --- | --- | --- | --- |'
]
campaign_by_id={c['id']:c for c in campaigns}
for r in references:
 if r['scope']=='constituent': continue
 c=campaign_by_id[r['campaignId']]
 h.append(f"| {r['title']} | {r['continuity']} | {c['title']} | `{c['expansionId']}` | {r['technique']} |")
h.extend(['','## Constituent works',''])
children_by_ref={}
for r in references:
 if r['scope']=='constituent': children_by_ref.setdefault(r['parentId'],[]).append(r)
for m in references:
 group=children_by_ref.get(m['id'])
 if not group: continue
 h.extend([f"### {m['title']}",'',
 '| Constituent | Original act | Technique to evaluate |','| --- | --- | --- |'])
 for r in group:
  c=campaign_by_id[r['campaignId']]
  h.append(f"| {r['title']} | {c['title']} | {r['technique']} |")
 h.append('')
h.extend(['## Public source index',''])
for title,url,kind in sources.values():
 h.append(f'- [{title}]({url})')
human.write_text('\n'.join(h)+'\n')
print('Named works, films, constituents, packs:',counts('named-work'),counts('named-film'),counts('constituent'),len(packs))
assert len({r['id'] for r in references})==len(references)
assert len({c['id'] for c in campaigns})==len(campaigns)
