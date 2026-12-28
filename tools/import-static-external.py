#!/usr/bin/env python3
"""Convert only approved static indexed glTF palette models to triangle input
for existing Veyra GLB profile writer. Reject skin, animation, compression,
external/unapproved references, transform hierarchies and large textures.
Requires offline Pillow for palette samples. No game runtime dependency."""
import argparse,hashlib,json,math,struct
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
def checked_files(row,cache):
    out={}
    for f in row['files']:
        p=cache/f['filename'];b=p.read_bytes()
        if len(b)!=f['bytes'] or hashlib.sha256(b).hexdigest()!=f['sha256']:
            raise ValueError('Unverified file '+p.name)
        out[p.name]=b
    return out
def read_accessor(j,buf,i,typ,component):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']]
    if a['type']!=typ or a['componentType']!=component or a.get('sparse') or a.get('normalized') or v.get('buffer')!=0:
        raise ValueError('Unsupported accessor')
    width={'SCALAR':1,'VEC2':2,'VEC3':3}[typ];fmt={5126:'f',5123:'H'}[component];size=struct.calcsize(fmt)
    stride=v.get('byteStride',width*size);offset=v.get('byteOffset',0)+a.get('byteOffset',0)
    n=a['count'];length=v['byteLength'];end=v.get('byteOffset',0)+length
    if not 0<n<=65535 or stride<width*size or offset<0 or offset+(n-1)*stride+width*size>min(len(buf),end):
        raise ValueError('Accessor bounds')
    out=[struct.unpack_from('<'+fmt*width,buf,offset+i*stride) for i in range(n)]
    if any(not math.isfinite(x) for p in out for x in p):raise ValueError('Nonfinite value')
    return out
def linear(v):
    v=v/255
    return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
def convert(row,cache):
    from io import BytesIO
    fs=checked_files(row,cache);j=json.loads(fs[row['entry']])
    if j.get('asset',{}).get('version')!='2.0' or j.get('animations') or j.get('skins') or j.get('extensionsRequired'):
        raise ValueError('Use a reviewed offline rig/GLB workflow for animated/compressed assets')
    if len(j['nodes'])!=1 or set(j['nodes'][0]) - {'mesh','name'} or j['scenes'][j.get('scene',0)]['nodes']!=[0] or len(j['meshes'])!=1 or len(j['buffers'])!=1:
        raise ValueError('Only simple identity static meshes currently supported')
    node=j['nodes'][0];mesh=j['meshes'][node['mesh']]
    buf=fs[j['buffers'][0]['uri']]
    if len(buf)!=j['buffers'][0]['byteLength']:raise ValueError('Buffer length')
    prims=mesh['primitives'];tris=[];positions=[]
    if len(prims)>3:raise ValueError('Too many material groups')
    for p in prims:
        if p.get('mode',4)!=4 or p.get('targets') or p.get('extensions'):raise ValueError('Unsupported primitive')
        attrs=p['attributes'];XYZ=read_accessor(j,buf,attrs['POSITION'],'VEC3',5126)
        UV=read_accessor(j,buf,attrs['TEXCOORD_0'],'VEC2',5126)
        index=[x[0] for x in read_accessor(j,buf,p['indices'],'SCALAR',5123)]
        if len(XYZ)!=len(UV) or len(index)%3 or max(index)>=len(XYZ):raise ValueError('Index/UV mismatch')
        mat=j['materials'][p['material']].get('pbrMetallicRoughness',{})
        ti=mat['baseColorTexture']['index'];uri=j['images'][j['textures'][ti]['source']]['uri']
        image=Image.open(BytesIO(fs[uri]));w,h=image.size
        if w*h>2048*2048:raise ValueError('Palette texture too large')
        im=image.convert('RGBA')
        factor=mat.get('baseColorFactor',[1,1,1,1])
        for i in range(0,len(index),3):
            ids=index[i:i+3];vertices=[XYZ[k] for k in ids]
            u=sum(UV[k][0] for k in ids)/3;v=sum(UV[k][1] for k in ids)/3
            # glTF texture origin top left; sample the central palette texel of each triangle.
            c=im.getpixel((max(0,min(w-1,int(u*w))),max(0,min(h-1,int(v*h)))))
            if c[3]<250 or factor[3]!=1:raise ValueError('Transparency not supported by this static palette profile')
            rgb=[max(0,min(1,linear(c[k])*factor[k])) for k in range(3)]
            positions.extend(vertices);tris.append({'p':vertices,'c':rgb})
    if not 0<len(tris)<=6000:raise ValueError('Geometry budget')
    mi=[min(p[k] for p in positions) for k in range(3)];ma=[max(p[k] for p in positions) for k in range(3)]
    center=[(mi[0]+ma[0])/2,mi[1],(mi[2]+ma[2])/2];s=row['scaleMPerUnit']
    for t in tris:t['p']=[[round((p[k]-center[k])*s,7) for k in range(3)] for p in t['p']]
    return {'id':row['id'],'sourceTriangles':len(tris),'sourceBounds':[mi,ma],'triangles':tris}
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('id');p.add_argument('--cache',required=True,type=Path);p.add_argument('--out',required=True,type=Path);a=p.parse_args()
    rows=json.loads((ROOT/'tools/external-assets.json').read_text())['approvedAssets'];r=next((x for x in rows if x['id']==a.id and x['approved']),None)
    if not r:raise SystemExit('Not individually approved')
    data=convert(r,a.cache/a.id);a.out.write_text(json.dumps(data,separators=(',',':')))
    print(a.id,'source triangles',data['sourceTriangles'],'bounds',data['sourceBounds'])
if __name__=='__main__':main()
