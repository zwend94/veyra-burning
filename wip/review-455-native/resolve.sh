#!/usr/bin/env bash
set -euo pipefail
BASE=cd3d633d0a2e21e998c9b48ce693e770e9ec2107
CHAR=6726142cb730faa9480e203754c8664a6f2db5be
git cat-file -e "$BASE^{commit}"
git cat-file -e "$CHAR^{commit}" || git fetch origin "$CHAR"
git checkout --detach "$BASE"
test "$(git rev-parse HEAD^{tree})" = 57b5553c0dff444964c09d6951efe77f758a8d10
git config user.name 'Veyra review-only QA'
git config user.email 'qa@example.invalid'
if git merge --no-commit --no-ff "$CHAR"; then
  echo 'Expected pinned source merge conflicts; inspect changed merge behavior'; exit 1
fi
test "$(git diff --name-only --diff-filter=U | sort | paste -sd ' ' -)" = 'CHANGELOG.md HANDOFF.md js/asset-library.js tests/suite.cjs'
python3 - <<'PY'
from pathlib import Path
import re
for name in ('CHANGELOG.md','HANDOFF.md','tests/suite.cjs'):
 p=Path(name);s=p.read_text()
 def join(m):return m.group(1).rstrip()+'\n\n'+m.group(2).lstrip()
 s,n=re.subn(r'^<<<<<<< HEAD\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]*\n',join,s,flags=re.M|re.S);assert n==1,name
 if name=='tests/suite.cjs':s=s.replace("\n\nif (selected.some(([name]) => /^node-(asset-(shard|index|library)|galactic-)/.test(name)))","\n    if (selected.some(([name]) => /^node-(asset-(shard|index|library)|galactic-)/.test(name)))")
 p.write_text(s)
PY
git checkout --theirs js/asset-library.js
git add CHANGELOG.md HANDOFF.md tests/suite.cjs js/asset-library.js
test -z "$(git diff --name-only --diff-filter=U)"
node tools/update-asset-manifest.mjs
node tools/update-asset-utilization.mjs
git add assets/manifest.json assets/manifest-characters.json js/asset-utilization.json
git diff --cached --check
printf 'Exact dry candidate tree: %s\n' "$(git write-tree)"
test "$(git write-tree)" = 9e227ea1cbd2f1918f10f0914680771d262f6a7b
sha256sum assets/manifest*.json
