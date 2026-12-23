const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const script = join(__dirname, '../scripts/embed-photo.js');
const slot = '<!-- resume-photo -->';
const original = fs.readFileSync(join(__dirname, '../assets/resume-template.html'), 'utf8');
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const webp = 'UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';

function setup(t) {
  const cwd = fs.mkdtempSync(join(tmpdir(), 'resume-photo-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const write = (name, content) => fs.writeFileSync(join(cwd, name), content);
  const read = name => fs.readFileSync(join(cwd, name), 'utf8');
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' });
  write('resume.html', original);
  write('我的 照片.jpg', Buffer.from(png, 'base64')); // Deliberately misleading extension.
  return { cwd, read, write, run };
}

test('内嵌时识别文件签名，换图仅保留最新照片，移除后还原原始 HTML', t => {
  const { read, write, run } = setup(t);
  write('new.webp', Buffer.from(webp, 'base64'));
  const result = run('resume.html', '我的 照片.jpg', 'with.html');
  assert.equal(result.status, 0, result.stderr);
  assert.ok(read('with.html').includes(`data:image/png;base64,${png}`));
  assert.ok(!read('with.html').includes('我的 照片.jpg'));
  assert.equal(read('resume.html'), original);

  const replace = run('with.html', 'new.webp', 'updated.html');
  assert.equal(replace.status, 0, replace.stderr);
  const updated = read('updated.html');
  assert.equal(updated.match(/<img class="resume-photo"/g).length, 1);
  assert.ok(updated.includes(`data:image/webp;base64,${webp}`));
  assert.ok(!updated.includes(png));

  const remove = run('updated.html', '--remove', 'without.html');
  assert.equal(remove.status, 0, remove.stderr);
  assert.equal(read('without.html'), original);
});

test('拒绝伪造扩展名、缺失或重复的插槽，不写出残缺 HTML', t => {
  const { cwd, write, run } = setup(t);
  write('bad.jpg', '<svg></svg>');
  write('old.html', original.replace(slot, ''));
  write('duplicate.html', original + original);
  for (const [input, photo, expected] of [
    ['resume.html', 'bad.jpg', /JPEG/],
    ['old.html', '我的 照片.jpg', /新版简历模板/],
    ['duplicate.html', '我的 照片.jpg', /唯一/],
  ]) {
    const result = run(input, photo, 'out.html');
    assert.equal(result.status, 1);
    assert.match(result.stderr, expected);
    assert.ok(!fs.existsSync(join(cwd, 'out.html')));
  }
});

test('源文件和已存在的成品都不会被覆盖', t => {
  const { read, write, run } = setup(t);
  write('existing.html', '保留');
  for (const output of ['resume.html', 'existing.html']) {
    const result = run('resume.html', '我的 照片.jpg', output);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /已存在/);
  }
  assert.equal(read('resume.html'), original);
  assert.equal(read('existing.html'), '保留');
});
