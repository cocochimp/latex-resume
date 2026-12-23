#!/usr/bin/env node

const { writeFile } = require('node:fs/promises');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

// Runs inside Chromium. The A4 template has a fixed width and inline resources.
// Render the complete paper independently of the visible tab or viewport.
async function renderResume({ width, scale }) {
  const paper = document.querySelector('.page');
  if (!paper) throw new Error('Missing .page in resume HTML.');
  await document.fonts.ready;
  for (const img of paper.querySelectorAll('img')) {
    if (!img.src.startsWith('data:image/')) {
      throw new Error('Please embed the photo in the HTML before exporting.');
    }
    try {
      await img.decode();
    } catch {
      throw new Error('Image failed to load. Check the embedded photo before exporting.');
    }
  }

  const rect = paper.getBoundingClientRect();
  if (Math.ceil(rect.width) > width || paper.scrollWidth > paper.clientWidth) {
    throw new Error('Resume exceeds the capture width. Check the page layout or increase the width.');
  }
  const height = Math.ceil(rect.height);
  const xml = new XMLSerializer();
  const styles = Array.from(document.querySelectorAll('style'), el => xml.serializeToString(el)).join('');
  const content = xml.serializeToString(paper);
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + canvas.width +
    '" height="' + canvas.height + '" viewBox="0 0 ' + width + ' ' + height + '">' +
    '<foreignObject width="100%" height="100%">' +
    '<body xmlns="http://www.w3.org/1999/xhtml" style="background:#fff;margin:0;height:100%">' +
    styles + '<style>.page{margin:0 auto;box-shadow:none}</style>' + content +
    '</body></foreignObject></svg>';
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await image.decode();
  canvas.getContext('2d').drawImage(image, 0, 0);
  const data = canvas.toDataURL('image/png').split(',')[1];
  if (!data) throw new Error('PNG export failed. Try a smaller scale.');
  return { data, height };
}

async function capture(page, htmlPath, outputPath, width = 794, scale = 2) {
  if (![width, scale].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new Error('Width and scale must be positive integers.');
  }
  await page.goto(pathToFileURL(resolve(htmlPath)).href);
  const { data, height } = await page.evaluate(renderResume, { width, scale });
  const png = Buffer.from(data, 'base64');
  const pixels = [png.readUInt32BE(16), png.readUInt32BE(20)];
  if (pixels[0] !== width * scale || pixels[1] !== height * scale) {
    throw new Error('Unexpected PNG dimensions: ' + pixels.join('x'));
  }
  await writeFile(outputPath, png, { flag: 'wx', mode: 0o600 });
  return { path: resolve(outputPath), width: pixels[0], height: pixels[1] };
}

async function main() {
  const [html, png, width = '794', scale = '2'] = process.argv.slice(2);
  if (!html || !png) throw new Error('Usage: node assets/capture.js <html> <png> [width=794] [scale=2]');
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch {
    throw new Error('Playwright not found. See references/png-export.md for setup or ego-lite export.');
  }
  const browser = await chromium.launch();
  try {
    const result = await capture(await browser.newPage(), html, png, Number(width), Number(scale));
    console.log('OK: ' + result.path + ' ' + result.width + 'x' + result.height);
  } finally {
    await browser.close();
  }
}

module.exports = { capture };
if (require.main === module) {
  main().catch(err => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
