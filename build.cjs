const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const project = process.argv[2];
if (!['site', 'penguins'].includes(project)) throw Error('Specify site or penguins');
process.chdir(__dirname);
const out = path.join('dist', project);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
const primary = project === 'site';
const card = primary ? 'network-social.png' : 'penguins-social.png';
fs.copyFileSync(card, path.join(out, 'assets', card));
const files = primary ? ['site.js','style.css'] : ['story.js','story.css'];
let html = fs.readFileSync(path.join(project, 'index.html'), 'utf8');
// Refresh cached styles and scripts only when their contents change.
for (const file of files) {
  const bytes = fs.readFileSync(path.join(project, file));
  const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  fs.writeFileSync(path.join(out, file), bytes);
  html = html.replace('"' + file + '"', '"' + file + '?v=' + version + '"');
}
fs.writeFileSync(path.join(out, 'index.html'), html);
const images = ['poppy','kit','pip'];
if (primary) images.push('library','the-crossing','art-morning','mark');
if (primary) images.push(...['people','organizations','places','apps','light'].map(name => 'network-' + name));
for (const image of images) fs.copyFileSync('site/assets/'+image+'.svg',path.join(out,'assets',image+'.svg'));
