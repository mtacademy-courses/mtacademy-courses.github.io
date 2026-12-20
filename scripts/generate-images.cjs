/** Optional authoring helper. Inputs stay untouched. See docs/upgrade-verification.md. */
const sharp = require('sharp'),
  fs = require('node:fs');
const img = require('node:path').resolve(__dirname, '../assets/images') + '/';
(async () => {
  for (const name of [
    'backend/backend-development-diploma-box.webp',
    'kids/brand/kids-coding-bootcamp-box.webp',
    'Me.png',
    ...fs
      .readdirSync(img + 'courses')
      .filter((n) => n.endsWith('.webp') && !n.endsWith('-400.webp'))
      .map((n) => 'courses/' + n),
  ]) {
    const sizes =
      name === 'Me.png'
        ? [480, 948]
        : name.startsWith('courses')
          ? [400]
          : name.startsWith('kids')
            ? [240, 520]
            : [240, 520, 960];
    for (const width of sizes) {
      const info = await sharp(img + name)
        .resize({ width })
        .webp({ quality: 88, effort: 6 })
        .toFile(img + name.replace(/\.[^.]+$/, '-' + width + '.webp'));
      console.log(name, width, info.size);
    }
  }
})();
