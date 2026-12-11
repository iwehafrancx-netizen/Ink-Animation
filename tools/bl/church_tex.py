import bpy, sys, os
a = sys.argv[sys.argv.index('--') + 1:]
D = a[0]
M = {'Black':'Black.jpg','ChurchDoor1':'ChurchDoor1.jpg','DoorType1_2':'DoorType1_2.jpg','GreyBrick2':'GreyBricks2.jpg','LogEdgeWeathered':'TreeLogEdgeWeathered.jpg','Marble':'marble.jpg','Metal':'Metal.jpg','RoofTiles3':'RoofTiles3.jpg','RustedMetal':'Rusted Metal.jpg','Stone':'Stone.jpg','Wood':'Wood.jpg','WroughtIron':'WroughtIron.jpg'}
for m in bpy.data.materials:
    f = M.get(m.name)
    if not f: continue
    m.use_nodes = True; nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if b is None:
        nt.nodes.clear(); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], o.inputs[0])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(D, f)); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
uv = sum(1 for o in bpy.data.objects if o.type == 'MESH' and len(o.data.uv_layers))
print('INFO uv objects', uv, 'of', sum(1 for o in bpy.data.objects if o.type == 'MESH'))
bpy.ops.export_scene.gltf(filepath=a[1], export_format='GLB', export_image_format='JPEG', export_apply=True)
