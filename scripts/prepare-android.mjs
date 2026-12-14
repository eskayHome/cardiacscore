import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

const androidDir = path.resolve('android');
if (!fs.existsSync(androidDir)) {
  run('npx cap add android');
}

// Generate all Android adaptive launcher icons & splash screens from ./assets
run(
  'npx capacitor-assets generate --android --iconBackgroundColor "#114b59" --iconBackgroundColorDark "#114b59" --splashBackgroundColor "#114b59" --splashBackgroundColorDark "#114b59"'
);

// Align Android theme colors with the Cardiac Z Score clinical teal palette
const valuesDir = path.join(androidDir, 'app', 'src', 'main', 'res', 'values');
fs.mkdirSync(valuesDir, { recursive: true });
const colorsXmlPath = path.join(valuesDir, 'colors.xml');
const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#1A5C6B</color>
    <color name="colorPrimaryDark">#114B59</color>
    <color name="colorAccent">#1A5C6B</color>
</resources>
`;
fs.writeFileSync(colorsXmlPath, colorsXml, 'utf8');

// Sync the built Vite web bundle into Android assets
run('npx cap sync android');
console.log('Cardiac Z Score Android project prepared successfully.');
