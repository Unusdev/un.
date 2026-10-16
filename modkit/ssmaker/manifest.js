const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'polotemp');
const other = path.join(root, 'Other things');
const eye = path.join(other, '0_Eye Stuff');

const pngs = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.png$/i.test(f)).sort() : [];
const exists = (p) => fs.existsSync(path.join(__dirname, p));

const mouths = fs.readdirSync(root, { withFileTypes: true })
  .filter((e) => e.isDirectory() && /^\d+_/.test(e.name))
  .map((e) => e.name)
  .sort()
  .map((name) => ({
    id: name,
    label: name.replace(/^\d+_/, '').replace(/_/g, ' '),
    files: pngs(path.join(root, name)).map((f) => `polotemp/${name}/${f}`),
  }));

const listIn = (dir, rel) => pngs(dir).map((f) => `${rel}/${f}`);

const manifest = {
  mouths,
  eyebrows: listIn(path.join(eye, '1_Eyebrows'), 'polotemp/Other things/0_Eye Stuff/1_Eyebrows'),
  eyelids: listIn(path.join(eye, '2_Eyelids'), 'polotemp/Other things/0_Eye Stuff/2_Eyelids'),
  sclera: listIn(path.join(eye, '4_Sclera'), 'polotemp/Other things/0_Eye Stuff/4_Sclera'),
  pupils: exists('polotemp/Other things/0_Eye Stuff/3_pupils.png') ? 'polotemp/Other things/0_Eye Stuff/3_pupils.png' : null,
  hairLine: exists('polotemp/Other things/1_hair-line.png') ? 'polotemp/Other things/1_hair-line.png' : null,
  backHair: exists('polotemp/Other things/2_back-hair.png') ? 'polotemp/Other things/2_back-hair.png' : null,
};

fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`manifest.json: ${mouths.length} mouths, ${manifest.eyebrows.length} eyebrows, ${manifest.eyelids.length} eyelids, ${manifest.sclera.length} sclera`);
