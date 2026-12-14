# blender -b -P obj_tex_glb.py -- in.obj texture.png out.glb scale
import bpy, sys, mathutils
a = sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=a[0])
img = bpy.data.images.load(a[1])
m = bpy.data.materials.new('tex'); m.use_nodes=True
b = m.node_tree.nodes['Principled BSDF']; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=img
m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value=0.8
sc=float(a[3])
for o in bpy.context.scene.objects:
    if o.type!='MESH': continue
    o.data.materials.clear(); o.data.materials.append(m)
    while len(o.data.uv_layers)>1: o.data.uv_layers.remove(o.data.uv_layers[-1])
    o.scale=(sc,sc,sc)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.transform_apply(scale=True)
mn=mathutils.Vector((1e9,)*3); mx=-mn
for o in bpy.context.scene.objects:
    for c in o.bound_box:
        w=o.matrix_world@mathutils.Vector(c); mn=mathutils.Vector(map(min,mn,w)); mx=mathutils.Vector(map(max,mx,w))
off=mathutils.Vector(((mn.x+mx.x)/2,(mn.y+mx.y)/2,mn.z))
for o in bpy.context.scene.objects: o.location-=off
print('INFO size',[round(v,2) for v in (mx-mn)])
bpy.ops.export_scene.gltf(filepath=a[2],export_format='GLB',export_image_format='JPEG',export_apply=True)
