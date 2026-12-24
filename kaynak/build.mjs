// npm install && node build.mjs  ->  ../index.html (tek dosya, GitHub Pages'e hazır)
import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'fs';
const f = (p, a, w, r) => `@font-face{font-family:'${a}';font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${readFileSync('node_modules/@fontsource/' + p).toString('base64')}) format('woff2');unicode-range:${r}}`;
const L = 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212', X = 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0';
const s = 'shrikhand/files/shrikhand-', b = 'barlow-semi-condensed/files/barlow-semi-condensed-';
const font = f(s + 'latin-400-normal.woff2', 'Shrikhand', 400, L) + f(s + 'latin-ext-400-normal.woff2', 'Shrikhand', 400, X) + [500, 700].map(w => f(`${b}latin-${w}-normal.woff2`, 'Barlow Semi Condensed', w, L) + f(`${b}latin-ext-${w}-normal.woff2`, 'Barlow Semi Condensed', w, X)).join('');
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, charset: 'utf8', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
writeFileSync((process.argv[2] || '../index.html'), readFileSync('src/index.html', 'utf8').replace('/*CSS*/', () => font + readFileSync('src/stil.css', 'utf8')).replace('/*JS*/', () => js));
console.log('index.html', (readFileSync((process.argv[2] || '../index.html')).length / 1024).toFixed(0), 'KB');
