import fs from 'node:fs/promises';
import { build } from 'esbuild';
export async function bundleLiquidGlass() {
  const license = await fs.readFile(new URL('../vendor/liquid-glass/LICENSE',import.meta.url),'utf8');
  const result = await build({
    entryPoints:[new URL('../integrations/liquid-glass-dock.jsx',import.meta.url).pathname],
    bundle:true,write:false,format:'iife',platform:'browser',target:'es2020',minify:true,
    jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},
    legalComments:'inline',banner:{js:'/* Liquid Glass UI — https://github.com/bilalgursen/liquid-glass\n'+license+'\n*/'}
  });
  return result.outputFiles[0].contents;
}
