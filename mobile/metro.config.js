// The app shares Monty's maths, questions, voice lines and data code with the website (../src/lib).
// Two rules make that work:
//   1. Packages imported by shared files come from this app's node_modules, so there is one React.
//   2. A shared file with a sibling `name.native.ts` uses that instead: the app's version of a
//      browser-only module (voice, data, platform, analytics, sounds). The website never sees them.
const path = require('path');
const fs = require('fs');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, '..');
const shared = [path.join(repoRoot, 'src', 'lib'), path.join(repoRoot, 'supabase', 'functions', '_shared')];
const isShared = (file) => shared.some((dir) => file.startsWith(dir + path.sep));

const config = getDefaultConfig(projectRoot);
config.watchFolders = shared;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const bare = !moduleName.startsWith('.') && !path.isAbsolute(moduleName);
  const ctx = bare && isShared(context.originModulePath) ? { ...context, originModulePath: path.join(projectRoot, 'index.js') } : context;
  const result = context.resolveRequest(ctx, moduleName, platform);
  if (result.type === 'sourceFile' && isShared(result.filePath) && !/\.native\.tsx?$/.test(result.filePath)) {
    const native = result.filePath.replace(/\.(tsx?)$/, '.native.$1');
    if (native !== result.filePath && fs.existsSync(native)) return { type: 'sourceFile', filePath: native };
  }
  return result;
};

module.exports = config;
