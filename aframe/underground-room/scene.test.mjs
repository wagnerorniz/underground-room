import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
const wallSurfaceMarkup = html.match(/<a-plane[\s\S]*?class="ceiling"[\s\S]*?<\/a-plane>[\s\S]*?<a-plane[\s\S]*?class="boundary-wall"[\s\S]*?<\/a-plane>[\s\S]*?<a-plane[\s\S]*?class="boundary-wall"[\s\S]*?<\/a-plane>[\s\S]*?<a-plane[\s\S]*?class="boundary-wall"[\s\S]*?<\/a-plane>[\s\S]*?<a-plane[\s\S]*?class="boundary-wall"[\s\S]*?<\/a-plane>/)?.[0] ?? '';
const wallOnlyMarkup = [...html.matchAll(/<a-plane\b[\s\S]*?<\/a-plane>/g)]
  .map((match) => match[0])
  .filter((plane) => plane.includes('class="boundary-wall"'))
  .join('\n');
const candleMarkup = html.split('<a-entity id="candles"')[1]?.split('<a-entity id="bowls"')[0] ?? '';
const audioUnlockMarkup = html.split("AFRAME.registerComponent('audio-unlock'")[1]?.split('</script>')[0] ?? '';

const requiredSnippets = [
  '<a-scene',
  'camera="active: true"',
  'look-controls="pointerLockEnabled: false"',
  'position="0 1.7 0.65"',
  'clamp-room-position',
  'height="2.1"',
  'width="3"',
  'wall_scene_raw_basecolor.png',
  'wall_scene_damp_basecolor.png',
  'wall_scene_soot_basecolor.png',
  'wall_scene_raw_roughness.png',
  'wall_scene_damp_roughness.png',
  'wall_scene_soot_roughness.png',
  '<a-asset-item id="alguidarModel"',
  '../../assets/underground-umbanda-walls/alguidar_barro/alguidar_barro.glb',
  '<a-asset-item id="copperCupModel"',
  '../../assets/underground-umbanda-walls/taca_cobre/taca_cobre.glb',
  '<a-asset-item id="whiteQuartinhaModel"',
  '../../assets/underground-umbanda-walls/quartinha_louca_branca/quartinha_louca_branca.glb',
  '<a-asset-item id="laceAltarTableModel"',
  '../../assets/underground-umbanda-walls/mesa_renda_altar/mesa_renda_altar.glb',
  '<a-asset-item id="litCandleTallModel"',
  '../../assets/underground-umbanda-walls/velas_acesas/vela_acesa_tall.glb',
  '<a-asset-item id="litCandleMediumModel"',
  '../../assets/underground-umbanda-walls/velas_acesas/vela_acesa_medium.glb',
  '<a-asset-item id="litCandleShortModel"',
  '../../assets/underground-umbanda-walls/velas_acesas/vela_acesa_short.glb',
  '<a-asset-item id="litCandleBurnedModel"',
  '../../assets/underground-umbanda-walls/velas_acesas/vela_acesa_burned.glb',
  '<a-asset-item id="guiaColar01"',
  '<a-asset-item id="guiaColar05"',
  '../../assets/underground-umbanda-walls/guias_colares/guia_colar_3d_01.glb',
  '../../assets/underground-umbanda-walls/guias_colares/guia_colar_3d_05.glb',
  'id="wall-necklaces"',
  'gltf-model="#guiaColar01"',
  'gltf-model="#guiaColar05"',
  'id="altar-copper-cup"',
  'gltf-model="#copperCupModel"',
  'position="0 0.722 -0.18"',
  'id="altar-white-quartinha"',
  'gltf-model="#whiteQuartinhaModel"',
  'position="-0.47 0.722 -0.16"',
  'id="altar-candle-01"',
  'id="altar-candle-07"',
  'id="candle-light-01"',
  'id="candle-light-07"',
  'gltf-model="#litCandleTallModel"',
  'gltf-model="#litCandleMediumModel"',
  'gltf-model="#litCandleShortModel"',
  'gltf-model="#litCandleBurnedModel"',
  'id="altar-smoke"',
  'id="altar-smoke-veil-01"',
  'id="altar-smoke-veil-03"',
  "AFRAME.registerComponent('smoke-drift'",
  'id="alguidar-left"',
  'id="alguidar-center"',
  'id="alguidar-right"',
  'gltf-model="#alguidarModel"',
  'candle_crackle_subterranean_loop_60s.wav',
  'id="audioPrompt"',
  'audio-unlock="prompt: #audioPrompt"',
  'sound="src: #candleLoop; autoplay: false; loop: true',
  'class="boundary-wall"',
  'class="ceiling"',
  'class="floor"',
  'id="altar-table-model"',
  'gltf-model="#laceAltarTableModel"',
  'material="color: #5a4f42; roughness: 1; metalness: 0"',
  'fog="type: exponential; color: #342a21; density: 0.055"',
  'light="type: ambient; color: #846a50; intensity: 0.76"',
  'phase: { default: 0 }',
  'floor: { default: 0.05 }'
];

for (const snippet of requiredSnippets) {
  assert.ok(html.includes(snippet), `Expected index.html to include: ${snippet}`);
}

assert.match(html, /AFRAME\.registerComponent\('clamp-room-position'/);
assert.match(html, /minX:\s*-1\.32/);
assert.match(html, /maxX:\s*1\.32/);
assert.match(html, /minZ:\s*-1\.32/);
assert.match(html, /maxZ:\s*1\.32/);
assert.match(html, /ceiling-height:\s*2\.10/);
assert.ok(!wallSurfaceMarkup.includes('normalMap:'), 'Wall and ceiling materials should avoid normal maps to prevent moire striping.');
assert.ok(wallOnlyMarkup.includes('roughnessMap:'), 'Wall materials should use the richer plaster roughness treatment from the ceiling family.');
assert.ok(!wallOnlyMarkup.includes('shadow="receive: true"'), 'Wall planes should not receive shadow maps because they create striping artifacts in this tight room.');
assert.ok(!html.includes('<a-torus'), 'Floor alguidares should use the GLB model instead of torus placeholders.');
assert.ok(!html.includes('necklace-strands'), 'Wall necklaces should use the GLB guia assets instead of procedural bead strands.');
assert.ok(!html.includes('../../../01 - Pesquisa Doutorado/Obra/Assets/3D/'), 'Scene assets should resolve from the Codigo bundle.');
assert.ok(!html.includes('id="altar-tabletop"'), 'Altar should use the lace-table GLB instead of the primitive tabletop box.');
assert.ok(!html.includes('id="altar-leg-front-left"'), 'Altar should use the lace-table GLB instead of primitive legs.');
assert.equal((candleMarkup.match(/id="altar-candle-/g) ?? []).length, 7, 'Altar should render seven candle model instances.');
assert.equal((candleMarkup.match(/id="candle-light-/g) ?? []).length, 7, 'Each altar candle should have a micro point light.');
assert.equal((candleMarkup.match(/light="type: point;/g) ?? []).length, 7, 'Candle group should own all point lights.');
assert.equal((candleMarkup.match(/candle-flicker="/g) ?? []).length, 7, 'Each candle micro-light should flicker independently.');
assert.ok(!candleMarkup.includes('<a-cylinder'), 'Altar candles should use GLB assets instead of procedural wax cylinders.');
assert.ok(!candleMarkup.includes('<a-sphere'), 'Altar candles should use GLB assets instead of procedural flame spheres.');
assert.ok(!html.includes('distance: 3.1'), 'Scene should not retain the broad left candle hotspot.');
assert.ok(!html.includes('distance: 2.2'), 'Scene should not retain the broad right candle hotspot.');
assert.ok(!html.includes('fog="type: exponential; color: #050403; density: 0.12"'), 'Fog should stay light enough for room legibility.');
assert.ok(audioUnlockMarkup.includes('context.resume()'), 'Audio unlock should explicitly resume the WebAudio context after a user gesture.');
assert.ok(audioUnlockMarkup.includes("this.el.addEventListener('sound-loaded'"), 'Audio unlock should retry playback when the A-Frame sound finishes loading.');
assert.ok(audioUnlockMarkup.includes("document.addEventListener('click'"), 'Audio unlock should listen for normal click gestures.');
assert.ok(audioUnlockMarkup.includes("sceneEl.addEventListener('enter-vr'"), 'Audio unlock should retry when entering VR on Quest.');
assert.ok(audioUnlockMarkup.includes("sceneEl.addEventListener('selectstart'"), 'Audio unlock should listen for controller select gestures in XR.');
