---
layout: ../../layouts/Guide.astro
title: "Black Patches or See-Through Faces? Fix Flipped Normals"
description: "Faces turn black or vanish when normals point inward and the engine hides back faces. Run Recalculate Outside in Blender; keep double-sided for thin parts."
published: 2026-12-02
updated: 2026-12-02
tool: check
sources:
  - "https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/normals.html"
  - "https://docs.blender.org/manual/en/latest/editors/3dview/display/overlays.html"
  - "https://docs.blender.org/manual/en/latest/render/eevee/material_settings.html"
  - "https://docs.blender.org/manual/en/latest/scene_layout/object/editing/apply.html"
  - "https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/cleanup.html"
  - "https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html"
  - "https://create.roblox.com/docs/en-us/art/modeling/3d-importer"
  - "https://create.roblox.com/docs/en-us/reference/engine/classes/MeshPart"
  - "https://create.roblox.com/docs/en-us/art/modeling/specifications"
  - "https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html"
  - "https://docs.unity3d.com/6000.0/Documentation/Manual/urp/lit-shader.html"
---

Black patches and faces you can see straight through after export are almost always flipped normals. Blender draws both sides of every face by default, so the model looks fine there. Game engines skip the back side of each face to save work. Turn on Blender's Face Orientation overlay, run Recalculate Outside, and export again. Make a material double-sided only for thin things like leaves, hair cards and cloth.

## Why it happens

Every face has a front and a back, and its normal points out of the front. Engines use the normal twice: to decide which side to draw, and to light the surface.

**See-through faces.** All three engines hide back faces by default. Godot's StandardMaterial3D has Cull Mode set to Back. Unity's URP Lit shader renders Front faces only. Roblox's importer leaves **Make Double Sided** off, and its docs say one-sided faces can be seen through from one side. A face whose normal points into the model shows its back to the camera, so the engine skips it and you look through the hole.

**Black patches.** When a face is drawn anyway, its lighting comes from the normal. A normal that points inward faces away from the light, so the face renders dark. Mixed normals give the blotchy look you often see on imported or AI-generated meshes.

**Why Blender hides it.** In Blender, Backface Culling is a per-material setting under Material Properties > Settings, and it is off by default. Both sides get drawn, so nothing looks wrong until the model reaches an engine.

Where flipped faces come from:

- Mirroring with a negative scale (S, X, -1) and never applying it.
- Joining meshes built separately, extruding inward, or duplicating and flipping by hand.
- Imported meshes, scans and AI-generated models, which often have mixed normals throughout.
- Single planes with no thickness. Roblox's specifications ask for watertight geometry with no exposed holes or backfaces, and no zero-thickness meshes.

A lookalike: two copies of the same face on top of each other flicker between each other in the engine. That is duplicate geometry, not normals. Select all in Edit Mode and run **Mesh > Clean Up > Merge by Distance**.

## The fix in Blender

This is for Blender 4.x and 5.x.

1. In the 3D Viewport, open the Overlays drop-down and tick **Face Orientation**. Blender's manual: it highlights the back side of faces in red, and red on the outside of a mesh almost always means the face is oriented wrong.
2. In Object Mode, look at the object's scale in the sidebar (N). If any value is negative, run **Object > Apply > Scale** and keep **Corrective Flip Normals** on. It flips the normals so the negative scale does not leave the shading inverted.
3. Press Tab for Edit Mode and select everything (A).
4. Run **Mesh > Normals > Recalculate Outside** (Shift+N). It flips faces where needed so they all point outward. The manual notes the mesh does not have to be a closed volume.
5. If some faces are still red, select just those and run **Mesh > Normals > Flip**. Planes and open shells sometimes confuse the automatic version.
6. If the red is gone but the shading is still dark or streaky, the custom split normals may be wrong. Flip and Recalculate do not touch them. Select all and run **Mesh > Normals > Reset Vectors**.
7. In each material, open **Settings** and tick **Backface Culling** (Camera). Now Blender hides back faces like the engine does, so any hole you still see is real. For glTF export it also matters: the exporter uses the inverse of this checkbox as the double-sided flag.
8. Export again.

## When you do want double-sided

Leaves, grass cards, hair cards, flags, thin cloth and glass panes are single planes on purpose. Those need both sides drawn. Turn it on for those materials or parts only. Roblox's docs say double-sided is more performance intensive, and Godot's docs say rendering hidden back faces costs performance.

- **Roblox Studio.** In the 3D Importer, select the child object in the hierarchy and turn on **Make Double Sided** under Object Geometry. After import, the same switch is the MeshPart's **DoubleSided** property; Roblox's reference names leaves, hair and cloth as the typical use. The importer also has **Invert Negative Faces** under File Geometry, which inverts the orientation of negative faces. Fixing the file in Blender is still more predictable.
- **Godot 4.x.** Open the material and set **Cull Mode** to **Disabled**. A glTF exported from Blender with Backface Culling off arrives this way already, which is why every material in a careless export ends up double-sided.
- **Unity 6 (URP).** On a Lit material, under **Surface Options**, set **Render Face** to **Both**. Front is the default.

## How to check it worked

In Blender, keep Face Orientation on and orbit all the way around the model, including underneath. No red should be visible from outside. Then turn on Backface Culling in the materials and orbit again. Any hole you see now will be a hole in the engine too.

Before importing, run the exported file through the checker above to confirm the meshes and materials you expect are all in it. Then check in the engine under a strong single light. Orbit the camera close, look into concave areas, and look from below. Black spots that move with the light are normals. Black spots that stay put are usually baked into the texture.

If the model came from an AI generator, normals are only one of several things to fix. See [how to make an AI-generated model game-ready](../clean-up-ai-3d-model-for-games/). If the faces render but the textures are gone, see [Blender GLB textures missing in Godot](../glb-textures-missing-godot/).

## FAQ

### Why does the model look fine in Blender but not in the game?

Blender draws both sides of every face unless you tick Backface Culling in the material. Engines draw only the front by default, so flipped faces disappear or go dark.

### Can I just make everything double-sided?

It hides the symptom and costs performance on every face, and the lighting on flipped faces can still look wrong. Fix the normals and keep double-sided for thin parts only.

### Recalculate Outside made some faces worse. Why?

It guesses "outside" from the shape. Open shells, single planes and overlapping parts can fool it. Select the faces that came out red and use Flip on them, or separate the pieces and recalculate each one on its own.
