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
// Refresh cached styles and scripts only when their contents change.
function publish(folder, page, files) {
  let html = fs.readFileSync(page, 'utf8');
  for (const [file, bytes] of files) {
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    fs.writeFileSync(path.join(folder, file), bytes);
    html = html.replace('"' + file + '"', '"' + file + '?v=' + version + '"');
  }
  fs.writeFileSync(path.join(folder, 'index.html'), html);
}
publish(out, path.join(project, 'index.html'), files.map(file => [file, fs.readFileSync(path.join(project, file))]));
if (primary) {
  // The simulator uses the shared stylesheet. Its cases and schema become a script so the page also opens from disk.
  const folder = path.join(out, 'protocol');
  fs.mkdirSync(folder);
  const data = Object.entries({ draft0Schema: 'messages.schema.json', draft0Cases: 'cases.json' })
    .map(([name, file]) => 'globalThis.' + name + ' = ' + JSON.stringify(JSON.parse(fs.readFileSync('protocol/' + file, 'utf8'))) + ';\n').join('');
  publish(folder, 'protocol/index.html', [['../style.css', fs.readFileSync('site/style.css')], ['data.js', Buffer.from(data)],
    ...['model.js', 'simulator.js', 'simulator.css'].map(file => [file, fs.readFileSync('protocol/' + file)])]);
}
if (primary) {
  fs.copyFileSync('saturday-social.png', path.join(out, 'assets/saturday-social.png'));
  // The story at /saturday/ has its own stylesheet and the site's illustrations.
  const folder = path.join(out, 'saturday');
  fs.mkdirSync(folder);
  publish(folder, 'site/saturday/index.html', ['style.css', 'story.js', 'scene.js', 'stage.js'].map(file => [file, fs.readFileSync('site/saturday/' + file)]));
}
const images = ['poppy','kit','pip'];
if (primary) images.push('joan','chick','chick-blue','chick-red','table','tonight','library','the-crossing','art-morning','mark');
if (primary) images.push(...['people','organizations','places','apps','light'].map(name => 'network-' + name));
for (const image of images) fs.copyFileSync('site/assets/'+image+'.svg',path.join(out,'assets',image+'.svg'));
