import { copyFileSync, cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const caps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

const source = import.meta.dirname;
const sourceScreenshots = join(source, 'screenshots');
const screenshots = readdirSync(sourceScreenshots, { withFileTypes: true })
  .filter((entry) => !entry.name.startsWith('.'))
  .sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

if (screenshots.length < 3 || screenshots.length > 4 || screenshots.some((entry) => !entry.isFile())) {
  throw new Error('screenshots/ must contain three or four browser screenshots as regular files.');
}

const dossier = buildDossier(source, caps);
if (dossier.byteLength > 1536 * 1024) {
  throw new Error('The dossier exceeds the contest limit of 1.5 MiB.');
}

const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const sourceGame = join(source, 'game');
if (output === source || [sourceGame, sourceScreenshots].some((path) => output === path || output.startsWith(path + sep))) {
  throw new Error('Choose an output directory outside the game and screenshot sources.');
}

const outputScreenshots = join(output, 'screenshots');
mkdirSync(outputScreenshots, { recursive: true });
cpSync(sourceGame, join(output, 'game'), { recursive: true });
for (const { name } of screenshots) {
  copyFileSync(join(sourceScreenshots, name), join(outputScreenshots, name));
}
writeFileSync(join(output, 'dossier.json'), dossier);
