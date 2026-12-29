"""Reload one exported GLB in a background factory session, validate it, render a proof."""

import bpy as B, pathlib, sys, math
from mathutils import Vector

src, dst, *args = sys.argv[sys.argv.index("--") + 1 :]
if not B.app.background or pathlib.Path(dst).exists():
    raise RuntimeError("use background mode and a fresh path")
B.ops.wm.read_factory_settings(use_empty=True)
B.ops.import_scene.gltf(filepath=src)
sc = B.context.scene
(rig,) = [o for o in sc.objects if o.type == "ARMATURE"]
(mesh,) = [o for o in sc.objects if o.type == "MESH" and len(o.vertex_groups) > 0]
assert any(m.type == "ARMATURE" and m.object == rig for m in mesh.modifiers)
assert all(v.groups for v in mesh.data.vertices)
assert {"Head", "Tail4", "Paw1", "Blink-1", "Ear1"} <= set(rig.pose.bones.keys())
assert rig.animation_data and rig.animation_data.action


def sample(frame):
    sc.frame_set(frame)
    return rig.pose.bones["Head"].matrix.copy()


assert sample(1) != sample(31)
sc.frame_set(int(args[1]) if len(args) > 1 else 1)
print(
    "ROUNDTRIP PASS",
    len(rig.data.bones),
    len(mesh.data.vertices),
    rig.animation_data.action.name,
)
sc.render.engine = "CYCLES"
sc.cycles.samples = 5
sc.cycles.max_bounces = 3
sc.cycles.use_denoising = False
sc.render.resolution_percentage = 100
sc.render.resolution_x = sc.render.resolution_y = int(args[2]) if len(args) > 2 else 540
sc.world = B.data.worlds.new("Night")
sc.world.color = (0.08, 0.12, 0.15)
B.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -0.025))
mat = B.data.materials.new("Blue stage")
mat.diffuse_color = (0.008, 0.052, 0.065, 1)
B.context.object.data.materials.append(mat)
B.ops.object.camera_add()
cam = B.context.object
sc.camera = cam
box = "boxer" in pathlib.Path(src).stem
a = math.radians(float(args[0]) if args else 0)
cam.location = (9 * math.sin(a), -9 * math.cos(a), 3.3)
target = Vector((0, -0.14, 1.96 if box else 1.51))
cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.type = "ORTHO"
cam.data.ortho_scale = 4.65 if box else 4.05
for pos, col, energy, size in [
    ((-4, -4, 7), (1, 0.78, 0.54), 650, 4),
    ((4, -4, 3), (0.53, 0.79, 1), 360, 4),
    ((1, 3, 5), (1, 0.52, 0.19), 850, 3),
]:
    B.ops.object.light_add(type="AREA", location=pos)
    lamp = B.context.object
    lamp.data.energy = energy
    lamp.data.color = col
    lamp.data.shape = "DISK"
    lamp.data.size = size
    lamp.rotation_euler = (target - lamp.location).to_track_quat("-Z", "Y").to_euler()
sc.render.filepath = dst
B.ops.render.render(write_still=True)
