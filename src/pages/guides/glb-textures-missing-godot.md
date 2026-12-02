---
layout: ../../layouts/Guide.astro
title: "Blender GLB Textures Missing in Godot: How to Fix It"
description: "Godot only gets what Blender's glTF exporter writes: Image Texture nodes wired into a Principled BSDF. Bake anything procedural, export .glb, reimport."
published: 2026-12-02
updated: 2026-12-02
tool: check
sources:
  - "https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html"
  - "https://docs.blender.org/manual/en/latest/render/cycles/baking.html"
  - "https://docs.blender.org/manual/en/latest/render/eevee/material_settings.html"
  - "https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html"
  - "https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/import_configuration.html"
  - "https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/advanced_import_settings.html"
  - "https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html"
---

When a Blender model shows up grey or flat in Godot, the textures almost never got lost in Godot. They were never written into the GLB. Blender's glTF exporter only understands a Principled BSDF with Image Texture nodes plugged into its inputs; procedural nodes, color ramps and mix chains are dropped. Rewire or bake the material in Blender, export a .glb, and check that Godot's import settings are not discarding textures.

## Why it happens

glTF has its own material model. It is metal/rough PBR with six channels: base color, metallic, roughness, baked ambient occlusion, a tangent-space normal map and emissive. Blender's materials are node graphs that can do far more. The exporter has to translate one into the other, and it only translates what it recognizes.

Here is what goes wrong, roughly in the order we see it.

**The texture is not an Image Texture node.** The exporter looks for the Base Color input on a Principled BSDF. If an Image Texture node is connected, that image becomes the glTF base color. If not, it uses the color swatch on the node. A Noise Texture, a Color Ramp or a Mix node in between means Godot gets a flat color.

**Metallic and roughness are wired the wrong way.** glTF stores both in one image: roughness in the green channel, metallic in the blue channel. If your images are connected some other way, the Blender manual says the add-on may try to adapt them during export. When that goes wrong, models come out too shiny, too dull or oddly metallic.

**The file set is incomplete.** "glTF Separate" writes a .gltf, a .bin and loose texture files. Copy only the .gltf into your project and the textures are gone. A .glb packs mesh and images into one file.

**An export setting removed them.** Under Data > Material, **Materials** set to Placeholder or No Export drops the materials. **Images** set to None exports materials without textures.

**Godot was told to discard them.** In the Import dock, the glTF section has **Embedded Texture Handling**. "Discard All Textures" imports none on purpose.

**Your edits vanish on reimport.** Change a material inside the imported scene and the next reimport replaces it. Materials have to be extracted before you edit them.

## The fix, step by step

This is for Blender 4.x or 5.x and Godot 4.x. The Godot pages we checked are for 4.7.

### In Blender

1. Open the Shader Editor for each material. The chain should be Principled BSDF into Material Output, with nothing else in between.
2. Connect your color image with an Image Texture node straight into **Base Color**.
3. For roughness and metallic, use one image. Split its channels with a Separate Color node (the glTF manual still calls it Separate RGB, its older name). Connect **G** to Roughness and **B** to Metallic. Set that Image Texture node's **Color Space** to **Non-Color**. The exporter recognizes this layout and copies the image as it is.
4. For a normal map, connect the Image Texture (Color Space: Non-Color) to a **Normal Map** node's Color input, and its Normal output to the Principled BSDF's Normal. Leave the Normal Map node on Tangent Space. glTF supports nothing else.
5. If the look comes from procedural nodes, bake it to an image first. Add an Image Texture node with a new blank image to the material and keep it selected; that active node is the bake target. Switch the render engine to Cycles, open **Render Properties > Bake**, set Bake Type to **Diffuse**, and under Influence keep only **Color** ticked. Bake, save the image, and wire it into Base Color in place of the procedural nodes.
6. For solid objects, open **Material Properties > Settings** and tick **Backface Culling** (Camera). The exporter uses the inverse of this checkbox as glTF's double-sided flag. Blender leaves it off by default, so Godot imports every material as double-sided otherwise.
7. Export with **File > Export > glTF 2.0 (.glb/.gltf)**. Set **Format** to **glTF Binary (.glb)**. Under Data > Material, keep **Materials** on Export and **Images** on Automatic or PNG. Under Data > Mesh, keep **UVs**, **Normals** and **Apply Modifiers** on.

### In Godot

1. Copy the .glb into your project folder. Godot imports it when the editor window gets focus.
2. Select it in the FileSystem dock. In the Import dock, under glTF, set **Embedded Texture Handling** to **Extract Textures**. That writes the images out as files, which gives smaller scene files and lets you change each image's import settings. Click **Reimport**.
3. If you want to edit a material in Godot, double-click the .glb to open **Advanced Import Settings**. In the top-left corner, choose **Actions… > Extract Materials** and pick a folder. Godot saves each material as a .tres file and points the scene at it.
4. Edit the extracted .tres files, not the materials inside the scene. Godot does not overwrite extracted materials on reimport. If you rename a material in Blender, the link breaks, and you reconnect it in the Materials tab of the same dialog.
5. For leaves, hair cards and other thin planes, open the material and set **Cull Mode** to **Disabled**. Keep Back, the default, for everything else. Godot's docs note that rendering back faces you never see costs performance.

You can also skip the export and drop the .blend file into Godot. It calls Blender's glTF exporter for you, so the same material rules apply. It needs Blender installed on every machine that opens the project.

## How to check it worked

Before Godot, run the .glb through the checker above. It lists the materials and the texture sizes inside the file. If it shows materials but no textures, the problem is in the Blender export, not in Godot.

A second check is to import the .glb back into Blender with **File > Import > glTF 2.0**. The importer rebuilds a node tree from what is in the file. If the base color image is missing there, it was never exported.

In Godot, select the MeshInstance3D, open the surface material and look at the Albedo texture slot. Then look at the model under a light. If it looks wet or chrome when it should be matte, the roughness and metallic channels are swapped or the image is not set to Non-Color.

If parts of the mesh are see-through from one side, that is a normals problem rather than a texture one. See [black patches and see-through faces after export](../flipped-normals-black-patches/). For choosing a format in the first place, see [OBJ vs FBX vs glTF](../obj-vs-fbx-vs-glb/).

## FAQ

### Should I use .glb or .gltf for Godot?

Use .glb unless you need the files separate. Godot's docs call it the smaller option, and the textures travel inside it. Use .gltf Separate only if you want text files for version control or need the texture files on their own.

### My emissive texture is missing. Why?

Godot's docs note that Blender versions older than 3.2 do not export emissive textures to glTF. On current versions, connect the image to the Principled BSDF's Emission input.

### Do I have to extract materials again after I change the model?

No. Extracted materials stay linked by name across reimports. You only fix the link if a material's name changes in Blender.
