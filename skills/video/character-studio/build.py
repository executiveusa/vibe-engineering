"""Procedural feline rig. Blender 4.3+, factory-startup only."""

import bpy as B, math as M, pathlib, sys, json, re
from mathutils import Vector
from math import pi, sin, cos

cfg, out = sys.argv[sys.argv.index("--") + 1 :]
P = json.loads(pathlib.Path(cfg).read_text())
name = P["name"]
if not re.fullmatch("[a-zA-Z][a-zA-Z0-9_-]{0,48}", name):
    raise ValueError("invalid asset name")
out = pathlib.Path(out).resolve()
out.mkdir(parents=True, exist_ok=True)
if any(out.iterdir()):
    raise ValueError("output must be empty")
if not B.app.background:
    raise RuntimeError("use a fresh background process")


def make(mode):
    B.ops.wm.read_factory_settings(use_empty=True)
    sc = B.context.scene
    sc.render.fps = 24
    sc.frame_end = 121
    upright = mode == "boxer"
    mats = {}
    for key, color in P["colors"].items():
        m = B.data.materials.new(key)
        m.use_nodes = True
        rgb = [(int(color[i : i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)] + [1]
        m.diffuse_color = rgb
        bs = m.node_tree.nodes.get("Principled BSDF")
        bs.inputs["Base Color"].default_value = rgb
        bs.inputs["Roughness"].default_value = (
            0.16 if key in ["ink", "left", "right"] else 0.57
        )
        if key == "shine":
            bs.inputs["Emission Color"].default_value = rgb
            bs.inputs["Emission Strength"].default_value = 1.8
        mats[key] = m
    B.ops.object.armature_add(enter_editmode=True)
    rig = B.context.object
    rig.name = name + "_" + mode
    bones = rig.data.edit_bones
    bones.remove(bones[0])

    def bone(k, pos, end, parent=None):
        b = bones.new(k)
        b.head = pos
        b.tail = end
        if parent:
            b.parent = bones[parent]

    y = 0 if upright else -0.93
    z = 2.75 if upright else 1.74

    def H(x, a, h):
        return (x, y + a, z + h)

    bone("Root", (0, 0, 0), (0, 0, 0.3))
    bone("Chest", (0, 0, 0.73), (0, 0, 1.7), "Root")
    bone("Head", H(0, 0, -0.74), H(0, 0, 0.5), "Chest")
    for i in [-1, 1]:
        k = str(i)
        bone("Ear" + k, H(0.65 * i, 0, 0.54), H(0.65 * i, 0, 1.16), "Head")
        bone("Blink" + k, H(0.4 * i, -0.81, 0), H(0.4 * i, -0.81, 0.25), "Head")
        bone("Look" + k, H(0.4 * i, -0.82, 0), H(0.4 * i, -0.82, 0.25), "Blink" + k)
        x = 0.45 * i
        sy = -0.04 if upright else -0.54
        sh = (x, sy, 1.88 if upright else 1.13)
        elbow = (0.77 * i if upright else x, sy - 0.06, 1.44 if upright else 0.62)
        paw = (
            0.68 * i if upright else x,
            -0.95 if upright else -0.65,
            1.91 if upright else 0.17,
        )
        hip = (0.3 * i, 0.01 if upright else 0.55, 0.96)
        knee = (0.4 * i, hip[1] - 0.14, 0.55)
        foot = (0.44 * i, hip[1], 0.15)
        for key, a, b, parent in [
            ("Arm", sh, elbow, "Chest"),
            ("Forearm", elbow, paw, "Arm" + k),
            ("Paw", paw, Vector(paw) + Vector((0, 0, 0.2)), "Forearm" + k),
            ("Thigh", hip, knee, "Root"),
            ("Shin", knee, foot, "Thigh" + k),
            ("Foot", foot, Vector(foot) + Vector((0, 0, 0.2)), "Shin" + k),
        ]:
            bone(key + k, a, b, parent)
    tail = [
        (0.05, 0.3, 0.96),
        (0.58, 0.61, 0.82),
        (1.08, 0.79, 0.88),
        (1.32, 0.87, 1.2),
        (1.36, 0.91, 1.59),
        (1.19, 0.88, 1.81),
    ]
    for j, (a, b) in enumerate(zip(tail, tail[1:])):
        bone("Tail" + str(j), a, b, "Root" if not j else "Tail" + str(j - 1))
    B.ops.object.mode_set(mode="OBJECT")
    items = []

    def bind(o, k, col):
        o.data.materials.append(mats[col])
        for f in o.data.polygons:
            f.use_smooth = True
        g = o.vertex_groups.new(name=k)
        g.add(list(range(len(o.data.vertices))), 1, "REPLACE")
        items.append(o)

    def ball(k, pos, size, col, rot=(0, 0, 0), label=None):
        B.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=pos)
        o = B.context.object
        o.name = label or k
        o.scale = size
        o.rotation_euler = rot
        bind(o, k, col)
        return o

    def rod(k, a, b, r, col):
        a, b = Vector(a), Vector(b)
        d = b - a
        return ball(
            k,
            (a + b) * 0.5,
            (r, r, d.length * 0.55 + r * 0.5),
            col,
            d.to_track_quat("Z", "Y").to_euler(),
        )

    def limb(k, r, col):
        b = rig.data.bones[k]
        rod(k, b.head_local, b.tail_local, r, col)

    ball(
        "Chest",
        (0, 0, 1.42 if upright else 1.03),
        (0.62, 0.52, 0.83) if upright else (0.57, 0.95, 0.54),
        "cream",
    )
    ball(
        "Chest",
        (0, 0.29, 1.54 if upright else 1.3),
        (0.44, 0.28, 0.53) if upright else (0.42, 0.54, 0.3),
        "ginger",
    )
    ball("Head", H(0, 0, 0), (1.03, 0.89, 0.90), "cream")
    ball("Head", H(0, 0.015, 0.27), (1.055, 0.911, 0.75), "ginger")
    ball("Head", H(0, -0.799, 0.25), (0.14, 0.127, 0.48), "cream")
    for i in [-1, 1]:
        k = str(i)
        ear = "Ear" + k
        # Concave silhouette at the outer edge of the selected ear.
        outline = [(0.31, 0.61), (0.91, 0.43), (1.02, 0.86)]
        if i == P.get("nick", 1):
            outline += [(0.86, 0.94), (1.025, 1.03)]
        outline += [(1.0, 1.30), (0.91, 1.34), (0.54, 1.04)]
        for inset in [False, True]:
            pts = [
                (
                    0.74 + (a - 0.74) * (0.62 if inset else 1),
                    0.82 + (h - 0.82) * (0.68 if inset else 1),
                )
                for a, h in outline
            ]
            verts = [
                H(a * i, d, h)
                for d in ((-0.255, -0.24) if inset else (-0.203, 0.15))
                for a, h in pts
            ]
            n = len(pts)
            faces = [list(range(n)), list(range(n, 2 * n))[::-1]] + [
                [j, (j + 1) % n, (j + 1) % n + n, j + n] for j in range(n)
            ]
            mesh = B.data.meshes.new("Pinna")
            mesh.from_pydata(verts, [], [f if i == 1 else f[::-1] for f in faces])
            o = B.data.objects.new("Pinna", mesh)
            sc.collection.objects.link(o)
            mod = o.modifiers.new("Soft edge", "BEVEL")
            mod.width = 0.006 if inset else 0.055
            mod.segments = 4
            B.context.view_layer.objects.active = o
            B.ops.object.modifier_apply(modifier=mod.name)
            bind(o, ear, "pink" if inset else "ginger")
        ball("Head", H(0.52 * i, -0.45, -0.28), (0.48, 0.37, 0.375), "cream")
        eye = "Blink" + k
        for dep, w, h, col in [
            (-0.805, 0.332, 0.364, "ink"),
            (-0.842, 0.312, 0.338, "shine"),
            (-0.904, 0.263, 0.297, "left" if i < 0 else "right"),
            (-0.946, 0.175, 0.254, "ink"),
        ]:
            ball(
                "Look" + k if col == "ink" and w < 0.2 else eye,
                H(0.397 * i, dep, 0.012),
                (w, 0.13, h),
                col,
            )
        for dx, hh, r in [(-0.068, 0.153, 0.064), (0.085, 0.087, 0.026)]:
            ball("Look" + k, H(0.397 * i + dx, -1.065, hh), (r, 0.023, r), "shine")
        ball(
            "Head",
            H(0.422 * i, -0.763, 0.407),
            (0.213, 0.062, 0.048),
            "cocoa",
            (0, -0.19 * i if upright else 0.18 * i, 0),
        )
        ball("Head", H(0.229 * i, -0.854, -0.335), (0.31, 0.231, 0.217), "cream")
        for j in range(3):
            rod(
                "Head",
                H(0.381 * i, -1.05, -0.32 - 0.056 * j),
                H((1.02 - 0.06 * j) * i, -1.02, -0.29 - 0.115 * j),
                0.009,
                "cocoa",
            )
            ball(
                "Head",
                H((0.376 + 0.044 * j) * i, -1.03, -0.31 - j * 0.039),
                (0.021, 0.024, 0.021),
                "cocoa",
            )
        for j in range(2):
            ball(
                "Head",
                H(0.86 * i, -0.495, 0.09 + 0.16 * j),
                (0.135, 0.055, 0.04),
                "stripe",
                (0, -0.42 * i, 0.59 * i),
            )
        ball(
            "Head",
            H(0.237 * i, -0.639, 0.669),
            (0.066, 0.057, 0.186),
            "stripe",
            (0, 0.27 * i, 0),
        )
        for b, r in [
            ("Arm", 0.182),
            ("Forearm", 0.166),
            ("Thigh", 0.237),
            ("Shin", 0.182),
        ]:
            limb(b + k, r, "cream")
        for b in ["Foot", "Paw"]:
            v = rig.data.bones[b + k].head_local
            glove = upright and b == "Paw"
            ball(
                b + k,
                v + Vector((0, -0.082, 0)),
                (0.305, 0.304, 0.324) if glove else (0.216, 0.28, 0.164),
                "red" if glove else "cream",
            )
            if glove:
                ball(
                    b + k,
                    v + Vector((-0.21 * i, -0.06, -0.1)),
                    (0.15, 0.17, 0.17),
                    "red",
                )
                ball(b + k, v + Vector((0, 0.17, -0.13)), (0.25, 0.132, 0.204), "gold")
            else:
                for j in [-1, 0, 1]:
                    ball(
                        b + k,
                        v + Vector((0.112 * j, -0.277, 0)),
                        (0.095, 0.10, 0.11),
                        "cream",
                    )
    ball("Head", H(0, -0.967, -0.52), (0.126, 0.047, 0.087), "cocoa")
    ball("Head", H(0, -1.06, -0.25), (0.138, 0.084, 0.085), "pink")
    for j in range(5):
        key = "Tail" + str(j)
        limb(key, 0.139, "cream" if j == 4 else ("stripe" if j % 2 else "ginger"))
        ball(key, tail[j], (0.144,) * 3, "ginger")
    if upright:
        ball("Root", (0, 0, 1.02), (0.65, 0.568, 0.361), "red")
        ball("Root", (0, 0, 1.19), (0.655, 0.569, 0.13), "gold")
        ball("Root", (0, -0.55, 1.16), (0.175, 0.065, 0.175), "gold")
    B.ops.object.select_all(action="DESELECT")
    for o in items:
        o.select_set(True)
    B.context.view_layer.objects.active = items[0]
    B.ops.object.join()
    body = B.context.object
    body.name = "Character"
    B.ops.object.transform_apply(location=True, rotation=True, scale=True)
    body.parent = rig
    body.modifiers.new("Rig", "ARMATURE").object = rig
    rig.show_in_front = True
    rig.data.display_type = "STICK"
    pose = rig.pose.bones

    def key(k, f, rot=(0, 0, 0), scale=(1, 1, 1)):
        b = pose[k]
        b.rotation_mode = "XYZ"
        b.rotation_euler = rot
        b.scale = scale
        for attr in ["rotation_euler", "scale"]:
            b.keyframe_insert(attr, frame=f)

    for f in range(1, 122, 5):
        r = (f - 1) * pi / 60
        breath = sin(2 * r)
        key(
            "Chest",
            f,
            (0.018 * breath, 0, 0),
            (1 + 0.017 * breath, 1 + 0.023 * breath, 1 + 0.02 * breath),
        )
        key("Head", f, (0.035 * breath, 0.16 * sin(r), 0.042 * sin(2 * r)))
        for j in range(5):
            key(
                "Tail" + str(j),
                f,
                (
                    0.048 * sin(r * 2 - j * 0.39),
                    0.04 * cos(r),
                    0.063 * sin(r - j * 0.28),
                ),
            )
        for i in [-1, 1]:
            key(
                "Ear" + str(i),
                f,
                (0.21 * max(0, cos(r * 3 + i)) ** 12, 0.04 * sin(r), 0),
            )
            key("Look" + str(i), f, (0, 0, 0))
            for part in ["Arm", "Forearm"]:
                key(part + str(i), f, (0.06 * breath if upright else 0, 0, 0))
    for i in [-1, 1]:
        for f, s in [
            (1, 1),
            (32, 1),
            (34, 0.055),
            (37, 1),
            (81, 1),
            (84, 0.055),
            (88, 1),
            (121, 1),
        ]:
            key("Blink" + str(i), f, scale=(1, s, 1))
    rig.animation_data.action.name = "Guard" if upright else "Alert"
    sc.frame_set(1)
    B.ops.wm.save_as_mainfile(filepath=str(out / (mode + ".blend")))
    B.ops.export_scene.gltf(
        filepath=str(out / (mode + ".glb")),
        export_format="GLB",
        export_animations=True,
        export_force_sampling=True,
    )


for mode in ["cat", "boxer"]:
    make(mode)
