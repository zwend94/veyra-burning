// Unpacks the packaged Chromium on first use and prints its path.
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(join(resolve(process.env.VEYRA_ASSET_TOOLS ?? '.'), 'package.json'));
const { default: chromium } = await import(pathToFileURL(require.resolve('@sparticuz/chromium')));
console.log(await chromium.executablePath());
