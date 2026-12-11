# blender -b <file.blend> -P info_export.py -- out.glb   (or: blender -b -P info_export.py -- in.fbx out.glb)
import bpy, sys, mathutils
a = sys.argv[sys.argv.index('--') + 1:]
if len(a) == 2:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    src = a[0]
    if src.endswith('.fbx'): bpy.ops.import_scene.fbx(filepath=src)
    elif src.endswith('.obj'): bpy.ops.wm.obj_import(filepath=src)
    out = a[1]
else:
    out = a[0]
mn = mathutils.Vector((1e9,)*3); mx = -mn
for o in bpy.context.scene.objects:
    if o.type != 'MESH': continue
    for c in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(c)
        mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
tri = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
print('INFO objs', len(bpy.context.scene.objects), 'faces', tri, 'min', [round(v,2) for v in mn], 'max', [round(v,2) for v in mx])
print('INFO mats', [m.name for m in bpy.data.materials][:20])
print('INFO actions', [x.name for x in bpy.data.actions])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_apply=True)
