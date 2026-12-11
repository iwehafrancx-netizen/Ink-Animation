# blender -b -P monster.py -- in.fbx texdir out.glb
import bpy, sys
a = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=a[0])
T = a[1] + '/test_StingrayPBS1SG_'
m = bpy.data.materials.new('monster'); m.use_nodes = True
nt = m.node_tree; b = nt.nodes['Principled BSDF']
def img(n, cs='sRGB'):
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(T + n); t.image.colorspace_settings.name = cs; return t
al = img('AlbedoTransparency.png'); nt.links.new(al.outputs['Color'], b.inputs['Base Color'])
nm = img('Normal.png', 'Non-Color'); nn = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(nm.outputs['Color'], nn.inputs['Color']); nt.links.new(nn.outputs['Normal'], b.inputs['Normal'])
b.inputs['Roughness'].default_value = 0.55
for o in bpy.context.scene.objects:
    if o.type == 'MESH':
        o.data.materials.clear(); o.data.materials.append(m)
print('INFO actions', [x.name for x in bpy.data.actions if x.name.startswith('Armature|')], 'frames', bpy.context.scene.frame_start, bpy.context.scene.frame_end)
bpy.ops.export_scene.gltf(filepath=a[2], export_format='GLB', export_image_format='JPEG', export_animations=True, export_force_sampling=True)
