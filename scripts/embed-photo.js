#!/usr/bin/env node

const { readFileSync, writeFileSync } = require('node:fs');

const slot = '<!-- resume-photo -->';

function imageType(data) {
  // Identify the file by its bytes. The renderer checks that the browser can decode it.
  if (data.toString('hex', 0, 3) === 'ffd8ff' && data.includes(Buffer.from([0xff, 0xd9]))) {
    return 'image/jpeg';
  }
  if (data.toString('hex', 0, 8) === '89504e470d0a1a0a' &&
      data.toString('latin1', 12, 16) === 'IHDR' && data.includes('IEND')) {
    return 'image/png';
  }
  if (data.toString('latin1', 0, 4) === 'RIFF' &&
      data.toString('latin1', 8, 15) === 'WEBPVP8' && data.readUInt32LE(4) + 8 <= data.length) {
    return 'image/webp';
  }
  throw new Error('照片格式不支持或文件损坏，请提供 JPEG、PNG 或 WebP。');
}

function updatePhoto(html, photo) {
  const parts = html.split(slot);
  if (parts.length !== 2) {
    throw new Error('需要唯一的 <!-- resume-photo --> 照片插槽，请使用新版简历模板。');
  }

  const [before, after] = parts;
  const tail = after.replace(/^\s*<img class="resume-photo"[^>]*>/, '');
  if (!/^\s*<\/header>/.test(tail)) {
    throw new Error('照片插槽应位于页头末尾，请检查新版模板的 header 结构。');
  }

  let tag = '';
  if (photo !== '--remove') {
    const data = readFileSync(photo);
    const src = `data:${imageType(data)};base64,${data.toString('base64')}`;
    tag = `<img class="resume-photo" alt="个人照片" src="${src}">`;
  }
  return before + slot + tag + tail;
}

function main(args) {
  if (args.length !== 3) {
    throw new Error('用法：node scripts/embed-photo.js <输入.html> <照片路径或 --remove> <新文件.html>');
  }
  const [input, photo, output] = args;
  const html = updatePhoto(readFileSync(input, 'utf8'), photo);
  writeFileSync(output, html, { flag: 'wx', mode: 0o600 });
  console.log(`已生成 ${output}`);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.code === 'EEXIST' ? '输出文件已存在，请使用新文件名。' : error.message);
  process.exitCode = 1;
}
