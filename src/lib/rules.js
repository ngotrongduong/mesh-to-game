// Engine rules for the Game-Ready Check. Hard limits come from official docs (source per target);
// "guide" budgets are rules of thumb and are shown as warnings, never as failures.

export const STUD_M = 0.28; // Roblox physics: 1 stud = 28 cm (create.roblox.com/docs/en-us/physics/units)

export const TARGETS = {
  'roblox-mesh': {
    label: 'Roblox MeshPart',
    source: 'https://create.roblox.com/docs/en-us/art/modeling/specifications',
    maxTrisPerMesh: 20000,
    maxTexture: 4096,
    warnTexture: 1024,
  },
  'roblox-accessory': {
    label: 'Roblox rigid accessory (UGC)',
    source: 'https://create.roblox.com/docs/en-us/art/accessories/specifications',
    maxTrisTotal: 4000,
    maxTexture: 2048,
    warnTexture: 1024,
  },
  'mobile': {
    label: 'Godot / Unity, mobile prop',
    guideTrisPerMesh: 10000,
    warnTexture: 2048,
  },
  'desktop': {
    label: 'Godot / Unity, PC prop',
    guideTrisPerMesh: 100000,
    warnTexture: 4096,
  },
};

const fmt = (n) => n.toLocaleString('en-US');

// stats: { meshes:[{name, tris}], materials, textures:[{name,w,h}], size:[x,y,z] (file units), scaled:boolean }
export function check(stats, targetKey) {
  const t = TARGETS[targetKey];
  const out = [];
  const add = (level, text, guide) => out.push({ level, text, guide });
  const totalTris = stats.meshes.reduce((s, m) => s + m.tris, 0);

  if (t.maxTrisPerMesh) {
    const over = stats.meshes.filter((m) => m.tris > t.maxTrisPerMesh);
    for (const m of over)
      add('fail', `Mesh "${m.name}" has ${fmt(m.tris)} triangles; the limit is ${fmt(t.maxTrisPerMesh)} per mesh.`, 'roblox-mesh-triangle-limit');
    if (!over.length)
      add('ok', `Every mesh is under ${fmt(t.maxTrisPerMesh)} triangles (largest: ${fmt(Math.max(0, ...stats.meshes.map((m) => m.tris)))}).`);
  }
  if (t.maxTrisTotal) {
    if (totalTris > t.maxTrisTotal)
      add('fail', `${fmt(totalTris)} triangles in total; an accessory may have at most ${fmt(t.maxTrisTotal)}.`, 'roblox-mesh-triangle-limit');
    else add('ok', `${fmt(totalTris)} triangles, under the ${fmt(t.maxTrisTotal)} accessory limit.`);
  }
  if (t.guideTrisPerMesh) {
    const over = stats.meshes.filter((m) => m.tris > t.guideTrisPerMesh);
    if (over.length)
      add('warn', `${over.length} mesh(es) above ${fmt(t.guideTrisPerMesh)} triangles, a common budget for this target (not a hard limit).`, 'clean-up-ai-3d-model-for-games');
    else add('ok', `All meshes within a typical ${fmt(t.guideTrisPerMesh)}-triangle budget.`);
  }

  for (const tx of stats.textures) {
    const side = Math.max(tx.w, tx.h);
    if (t.maxTexture && side > t.maxTexture)
      add('fail', `Texture "${tx.name}" is ${tx.w}×${tx.h}; the maximum is ${t.maxTexture}×${t.maxTexture}.`, 'clean-up-ai-3d-model-for-games');
    else if (t.warnTexture && side > t.warnTexture)
      add('warn', `Texture "${tx.name}" is ${tx.w}×${tx.h}; ${t.warnTexture} or less is usually enough and saves memory.`, 'clean-up-ai-3d-model-for-games');
  }

  if (stats.materials > 1)
    add('warn', `${stats.materials} materials. Each one is another draw call and texture set; one material is cheapest.`, 'clean-up-ai-3d-model-for-games');

  if (stats.scaled)
    add('warn', 'Some meshes carry an unapplied scale. Apply transforms before export to avoid a wrong size in the engine.', 'blender-to-unity-rotation-scale');

  const big = Math.max(...stats.size);
  if (big > 0 && (big < 0.01 || big > 1000))
    add('warn', 'The model is extremely small or large in file units; it was probably exported in the wrong unit.', 'roblox-studs-to-meters');

  return out;
}
