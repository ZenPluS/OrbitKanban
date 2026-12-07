'use strict';
// Bundles the React interface (src/ui) into the single module loaded by index.html: node tools/build-ui.js [--development]
// --development keeps React's checks and warnings (logged by the smoke test as "Renderer:" lines) and skips minification.
const path = require('node:path');
const esbuild = require('esbuild');

class InterfaceBuild {
  static ROOT = path.join(__dirname, '..');
  static ENTRY = path.join(InterfaceBuild.ROOT, 'src', 'ui', 'main.jsx');
  static OUTPUT = path.join(InterfaceBuild.ROOT, 'src', 'renderer', 'main.js');
  // Shared options, also used by tools/check.js to parse the sources.
  static TARGET = 'es2022';

  static async run(development = process.argv.includes('--development')) {
    const result = await esbuild.build({
      entryPoints: [InterfaceBuild.ENTRY],
      outfile: InterfaceBuild.OUTPUT,
      bundle: true,
      format: 'esm',
      platform: 'browser',
      target: InterfaceBuild.TARGET,
      jsx: 'automatic',
      jsxDev: development,
      define: { 'process.env.NODE_ENV': development ? '"development"' : '"production"' },
      minifySyntax: !development,
      minifyWhitespace: !development,
      legalComments: 'eof',
      charset: 'utf8',
      logLevel: 'warning',
      metafile: true
    });
    const bytes = Object.values(result.metafile.outputs).reduce((total, output) => total + output.bytes, 0);
    console.log(`Interface bundled${development ? ' for development' : ''}: ${path.relative(InterfaceBuild.ROOT, InterfaceBuild.OUTPUT)} (${Math.round(bytes / 1024)} KB).`);
  }
}

if (require.main === module) InterfaceBuild.run().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = InterfaceBuild;
