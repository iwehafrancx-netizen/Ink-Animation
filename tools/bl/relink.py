# blender -b file.blend -P relink.py -- texdir out.glb
import bpy, sys, os
a = sys.argv[sys.argv.index('--') + 1:]
files = {f.lower(): os.path.join(a[0], f) for f in os.listdir(a[0])}
for im in bpy.data.images:
    n = os.path.basename(bpy.path.abspath(im.filepath)).lower()
    if not os.path.exists(bpy.path.abspath(im.filepath)) and n in files: im.filepath = files[n]
    print('IMG', im.name, os.path.exists(bpy.path.abspath(im.filepath)))
bpy.ops.export_scene.gltf(filepath=a[1], export_format='GLB', export_image_format='JPEG', export_apply=True)
