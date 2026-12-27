#!/usr/bin/env python3
"""Fetch explicit verified external asset IDs into an out-of-repo staging cache."""
import argparse,hashlib,json,os,re,tempfile,urllib.request,urllib.parse
from pathlib import Path,PurePosixPath
ROOT=Path(__file__).resolve().parents[1]
LIMIT=3*1024*1024
def load():
    return json.loads((ROOT/'tools/external-assets.json').read_text())
def validate(row,source):
    assert row['approved'] is True and row['license']=='CC0-1.0', 'asset not individually approved'
    commit=source['commit'];repo=source['id']
    assert re.fullmatch(r'[0-9a-f]{40}',commit) and re.fullmatch(r'[\w.-]+/[\w.-]+',repo)
    prefix=f'https://raw.githubusercontent.com/{repo}/{commit}/'
    for f in row['files']:
        assert PurePosixPath(f['path']).name==f['filename'] and re.fullmatch(r'[A-Za-z0-9_.-]+',f['filename'])
        assert f['filename'] not in {'.','..'} and '..' not in PurePosixPath(f['path']).parts
        assert f['url']==prefix+urllib.parse.quote(f['path'],safe='/')
        assert isinstance(f['bytes'],int) and 0<f['bytes']<LIMIT and re.fullmatch(r'[0-9a-f]{64}',f['sha256'])
def fetch(row,source,dest):
    validate(row,source)
    dest.mkdir(parents=True,exist_ok=True)
    for f in row['files']:
        path=dest/f['filename']
        if path.is_file():
            existing=path.read_bytes()
            if len(existing)==f['bytes'] and hashlib.sha256(existing).hexdigest()==f['sha256']:continue
        req=urllib.request.Request(f['url'],headers={'User-Agent':'VeyraBurning-SelectiveAssets/1.0'})
        with urllib.request.urlopen(req,timeout=25) as r:
            assert r.geturl()==f['url'],'unexpected redirect'
            data=r.read(LIMIT+1)
        assert len(data)==f['bytes'] and hashlib.sha256(data).hexdigest()==f['sha256'],'source file hash mismatch'
        with tempfile.NamedTemporaryFile(dir=dest,delete=False) as tmp:
            tmp.write(data);tmpname=tmp.name
        os.replace(tmpname,path)
    print(row['id'], 'verified',len(row['files']),'files',dest)
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('ids',nargs='+');p.add_argument('--cache',required=True,type=Path);a=p.parse_args()
    cache=a.cache.resolve()
    if cache==ROOT or ROOT in cache.parents:raise SystemExit('Choose external staging cache, not the game repository')
    d=load();approved={x['id']:x for x in d['approvedAssets']};sources={x['id']:x for x in d['sources']}
    for id in a.ids:
        if id not in approved:raise SystemExit('Unknown/unapproved asset: '+id)
        row=approved[id];fetch(row,sources[row['source']],cache/id)
if __name__=='__main__':main()
