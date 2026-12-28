// Check added/changed local Markdown path references on the exact tested tree.
// External URLs and heading anchors require ordinary review; no network calls.
const {execFileSync}=require('node:child_process');
const {posix}=require('node:path');
function references(line) {
  const found=[];
  for (const m of line.matchAll(/\]\(\s*(?:<([^>]+)>|([^\s)]+))/g)) found.push(m[1]||m[2]);
  const def=/^\s{0,3}\[[^\]]+\]:\s*(?:<([^>]+)>|(\S+))/.exec(line);
  if(def) found.push(def[1]||def[2]);
  return found.filter(s=>s && !/^(?:#|\/\/|[a-z][a-z0-9+.-]*:)/i.test(s));
}
function target(file,link){
  const raw=decodeURIComponent(link.split('#')[0].split('?')[0]);
  if(!raw)return null;
  const normalized=posix.normalize(raw.startsWith('/')?raw.slice(1):posix.join(posix.dirname(file),raw));
  if(normalized==='..'||normalized.startsWith('../'))return null;
  return normalized.replace(/\/$/,'');
}
function check(base,head){
  const git=args=>execFileSync('git',args,{encoding:'utf8'});
  const files=git(['diff','--name-only','--no-renames','-z',base,head]).split('\0').filter(p=>/\.md$/i.test(p));
  const missing=[]; let checked=0;
  for(const file of files){
    const diff=git(['diff','--unified=0','--no-renames',base,head,'--',file]);
    for(const line of diff.split('\n').filter(l=>l.startsWith('+')&&!l.startsWith('+++'))){
      for(const link of references(line.slice(1))){
        let p;try{p=target(file,link);}catch{missing.push({file,link,reason:'malformed local link'});continue;}
        if(!p){missing.push({file,link,reason:'outside repository'});continue;}
        checked++;
        try{execFileSync('git',['cat-file','-e',head+':'+p],{stdio:'ignore'});}
        catch{missing.push({file,link,target:p});}
      }
    }
  }
  return {pass:!missing.length,documents:files.length,checked,missing};
}
if(require.main===module){
  const [base,head]=process.argv.slice(2);if(!base||!head)throw Error('usage: node tools/check-doc-links.cjs BASE HEAD');
  const result=check(base,head);console.log(JSON.stringify(result));if(!result.pass)process.exitCode=1;
}
module.exports={references,target};
