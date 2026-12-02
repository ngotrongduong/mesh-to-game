import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check } from './rules.js';

const base = { meshes: [{ name: 'a', tris: 5000 }], materials: 1, textures: [{ name: 't', w: 1024, h: 1024 }], size: [1, 2, 1], scaled: false };
const levels = (r) => r.map((x) => x.level);

test('clean model passes Roblox MeshPart', () => {
  assert.deepEqual(levels(check(base, 'roblox-mesh')), ['ok']);
});

test('mesh over 20k fails Roblox MeshPart, passes as mobile warning only', () => {
  const s = { ...base, meshes: [{ name: 'big', tris: 25000 }] };
  assert.equal(check(s, 'roblox-mesh')[0].level, 'fail');
  assert.ok(!levels(check(s, 'mobile')).includes('fail'));
});

test('accessory limit is on the total, not per mesh', () => {
  const s = { ...base, meshes: [{ name: 'a', tris: 2500 }, { name: 'b', tris: 2500 }] };
  assert.equal(check(s, 'roblox-accessory')[0].level, 'fail');
});

test('texture sizes, materials, scale and units', () => {
  const s = { ...base, materials: 3, scaled: true, size: [500, 2000, 300], textures: [{ name: 'big', w: 8192, h: 8192 }, { name: 'mid', w: 2048, h: 2048 }] };
  const r = levels(check(s, 'roblox-mesh'));
  assert.deepEqual(r, ['ok', 'fail', 'warn', 'warn', 'warn', 'warn']);
});
