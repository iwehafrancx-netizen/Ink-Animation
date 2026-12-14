# blender -b -P mirror_hole.py -- in.gltf out.glb : delete the glass of a mirror model (flat inner front faces), keep the frame
import bpy, bmesh, sys, mathutils
a = sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a[0])
o = [x for x in bpy.context.scene.objects if x.type=='MESH'][0]
bm = bmesh.new(); bm.from_mesh(o.data)
xs=[v.co.x for v in bm.verts]; zs=[v.co.z for v in bm.verts]; ys=[v.co.y for v in bm.verts]
print('INFO bounds x',min(xs),max(xs),'y',min(ys),max(ys),'z',min(zs),max(zs))
cx=(min(xs)+max(xs))/2; hw=(max(xs)-min(xs))/2; zl=min(zs); zh=max(zs)
dead=[]
for f in bm.faces:
    c=f.calc_center_median()
    # inner region (well inside the frame border), any facing
    zc = zh - hw
    rect = abs(c.x-cx) < hw*0.80 and zl+(zh-zl)*0.07 < c.z < zc
    arch = c.z >= zc and ((c.x-cx)**2 + (c.z-zc)**2) ** 0.5 < hw*0.80
    if rect or arch: dead.append(f)
print('INFO deleting',len(dead),'of',len(bm.faces))
bmesh.ops.delete(bm, geom=dead, context='FACES')
bm.to_mesh(o.data)
bpy.ops.export_scene.gltf(filepath=a[1],export_format='GLB',export_image_format='JPEG')
