#!/bin/bash
# Ferrari 458 Italia model by vicent091036 (CC BY 4.0, via three.js examples r160); Draco removed so it loads without a decoder.
set -e
cd "$(dirname "$0")/.." && mkdir -p public/assets/car /tmp/cartool && cd /tmp/cartool
curl -s -o ferrari.glb https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/models/gltf/ferrari.glb
curl -s -o ferrari_ao.png https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/models/gltf/ferrari_ao.png
[ -d node_modules ] || npm i -s @gltf-transform/core@4.1.1 @gltf-transform/extensions@4.1.1 draco3dgltf@1.5.7
cat > undraco.mjs <<'JS'
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder': await draco3d.createDecoderModule()});
const doc = await io.read(process.argv[2]);
for (const e of doc.getRoot().listExtensionsUsed()) if (e.extensionName === 'KHR_draco_mesh_compression') e.dispose();
await io.write(process.argv[3], doc);
JS
node undraco.mjs ferrari.glb "$OLDPWD/public/assets/car/ferrari.glb"
cp ferrari_ao.png "$OLDPWD/public/assets/car/"
