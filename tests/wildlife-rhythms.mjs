import assert from 'node:assert/strict';
import {SPECIES,dailyActivity,decision} from '../js/planetary-wildlife-data.js';
const by=id=>SPECIES.find(s=>s.id===id);
assert.ok(dailyActivity('sedgecrest',0)>dailyActivity('sedgecrest',.5));
assert.ok(dailyActivity('slatehopper',.5)>dailyActivity('slatehopper',0));
assert.ok(dailyActivity('saltback',.25)>dailyActivity('saltback',0));
assert.equal(dailyActivity('glasswake',0),dailyActivity('glasswake',.5));
for(const s of SPECIES)for(let i=0;i<100;i++){const a=dailyActivity(s.id,i/100);assert.ok(a>=.32&&a<=1);assert.ok(Number.isFinite(a));}
assert.equal(decision(by('saltback'),30,false,'rest',9,1),'wander');
assert.equal(decision(by('saltback'),30,false,'rest',9,.32),'rest');
assert.equal(decision(by('sedgecrest'),3,true,'wander',9,.32),'flee');
assert.equal(decision(by('saltback'),3,true,'wander',9,.32),'warn');
assert.equal(decision(by('glasswake'),20,false,'rest',9,.32),'travel');
console.log('PASS species-specific native day, twilight and night rhythms; bounded movement and rest, safety responses and continuous aquatic travel preserved');
