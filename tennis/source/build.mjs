import { build } from 'esbuild'; import fs from 'node:fs'; import { gzipSync } from 'node:zlib';
const W = 'node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal', IA = { 'vision.js': W + '.js', 'vision.wasm': W + '.wasm', 'pose_lite.task': '../ia/pose_lite.task' };
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', charset: 'utf8' })).outputFiles[0].text, html = fs.readFileSync('src/index.html', 'utf8');
fs.rmSync('dist', { recursive: true, force: true }); fs.mkdirSync('dist/en-ligne/ia', { recursive: true });
for (const [n, f] of Object.entries(IA)) fs.copyFileSync(f, 'dist/en-ligne/ia/' + n), fs.chmodSync('dist/en-ligne/ia/' + n, 0o644);
fs.writeFileSync('dist/en-ligne/app.js', js); fs.writeFileSync('dist/en-ligne/index.html', html.replace('<!--IA-->', '').replace('<!--APP-->', '<script src="app.js"></script>'));
const bloc = (id, f) => `<script type="text/plain" id="${id}">${gzipSync(fs.readFileSync(f)).toString('base64')}</script>`;
const ia = bloc('ia-js', IA['vision.js']) + bloc('ia-wasm', IA['vision.wasm']) + bloc('ia-modele', IA['pose_lite.task']);
fs.writeFileSync('dist/Tennis-TV.html', html.replace('<!--IA-->', () => ia).replace('<!--APP-->', () => '<script>' + js.replaceAll('</script', '<\\/script') + '</script>'));
