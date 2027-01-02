# The game's frame rate and joint numbers, shared by author.py and retarget.py.
import os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
FPS = 24


def rig_numbers():
    """The joint offsets, read from js/people.js so the two cannot drift apart."""
    src = open(os.path.join(ROOT, 'js', 'people.js'), encoding='utf8').read()
    m = re.search(r'const THIGH = ([\d.]+), SHIN = ([\d.]+), ANKLE = ([\d.]+), HIP = ([\d.]+), UPPER = ([\d.]+), FORE = ([\d.]+);', src)
    if not m: raise SystemExit('js/people.js no longer declares the limb lengths this expects')
    n = dict(zip(('thigh', 'shin', 'ankle', 'hip', 'upper', 'fore'), map(float, m.groups())))
    n.update(shoulder=0.198, shoulderY=0.478, shoulderZ=-0.006, headY=0.565, headZ=-0.004, legX=0.088, legY=-0.01)
    return n
