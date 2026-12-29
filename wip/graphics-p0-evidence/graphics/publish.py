import base64
import json
import os
import subprocess
import sys

repo = 'zwend94/veyra-burning'
branch = 'codex/graphics-performance-program'
local_base, candidate = sys.argv[1:3]
def command(*args):
    return subprocess.check_output(args)
remote = command('gh','api',f'repos/{repo}/git/ref/heads/{branch}','--jq','.object.sha').decode().strip()
expected = os.environ.get('GRAPHICS_EXPECTED_HEAD', local_base)
if remote != expected:
    raise SystemExit(f'Remote head moved: expected {expected}, observed {remote}')
adds, deletes = [], []
for change in command('git','diff','--name-status','--no-renames','-z',local_base,candidate).decode().strip('\0').split('\0')[::2]:
    if change not in ('A','M','D'):
        raise SystemExit(f'Unsupported file status: {change}')
changes = command('git','diff','--name-status','--no-renames','-z',local_base,candidate).decode().strip('\0').split('\0')
for status, path in zip(changes[::2],changes[1::2]):
    if status == 'D':
        deletes.append({'path':path})
    else:
        adds.append({'path':path,'contents':base64.b64encode(command('git','show',f'{candidate}:{path}')).decode()})
msg = command('git','log','-1','--format=%s',candidate).decode().strip()
data = {'query':'mutation($input:CreateCommitOnBranchInput!){createCommitOnBranch(input:$input){commit{oid url tree{oid}}}}','variables':{'input':{'branch':{'repositoryNameWithOwner':repo,'branchName':branch},'message':{'headline':msg},'fileChanges':{'additions':adds,'deletions':deletes},'expectedHeadOid':remote}}}
subprocess.run(['gh','api','graphql','--input','-'],input=json.dumps(data).encode(),check=True)
