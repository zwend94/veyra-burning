import bpy, math, os, random
from mathutils import Vector
from math import radians
OUT=os.environ['VEYRA_FIRST_WATCH_OUT']

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=64;sc.cycles.use_denoising=False
    sc.render.resolution_x=960;sc.render.resolution_y=540;sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.film_transparent=False
    sc.render.threads_mode='FIXED';sc.render.threads=4
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.view_settings.exposure=0.35
    return sc

def glb(name,loc=(0,0,0),yaw=0,scale=1):
    before=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(OUT,name+'.glb'))
    imported=[o for o in bpy.data.objects if o not in before]
    parent=bpy.data.objects.new(name+' Placement',None); bpy.context.scene.collection.objects.link(parent)
    for o in imported:
        if o.parent not in imported:
            m=o.matrix_world.copy();o.parent=parent;o.matrix_world=m
    parent.location=loc;parent.rotation_euler[2]=radians(yaw);parent.scale=(scale,)*3
    return parent

def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()

def camera(loc,target,lens=45):
    d=bpy.data.cameras.new('Archive plate lens');obj=bpy.data.objects.new('Archive plate lens',d)
    bpy.context.scene.collection.objects.link(obj);obj.location=loc;aim(obj,target);d.lens=lens;d.clip_end=1500
    bpy.context.scene.camera=obj;return obj

def light(name,loc,target,watts,color,size=5,kind='AREA'):
    d=bpy.data.lights.new(name,kind);d.energy=watts;d.color=color
    if kind=='AREA':d.shape='DISK';d.size=size
    obj=bpy.data.objects.new(name,d);bpy.context.scene.collection.objects.link(obj);obj.location=loc;aim(obj,target);return obj

def world(space):
    w=bpy.data.worlds.new('Original archive background');bpy.context.scene.world=w;w.use_nodes=True
    n=w.node_tree.nodes;l=w.node_tree.links;bg=n.get('Background')
    if not space:
        bg.inputs['Color'].default_value=(.032,.055,.08,1);bg.inputs['Strength'].default_value=.45;return
    # Deterministic procedural stars, no third-party sky map or stock image.
    tex=n.new('ShaderNodeTexCoord');vor=n.new('ShaderNodeTexVoronoi');vor.voronoi_dimensions='3D';vor.feature='F1';vor.inputs['Scale'].default_value=145
    l.new(tex.outputs['Normal'],vor.inputs['Vector'])
    ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.interpolation='EASE'
    ramp.color_ramp.elements[0].position=.018;ramp.color_ramp.elements[0].color=(.9,.78,.62,1)
    ramp.color_ramp.elements[1].position=.043;ramp.color_ramp.elements[1].color=(.007,.015,.035,1)
    l.new(vor.outputs['Distance'],ramp.inputs['Fac']);l.new(ramp.outputs['Color'],bg.inputs['Color'])
    bg.inputs['Strength'].default_value=.65

def render_freight():
    sc=reset();world(True)
    glb('cargo-tug-high',(0,0,0),yaw=-16)
    # Existing civilian hull/station kit in an illustrative, noncanonical staging.
    station=(-43,-78,-6)
    glb('station-hub-high',station,yaw=0)
    for k in range(8):glb('station-ring-high',station,yaw=k*45)
    glb('crooked-lantern-high',(-19,-43,3),yaw=28)
    camera((25,39,17),(-10,-16,1),lens=42)
    # Broad warm key with cooler rim gives original painted geometry readable form.
    light('Warm survey sun',(30,18,36),(0,0,0),15500,(1,.78,.58),14)
    light('Cold reflected blue',(-21,-17,15),(0,0,0),12000,(.28,.48,1),15)
    light('Forward pale fill',(14,29,-5),(0,0,0),4200,(.78,.86,1),22)
    light('Station fill',(-62,-46,32),station,185000,(1,.67,.42),55)
    sc.render.filepath=os.path.join(OUT,'freight.png');bpy.ops.render.render(write_still=True)

def render_bunks():
    sc=reset();world(False)
    glb('room-quarters')
    # Existing original cargo case beside the visible end of the quarters.
    glb('cargo-crate-high',(1.8,0,.0),yaw=12)
    camera((.75,-6.25,2.9),(0,0,1.45),lens=43)
    light('Warm overhead practical',(0,-.8,3.0),(0,0,0),115,(1,.72,.46),2.4)
    light('Cool window reflection',(-3,-1.8,2.7),(0,0,1.2),110,(.36,.66,1.0),2.2)
    light('Soft outside hatch',(0,-5,3.2),(0,0,1),180,(.86,.88,1),3.5)
    sc.render.filepath=os.path.join(OUT,'passenger-bunks.png');bpy.ops.render.render(write_still=True)

render_freight();render_bunks()
