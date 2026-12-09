const fs = require('fs');
const path = require('path');

const buildFile = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-print',
  'android',
  'build.gradle',
);

if (!fs.existsSync(buildFile)) {
  process.exit(0);
}

const original = fs.readFileSync(buildFile, 'utf8');
const patched = original
  .replace('buildToolsVersion = "31.0.0"', 'buildToolsVersion = rootProject.ext.buildToolsVersion')
  .replace('compileSdkVersion = 31', 'compileSdkVersion = rootProject.ext.compileSdkVersion')
  .replace('targetSdkVersion 29', 'targetSdkVersion rootProject.ext.targetSdkVersion');

if (patched === original) {
  process.exit(0);
}

fs.writeFileSync(buildFile, patched);
console.log('Patched react-native-print to use the project Android SDK versions.');
