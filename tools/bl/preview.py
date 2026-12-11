# blender -b -P preview.py -- in.glb out.png [yawdeg]
import bpy, sys, math, mathutils
a = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a[0])
mn = mathutils.Vector((1e9,)*3); mx = -mn
for o in bpy.context.scene.objects:
    if o.type != 'MESH': continue
    for c in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(c); mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
c = (mn + mx) / 2; r = (mx - mn).length
yaw = math.radians(float(a[2]) if len(a) > 2 else 30)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.scene.collection.objects.link(cam)
cam.location = c + mathutils.Vector((math.sin(yaw) * r * 1.1, -math.cos(yaw) * r * 1.1, r * 0.35))
cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
bpy.context.scene.camera = cam
s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.color_type = 'TEXTURE'; s.display.shading.light = 'STUDIO'
s.render.resolution_x = 480; s.render.resolution_y = 640; s.render.filepath = a[1]
bpy.ops.render.render(write_still=True)
