---
layout: ../../layouts/Guide.astro
title: "Roblox Studs to Meters: What Scale to Model at in Blender"
description: "Officially 1 stud = 0.28 m, the figure for physics. A 5-stud avatar reads as a 1.75 m person, so build props at about 0.35 m per stud to look right."
published: 2026-12-02
updated: 2026-12-02
tool: studs
sources:
  - "https://create.roblox.com/docs/en-us/physics/units"
  - "https://create.roblox.com/docs/en-us/art/blender"
  - "https://create.roblox.com/docs/en-us/art/modeling/export-requirements"
  - "https://create.roblox.com/docs/en-us/art/modeling/3d-importer"
  - "https://create.roblox.com/docs/en-us/avatar/character-bodies/specifications"
  - "https://create.roblox.com/docs/en-us/art/modeling/texture-specifications"
  - "https://docs.blender.org/manual/en/latest/scene_layout/scene/properties.html"
  - "https://docs.godotengine.org/en/stable/tutorials/3d/introduction_to_3d.html"
  - "https://docs.unity3d.com/6000.0/Documentation/Manual/FBXImporter-Model.html"
---

Roblox's documentation defines 1 stud as 28 cm, so 1 m is about 3.57 studs. That is the number for physics: speeds, forces, gravity. But a default avatar is about 5 studs tall and reads as an adult of roughly 1.75 m, which works out to 0.35 m per stud. For anything players stand next to, such as doors, chairs and buildings, model at about 0.35 m per stud (1 m ≈ 2.86 studs). Use 0.28 when you convert physics values.

The converter above does both conversions, so you can paste a real size and get studs for either scale.

## Why there are two numbers

The official figure comes from Roblox's units page. It lists 1 stud = 28 cm, 1 RMU (Roblox mass unit) = 21.952 kg and 1 m/s = 3.57 studs/s. It also gives gravity: the Roblox default is 196.2 studs/s², while a realistic 9.8 m/s² would be 35 studs/s². Those are physics conversions. The same page says the engine does not use unit conversions internally, and you may define your own as long as you stay consistent. It recommends the standard units.

The visual figure comes from the avatar. Next to a 5-stud avatar, the 0.28 m stud makes that avatar a 1.4 m person. Everything built at real size around it looks too big. A 2.0 m door at 0.28 m per stud is 7.1 studs tall, and the avatar reaches 70% of its height. In real life a 1.75 m adult reaches about 88% of a 2.0 m door. At 0.35 m per stud the door is 5.7 studs and the proportion is right again.

Avatars also vary. Roblox's character body specifications allow a total body height between 4 and 10 studs. Check against the avatars your game actually uses, and scale your reference to match.

### Which one to use

- **Looks: 0.35 m per stud (1 m ≈ 2.86 studs).** Buildings, rooms, furniture, props, vehicles, anything a player will stand beside.
- **Physics: 0.28 m per stud (1 m ≈ 3.57 studs).** Turning real speeds, forces, masses or gravity into Roblox values, and reading Roblox's own unit tables.

Pick one for the art and keep it for the whole game. Mixing them in one place is how you get a chair that fits and a table that doesn't.

### Common sizes

| Object | Real size | Studs at 0.35 m | Studs at 0.28 m |
|---|---|---|---|
| Adult | 1.75 m tall | 5.0 | 6.25 |
| Door | 2.0 m tall | 5.7 | 7.1 |
| Ceiling | 2.7 m high | 7.7 | 9.6 |
| Table | 0.75 m high | 2.1 | 2.7 |
| Chair seat | 0.45 m high | 1.3 | 1.6 |
| Car | 4.5 m long | 12.9 | 16.1 |

## Setting up Blender for studs

Roblox's own Blender guide sets Blender up so that 1 Blender unit is 1 stud. This is the simplest way to work, and the steps below follow it. They apply to Blender 4.x and 5.x.

1. Open **Properties > Scene > Units**. Set **Unit System** to **None** and **Rotation** to **Degrees**. Leave **Unit Scale** at 1.0. Blender's manual describes "None" as the same as Metric, only without unit names.
2. Add a reference. A box 5 units tall stands in for a default avatar. Better still, export a character from Studio and import it into Blender with Roblox's Studio-to-Blender settings: **Scale** 1, **Forward Axis** Z, **Up Axis** Y.
3. Model with stud values. A door at the visual scale is 5.7 units tall; a table is 2.1.
4. Export FBX with **File > Export > FBX (.fbx)**. Set **Path Mode** to **Copy** and turn on **Embed Textures**. Under Transform, set **Apply Scalings** to **FBX Units Scale** (Roblox's docs call it "FBX Unit Scale"), **Forward** to Z Forward and **Up** to Y Up, and keep every other scale value at 1.0. Under Armature, turn off **Add Leaf Bones**. Roblox's docs note that default FBX settings often make models import much too large. They also note glTF does not need these scaling settings.
5. In Studio, use **File > Import 3D**. In the preview, set **World Forward** to Front and **World Up** to Top under File Transform, and **Scale Unit** to **Stud** under File Geometry. Turn on **Insert Using Scene Position** if you placed the model in Blender on purpose.

### If you already modeled in real metres

Scale the whole model before export. For the visual scale, scale by 2.857 (1 / 0.35); for the physics scale, by 3.571 (1 / 0.28). Then run **Object > Apply > Scale** and export as above.

Studio's importer also has a **Scale Unit** setting for files made in other units. Roblox's docs do not say which metre-to-stud factor it uses, so if you go that way, measure the result after import before you build a level around it.

## Going the other way: Roblox to Godot or Unity

Godot's docs say 1 unit is 1 metre, and its physics is tuned for that. Unity's manual says its physics expects 1 m to be 1 unit. To move a Roblox-scale model to either, multiply studs by the factor it was built at: 0.35 for the visual scale, 0.28 for the physics scale. A 5-stud avatar becomes 1.75 m at 0.35. For the FBX side of Unity, see [Blender FBX rotated -90 or scaled 100 in Unity](../blender-to-unity-rotation-scale/).

## How to check it worked

Before import, open the file in the checker above. It shows the model's size in metres and in studs, so you see at once whether a door came out 5.7 studs or 570.

In Studio, place the model next to a default avatar and select its MeshPart. The **Size** property gives its dimensions in studs. Then play-test and walk up to it. A doorway you have to crouch through or a chair you can't see over the table is a scale problem, and it is cheaper to fix in Blender than to resize parts in Studio one at a time.

Size also affects texture budgets. Roblox's texture guidance ties resolution to stud size, and a large mesh can still hit the triangle cap. See [Roblox mesh over 20,000 triangles](../roblox-mesh-triangle-limit/).

## FAQ

### Is a stud 0.28 m or 0.3 m?

Roblox's units page says 28 cm. Older posts often say "about a foot". The same page uses one stud equals one foot (30.48 cm) as its example of a custom interpretation you could choose, not as the standard.

### How tall is a Roblox avatar in Blender units?

With 1 Blender unit = 1 stud, a default avatar is about 5 units tall. Avatar bodies can be anywhere from 4 to 10 studs under Roblox's body specifications, so measure the ones your game uses.

### Why does my FBX import gigantic in Studio?

Blender's default FBX settings often make models import much too large. Set Apply Scalings to FBX Units Scale and keep every other scale value at 1.0, or export glTF, which Roblox says does not need those scaling settings.
