---
layout: ../../layouts/Guide.astro
title: "Blender FBX Rotated -90 or Scaled 100 in Unity: The Fix"
description: "Export with Apply Scalings: FBX All, -Z Forward, Y Up, plus Apply Transform for static meshes or Unity's Bake Axis Conversion. The root imports at 0 and 1."
published: 2026-12-02
updated: 2026-12-02
tool: check
sources:
  - "https://docs.blender.org/manual/en/latest/files/import_export/fbx_legacy.html"
  - "https://projects.blender.org/blender/blender/raw/branch/main/scripts/addons_core/io_scene_fbx/__init__.py"
  - "https://docs.blender.org/manual/en/latest/scene_layout/object/editing/apply.html"
  - "https://docs.blender.org/manual/en/latest/scene_layout/scene/properties.html"
  - "https://docs.unity3d.com/6000.0/Documentation/Manual/FBXImporter-Model.html"
---

A Blender FBX that lands in Unity with -90 on X, or with a scale of 100 or 0.01, is not broken. Blender is Z-up, Unity is Y-up, and with default settings Blender's FBX exporter writes the axis fix and the unit scale onto each object's transform instead of into the mesh. Apply rotation and scale in Blender, then export with **Apply Scalings: FBX All**, Forward -Z, Up Y, and either **Apply Transform** in Blender or **Bake Axis Conversion** in Unity. The root then imports at rotation 0 and scale 1.

## Why it happens

### The rotation

Blender's manual puts it simply: Blender uses Y Forward, Z Up. Unity uses Y as up. The FBX exporter converts between them, and its defaults are already right for Unity: Forward **-Z Forward**, Up **Y Up**.

The issue is where the conversion goes. **Use Space Transform** is on by default, and its tooltip says it applies the global space transform to the object rotations. **Apply Transform** is off by default. So the exporter keeps the mesh in Blender's orientation and puts a rotation of about -90 on X on the object to stand it up.

It looks fine until you touch it. Set the rotation to 0 in Unity and the model lies on its back. Rotate it in code and the numbers are off by 90 degrees.

### The scale

The scale setting is **Apply Scalings**. Its default, **All Local**, is described in the exporter as "apply custom scaling and units scaling to each object transformation, FBX scale remains at 1.0". The unit conversion is pushed into every object's scale. Unity's **Convert Units** then converts the file's units to its own, compensating the other way. That is how you end up with 100 on one level of the hierarchy and 0.01 on another.

A third cause is plain unapplied transforms in Blender. A model imported from elsewhere often carries a rotation or a 0.01 scale on the object itself. The exporter writes that out as it is.

## The fix in Blender

This works in Blender 4.x and 5.x. The FBX exporter is the same add-on in both. In 5.x the manual lists it as "FBX (Legacy)" because only the importer was rewritten. The export menu is still File > Export > FBX (.fbx).

1. In Object Mode, select your objects and run **Object > Apply > Rotation & Scale** (Ctrl+A). In the sidebar (N), Rotation should read 0, 0, 0 and Scale 1, 1, 1. If an object had a negative scale, leave **Corrective Flip Normals** on in the Adjust Last Operation panel so the faces don't turn inside out. With a rig, apply transforms before rigging and animating; Blender's manual recommends it and warns that applying them to an armature does not change pose locations, animation curves or constraints.
2. Open **File > Export > FBX (.fbx)**.
3. Under **Include > Limit to**, tick **Selected Objects** if you only want the selection, and pick your Object Types (usually Mesh, plus Armature for characters).
4. Under **Transform**, set:
   - **Scale**: 1.00
   - **Apply Scalings**: **FBX All**. Its tooltip: "apply custom scaling and units scaling to FBX scale". Nothing lands on the object transforms.
   - **Forward**: -Z Forward
   - **Up**: Y Up
   - **Apply Unit**: on (the default)
   - **Use Space Transform**: on (the default)
   - **Apply Transform**: on for static meshes. It bakes the axis conversion into the mesh data, so the object needs no rotation. The option has a warning icon next to it. The exporter calls it experimental and "known to be broken with armatures/animations". For rigged or animated models, leave it off and use Unity's Bake Axis Conversion below.
5. Under **Geometry**, keep **Apply Modifiers** on.
6. Under **Armature**, turn off **Add Leaf Bones**. It appends an extra bone to the end of every chain, which you don't want in a game rig.
7. Export.

## The fix in Unity

Settings are per model. The field names below are from the Unity 6 manual.

1. Select the FBX in the Project window. The Inspector shows its Import Settings.
2. On the **Model** tab, in the Scene section:
   - **Scale Factor**: 1. Unity's manual notes its physics expects 1 m in the game world to be 1 unit in the imported file.
   - **Convert Units**: on. It converts the scale defined in the file to Unity's scale.
   - **Bake Axis Conversion**: on if you did not tick Apply Transform in Blender. It bakes the axis conversion into the asset data (vertices and animation) instead of compensating with the root Transform.
3. Click **Apply**.

If you rely on Bake Axis Conversion, you can export the rig from Blender with Apply Transform off and still get a clean root.

## How to check it worked

1. Drag the model into a scene. Select the root and read its Transform: Rotation 0, 0, 0 and Scale 1, 1, 1.
2. Expand the hierarchy and check the children too. A child with 100 or -90 means one object was missed in the apply step.
3. Check the size. Create a default Cube (1 x 1 x 1 m) next to the model. A 2 m door should be about two cubes tall. Before Unity, you can also read the size in metres in the checker above. If the checker says 2 m and Unity says 200 m, the problem is in the import settings, not the file.
4. If the model faces the wrong way, turn it in Blender, apply rotation again and re-export. Don't rotate it in Unity; the rotation will follow the asset into every prefab.

If you also send the same models to Roblox, note that Roblox reads scale differently. See [Roblox studs to meters](../roblox-studs-to-meters/). For why FBX is the right format for Unity at all, see [OBJ vs FBX vs glTF](../obj-vs-fbx-vs-glb/).

## FAQ

### Can't I just rotate it back in Unity?

You can wrap it in an empty parent and rotate the child, and many people do. But the -90 is still in the asset. Every prefab, script and animation that touches that object has to know about it. Fixing it at export takes one checkbox.

### Will Apply Transform break my character?

It can. The exporter's own tooltip warns that it is known to be broken with armatures and animations. Use it for props and level pieces. For characters, export with it off and tick Bake Axis Conversion in Unity.

### Should I change Blender's Unit Scale to 0.01?

Not for Unity. Blender's metric default is 1 unit = 1 m, and Unity also works in metres. Leave Scene Properties > Units > Unit Scale at 1.0 and let FBX All carry the units. The 0.01 trick you see in tutorials comes from other pipelines, Roblox among them.
