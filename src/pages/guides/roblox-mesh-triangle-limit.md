---
layout: ../../layouts/Guide.astro
title: "Roblox Mesh Over 20,000 Triangles: How to Import It"
description: "Roblox caps each mesh at 20,000 triangles. Studio decimates bigger meshes on import, so reduce it yourself with Decimate or split it into parts first."
published: 2026-12-02
updated: 2026-12-02
tool: check
sources:
  - "https://create.roblox.com/docs/en-us/art/modeling/specifications"
  - "https://create.roblox.com/docs/en-us/onboarding/artists"
  - "https://create.roblox.com/docs/en-us/art/accessories/specifications"
  - "https://create.roblox.com/docs/en-us/art/modeling/3d-importer"
  - "https://create.roblox.com/docs/en-us/parts/meshes"
  - "https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/decimate.html"
  - "https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/separate.html"
  - "https://docs.blender.org/manual/en/latest/editors/3dview/display/overlays.html"
---

Roblox allows at most 20,000 triangles in a single mesh. If you import a mesh above that, Studio decimates it on its own until it fits, and you get no say in where the detail goes. To control the result, get every mesh under 20,000 before you import: reduce it with Blender's Decimate modifier, or split it into several meshes that each stay under the limit.

## Why it happens

The limit is per mesh, not per model. Roblox's mesh specifications say individual meshes cannot exceed 20,000 triangles, and avatar items have their own, lower budgets. A rigid accessory, for example, cannot go over 4,000 triangles. A model made of five meshes at 15,000 triangles each imports fine. One mesh at 30,000 does not import as it is.

The other trap is how you count. Blender shows faces, and most faces in a hand-made model are quads. Roblox counts triangles, and every quad is two of them. A model that reads "12,000 faces" in Blender can be 24,000 triangles in Studio. Sculpts, applied Subdivision Surface modifiers, photo scans and AI-generated models are the usual offenders. They often arrive with several times the budget in one piece.

### What Studio does on its own

Roblox's artist onboarding page says it plainly: if you import a mesh over the limit, Studio automatically decimates it to fit, so reduce the count yourself if you want to control the result. Automatic decimation does not know that the face matters more than the back of the base. It can melt small details, thin straps and text.

Studio also lowers detail with distance while the game runs. A MeshPart's RenderFidelity defaults to Automatic: highest detail under 250 studs from the camera, medium from 250 to 500, lowest past 500. That is a rendering feature. It does not raise the 20,000 import limit.

## Option 1: decimate in Blender

This works in Blender 4.x and 5.x. Keep a copy of the original object in a hidden collection before you start, so you can go back.

1. Turn on the triangle counter. In the 3D Viewport, open the Overlays drop-down and tick **Statistics**. Select the object and read the Triangles number in the top-left corner.
2. With the object selected, go to **Properties > Modifiers > Add Modifier > Generate > Decimate**.
3. Leave the mode on **Collapse**. Set **Ratio** to your target divided by the current count. For a 46,000-triangle mesh and a target of 18,000, that is 18,000 / 46,000 = 0.39. Aim a bit under 20,000 so a small change later does not push you over.
4. Tick **Triangulate**. Blender's manual notes that the ratio is calculated in triangles, but quads that are not collapsed stay quads, so the face count you see is higher than expected. With Triangulate on, the number matches what Roblox counts.
5. If the model is mirrored, tick **Symmetry** and pick the axis.
6. To protect an area, such as a face or hands, make a vertex group for everything else and set it in the modifier's **Vertex Group** field. Only that group gets decimated, scaled by **Factor**.
7. Check the result in Solid view with wireframe on. Look at the silhouette, thin parts and the edges where UV islands meet. Collapse moves vertices, and textures can stretch near seams.
8. Apply the modifier, or leave it live and keep **Apply Modifiers** on in the FBX or glTF export settings.

For hard-surface models such as buildings, crates and furniture, try **Planar** mode instead. It dissolves geometry on flat areas below an **Angle Limit** and leaves curved areas alone. Its **Delimit** options (Material, Seam, Sharp, UVs) stop it from dissolving across texture borders.

## Option 2: split it into several meshes

Some models cannot lose half their triangles without looking wrong: a detailed statue, a hero vehicle, a character with a face. Split those instead. Each mesh gets its own 20,000 budget.

1. Select the object and press Tab for Edit Mode.
2. Select the part you want to cut off, such as the head or the base.
3. Go to **Mesh > Separate** (shortcut P) and pick **Selection**. You can also use **By Material**, which makes one object per material slot, or **By Loose Parts**, which makes one object per disconnected piece.
4. Repeat until every object is under 20,000 triangles in the Statistics overlay.
5. Export all the pieces together. Each object becomes its own MeshPart in Studio.

In Studio's 3D Importer, leave **Merge Meshes** off. That option merges all MeshParts into a single MeshPart, which puts you back over the limit. **Import Only As Model** is on by default and keeps the pieces grouped in one Model.

Split along natural seams: neck, belt, where a roof meets a wall. Cuts there are hard to see. More pieces also means more parts in your place, so don't cut a 22,000-triangle mesh into ten. Two is enough.

## Option 3: let Studio handle it

For a background prop nobody walks up to, automatic decimation is fine. Import it, look at it from the distance players will see it, and move on. Don't rely on it for anything with a face, text, a logo or thin parts. Those are where it does the most damage.

## How to check it worked

Drop the exported file into the checker above and pick Roblox as the target. It lists every mesh with its triangle count against the 20,000 limit, so you can see which piece is still over before you open Studio.

Then check in Studio itself. In the 3D Importer's preview, the **File Geometry** section shows the dimensions and polycount of the whole file. Click a child object in the hierarchy and **Object Geometry** shows the same for that one mesh. After import, compare the silhouette with your Blender render. If you see shapes you did not make, Studio decimated something, and one of the meshes was still over.

If the decimation broke the texture or the model came from an AI generator, the clean-up steps in [how to make an AI-generated model game-ready](../clean-up-ai-3d-model-for-games/) cover merging duplicate vertices first, which often saves a lot of triangles for free. For the export format itself, see [OBJ vs FBX vs glTF](../obj-vs-fbx-vs-glb/).

## FAQ

### Is the 20,000 limit for the whole model or each mesh?

Each mesh. A model can hold many meshes, each up to 20,000 triangles. Avatar items are different: they have their own budgets, such as 4,000 triangles for a rigid accessory.

### Does Roblox count quads or triangles?

Triangles. Every quad is two triangles and every n-gon is more. Read the Triangles line in Blender's Statistics overlay, not the Faces line.

### Will decimating ruin my texture?

Collapse mode keeps the UVs on the vertices that remain, so a moderate reduction usually looks fine. Heavy reduction stretches the texture near UV seams. If it does, reduce less and split the mesh instead. Avoid the Remesh modifier for this. It builds new geometry, and your existing texture will no longer fit it.
