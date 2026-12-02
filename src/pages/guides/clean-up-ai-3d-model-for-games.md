---
layout: ../../layouts/Guide.astro
title: "Make a Meshy or Tripo AI Model Game-Ready: Cleanup Steps"
description: "Measure it, merge duplicate vertices, fix normals, decimate to budget, bake to one material, shrink textures, set pivot and real scale, then test."
published: 2026-12-02
updated: 2026-12-02
tool: check
sources:
  - "https://create.roblox.com/docs/en-us/art/modeling/specifications"
  - "https://create.roblox.com/docs/en-us/onboarding/artists"
  - "https://create.roblox.com/docs/en-us/art/modeling/texture-specifications"
  - "https://create.roblox.com/docs/en-us/art/modeling/3d-importer"
  - "https://create.roblox.com/docs/en-us/parts/meshes"
  - "https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/cleanup.html"
  - "https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/decimate.html"
  - "https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/remesh.html"
  - "https://docs.blender.org/manual/en/latest/render/cycles/baking.html"
  - "https://docs.blender.org/manual/en/latest/scene_layout/object/origin.html"
  - "https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html"
  - "https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/model_export_considerations.html"
---

An AI generator gives you a shape and a texture, not a game asset. To make a Meshy, Tripo or similar model game-ready, measure it first, then in Blender merge duplicate vertices, delete loose bits, fix the normals, reduce the triangles to your engine's budget, get it down to one material with a sensible texture size, and set the pivot and real-world scale. Then test it in the engine at the distance players will see it.

## What AI models are good at, and what they are bad at

They are good at getting a recognisable object from a picture or a sentence quickly. For background props, set dressing and things seen from a few metres away, that is often enough after cleanup. They are useful for blocking out a scene before real art exists.

They are bad at the things a game asset needs:

- **Triangle count.** The meshes we receive are usually dense, evenly triangulated surfaces, often well above Roblox's 20,000-per-mesh limit.
- **Topology.** There are no clean edge loops at elbows, knees or lids. That makes rigging and animation hard, because joints deform badly.
- **Baked lighting.** Shadows and highlights are often painted into the color texture. Under your game's lighting they show up twice, or in the wrong place.
- **Thin and small parts.** Fingers, straps, antennas and chair legs come out fused or melted. Text and logos come out garbled.
- **The unseen side.** The back and underside are guesses, because the source image never showed them.
- **One fused piece.** A chest and its lid, or a car and its wheels, arrive as one mesh. You cannot open the lid without cutting it apart.
- **Junk.** Floating fragments, faces hidden inside the model, mixed normals.
- **Scale and pivot.** The size is arbitrary and the origin can be anywhere.

None of this is a reason not to use them. It is a reason to budget time for cleanup and to keep hand-made or properly retopologised models for characters that animate a lot.

## Step 1: measure before you touch it

Drop the downloaded file into the checker above and pick your target engine. Note four things: triangles per mesh, size in metres, texture sizes and the number of materials. That tells you which of the steps below you actually need.

For Roblox, the hard number is 20,000 triangles per mesh. Avatar items have lower budgets; rigid accessories are capped at 4,000. Godot and Unity do not set a fixed per-mesh cap in the docs we checked, so set a budget for your game and stick to it.

## Step 2: clean the mesh in Blender

This is for Blender 4.x and 5.x.

1. Import with **File > Import > glTF 2.0 (.glb/.gltf)**. The importer has a **Merge Vertices** option that combines co-located vertices. It cannot merge vertices with different normals, so do step 2 anyway.
2. Press Tab for Edit Mode, select all (A), and run **Mesh > Clean Up > Merge by Distance**. Generated meshes often have every face or every UV island split from its neighbours. Merging reconnects them, and the reported number of removed vertices can be large. Keep the Merge Distance small; too large and it welds fine details together.
3. Run **Mesh > Clean Up > Delete Loose** to remove vertices and edges that are not connected to anything. For floating chunks that do have faces, use **Mesh > Separate > By Loose Parts**, then delete the tiny objects it creates.
4. Turn on the **Face Orientation** overlay and run **Mesh > Normals > Recalculate Outside** (Shift+N). Red faces on the outside are flipped. The full routine is in [black patches and see-through faces](../flipped-normals-black-patches/).
5. If the underside is open and the target is Roblox, close it with **Mesh > Clean Up > Fill Holes**. Roblox's specifications ask for watertight meshes with no exposed holes or backfaces.

## Step 3: bring the triangle count down

There are two routes, depending on how bad the mesh is.

**Decimate** keeps the existing UVs, so the generated texture still fits. Add **Modifiers > Generate > Decimate**, leave it on Collapse, set Ratio to target / current, and tick Triangulate so the count matches the engine's. The details are in [Roblox mesh over 20,000 triangles](../roblox-mesh-triangle-limit/).

**Remesh** is for meshes too broken to save, full of holes, overlaps and hidden inner faces. The Remesh modifier's **Voxel** mode builds a new closed mesh from the volume of the old one. The catch: it is new topology with no UVs, so the generated texture no longer fits. You keep the original as a source, UV-unwrap the new mesh, and bake the old texture onto it:

1. Give the new mesh a UV map and a material with an Image Texture node holding a new blank image. Keep that node selected; it is the bake target.
2. Select the original, then the new mesh last so it is active.
3. In Cycles, open **Render Properties > Bake**. Set Bake Type to **Diffuse**, keep only **Color** under Influence, and enable **Selected to Active**.
4. Bake, save the image, and decimate the new mesh to budget if it is still too heavy.

## Step 4: one material, a sensible texture

Many generated models arrive with one material already. If yours has several, either bake them into one texture with the Selected to Active steps above, or plan for the cost. On Roblox, each triangle can only have one material, and Roblox's docs tell you to split a multi-material mesh into separate meshes by material.

Texture size is usually too big. Roblox supports up to 4096 x 4096 and loads lower-quality versions first, but its guidance is 256 x 256 for a 5 x 5 stud object, 512 for 10 x 10 and 1024 for 20 x 20. Resize the image in any image editor before export. A crate does not need 4K.

Baked-in lighting cannot be fully removed. Paint out the strongest shadows and highlights by hand, or pick a style where a little baked shading looks intentional.

## Step 5: scale, pivot and facing

1. Set the real size. Read the Dimensions in the sidebar (N) and scale to the object's real measurements. For Roblox studs, see [Roblox studs to meters](../roblox-studs-to-meters/).
2. Set the pivot. **Object > Set Origin > Origin to Geometry** centres it. For anything that sits on the floor, put the 3D cursor at the base and use **Origin to 3D Cursor**, so it snaps to the ground.
3. Apply with **Object > Apply > Rotation & Scale**.
4. Face it the right way. Godot's convention is that an asset's front faces +Z, which in Blender means the front points at -Y.

## Step 6: export and test in the engine

Export in the target's format (FBX for Roblox and Unity, GLB for Godot) and run the file through the checker above again. Triangles, materials and size should now match what you planned.

Then test where it matters. Put it in the game under real lighting, at the distance the camera will see it, next to a player or a reference of known size. On Roblox, also choose a collision setting. A MeshPart's **CollisionFidelity** can be Box or Hull for simple shapes. **PreciseConvexDecomposition** is the most precise and the most expensive.

## FAQ

### Can I rig and animate an AI-generated character?

You can, but the dense, loop-free topology makes joints fold badly. For a character that animates a lot, retopologise it first. If it targets Roblox, also follow its rig rules: bones at scale 1, 1, 1 and rotation 0, 0, 0, and no vertex influenced by more than 4 bones.

### Should I use Decimate or Remesh?

Decimate when the mesh is basically sound and you want to keep the texture. Remesh when it is full of holes and inner junk, and you are ready to re-bake the texture.

### Why does my model look dirty in the game?

Usually it is lighting baked into the texture showing up under the game's own lights, or flipped normals. Check the normals first; they are quicker to fix.
