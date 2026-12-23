// Writes the package.json of the published package into the build output, so that what is published is
// only the compiled portal and installing it brings none of the Angular dependencies.
// Usage: node scripts/package-dist.mjs [version]   (the version defaults to the one of package.json)
import { copyFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/bae-frontend/', root);

if (!existsSync(new URL('index.html', dist))) {
  console.error('dist/bae-frontend/index.html not found: run "npm run build" first');
  process.exit(1);
}

const source = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const version = (process.argv[2] || source.version).replace(/^v/, '');

if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`"${version}" is not a valid semver version`);
  process.exit(1);
}

const manifest = {
  name: source.publishName,
  version,
  description: 'Compiled BAE portal (Angular), to be served statically by the BAE logic proxy',
  license: source.license,
  repository: source.repository,
  files: ['**/*'],
  publishConfig: { access: 'public' }
};

writeFileSync(new URL('package.json', dist), JSON.stringify(manifest, null, 2) + '\n');
// The page of the package in npm shows it
copyFileSync(new URL('README.md', root), new URL('README.md', dist));
console.log(`${manifest.name}@${manifest.version} ready in dist/bae-frontend`);
