// The Shared Carry's Codex entries, first in Kharuun's record order.
// Registered at boot; see kharuun-catalog.js.
import {CODEX} from './journal.js';

export const CARRY_TITLE='The Shared Carry';
export const CARRY_CHOICES=['public','paired'];
export const CARRY_REPORTS={
 public:'The two towns post a public holding-status report. It is dated and explicitly does not promise a future crossing. Highwater can plan its next support visit without taking control of either tank.',
 paired:'The towns keep their independent dated readiness entries. The court receives only the shared availability signal, leaving each town to decide its next support visit.'
};
for(const choice of CARRY_CHOICES){const id='kharuun-shared-carry-'+choice;CODEX[id]={id,cat:'places',title:CARRY_TITLE+' · '+(choice==='public'?'Public report':'Paired records'),text:CARRY_REPORTS[choice]};}
