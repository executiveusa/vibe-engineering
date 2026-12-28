#!/usr/bin/env python3
"""Build a 40 second vertical fight video: dream, fight card, Vegas, fight, knockout, tagline.

Usage: python3 make.py fight.json      (paths in the JSON are relative to it)
       python3 make.py --demo <dir>    (writes placeholder art and a fight.json)
Needs Pillow, numpy and ffmpeg. Draws everything locally; calls no service.
"""
import json
import math
import random
import subprocess
import sys
import wave
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFont

W, H, FPS, SR = 1080, 1920, 24, 44100
WHITE, GOLD, RED, CYAN, ORANGE = (255, 248, 232), (232, 184, 79), (216, 25, 32), (54, 217, 255), (255, 140, 40)
SPRITE_SCALE = 1100  # pixel height a standing fighter is normalised to
FIGHT_START = 18.5

# (time, hero pose, rival pose, hero x, rival x, hit: "g" rival, "f" hero, "KO")
MOVES = [
    (0, "guard", "guard", .30, .73, None), (1.3, "step", "guard", .38, .71, None),
    (1.8, "jab", "guard", .45, .68, "g"), (2.1, "guard", "guard", .30, .73, None),
    (2.55, "guard", "swing", .40, .66, None), (2.9, "duck", "swing", .42, .62, None),
    (3.4, "jab", "guard", .45, .68, "g"), (3.65, "guard", "guard", .34, .72, None),
    (3.9, "jab", "guard", .45, .68, "g"), (4.4, "guard", "guard", .30, .73, None),
    (4.9, "guard", "swing", .40, .66, None), (5.3, "step", "swing", .42, .63, "f"),
    (5.9, "guard", "swing", .38, .68, None), (6.25, "duck", "swing", .42, .62, None),
    (6.8, "guard", "swing", .38, .68, None), (7.1, "duck", "swing", .42, .62, None),
    (7.6, "step", "guard", .38, .71, None), (8.0, "jab", "guard", .45, .68, "g"),
    (8.25, "guard", "guard", .36, .70, None), (8.5, "jab", "guard", .46, .68, "g"),
    (8.75, "guard", "guard", .36, .70, None), (9.0, "jab", "guard", .46, .68, "g"),
    (9.3, "guard", "guard", .32, .72, None), (9.9, "guard", "swing", .40, .66, None),
    (10.25, "duck", "swing", .42, .62, None), (11.1, "jab", "guard", .47, .68, "KO"),
    (11.45, "guard", "down", .30, .74, None),
]


class Video:
    def __init__(self, config_path):
        self.root = Path(config_path).resolve().parent
        self.cfg = json.loads(Path(config_path).read_text(encoding="utf-8"))

    def path(self, value):
        return str(self.root / value)

    @lru_cache(maxsize=None)
    def image(self, value):
        return Image.open(self.path(value)).convert("RGBA")

    @lru_cache(maxsize=None)
    def sprite(self, side, pose, height):
        """Scale every pose by the same factor as that fighter's guard pose."""
        guard = self.image(self.cfg[side]["guard"])
        k = height / (guard.getbbox()[3] - guard.getbbox()[1])
        art = self.image(self.cfg[side][pose])
        art = art.crop(art.getbbox())
        return art.resize((max(1, int(art.width * k)), max(1, int(art.height * k))), Image.LANCZOS)

    @lru_cache(maxsize=None)
    def font(self, size):
        chosen = self.cfg.get("font")
        for name in ([self.path(chosen)] if chosen else []) + ["DejaVuSans-Bold.ttf", "arialbd.ttf"]:
            try:
                return ImageFont.truetype(name, size)
            except OSError:
                pass
        return ImageFont.load_default(size)

    def text(self, frame, value, y, size, color=WHITE):
        draw = ImageDraw.Draw(frame)
        while draw.textlength(value, font=self.font(size)) > W * 0.88 and size > 20:
            size -= 2
        draw.text((W / 2, y), value, font=self.font(size), fill=color, anchor="mm",
                  stroke_width=max(3, size // 18), stroke_fill=(8, 8, 18))

    def caption(self, frame, es, en, color=GOLD, size=100):
        """Spanish large, English under it."""
        self.text(frame, es, 290, size, color)
        self.text(frame, en, 290 + int(size * 0.95), int(size * 0.56))

    def label(self, frame):
        self.text_left(frame, self.cfg.get("disclosure", ""), 36, H - 44, 26)

    def text_left(self, frame, value, x, y, size):
        ImageDraw.Draw(frame).text((x, y), value, font=self.font(size), fill=WHITE,
                                   stroke_width=2, stroke_fill=(8, 8, 18))

    def plate(self, shot, t):
        name = "%s/s%d_%04d.jpg" % (self.cfg["plates"], shot, int(t * FPS) % 96)
        return Image.open(self.path(name)).convert("RGB").resize((W, H), Image.BILINEAR)

    def cover(self, value, zoom=1.0):
        art = self.image(value).convert("RGB")
        k = max(W / art.width, H / art.height) * zoom
        cw, ch = W / k, H / k
        box = ((art.width - cw) / 2, (art.height - ch) / 2, (art.width + cw) / 2, (art.height + ch) / 2)
        return art.resize((W, H), Image.BILINEAR, box=box)

    @lru_cache(maxsize=None)
    def ring_layer(self):
        """Keep the ring and ropes; fade out the sky so the city shows above."""
        ring = self.cover(self.cfg["ring"])
        mask = Image.new("L", (W, H), 255)
        draw = ImageDraw.Draw(mask)
        top, bottom = int(H * 0.545), int(H * 0.60)
        for y in range(bottom):
            draw.line([(0, y), (W, y)], fill=int(255 * max(0, y - top) / (bottom - top)))
        return ring, mask

    def put(self, frame, art, x, base):
        frame.paste(art, (int(x - art.width / 2), int(base - art.height)), art)

    def arena(self, t):
        frame = self.plate(1, t)
        ring, mask = self.ring_layer()
        frame.paste(ring, (0, 0), mask)
        return frame

    def fight(self, t, moves=MOVES):
        i = max(n for n, m in enumerate(moves) if m[0] <= t)
        now, before = moves[i], moves[max(0, i - 1)]
        p = 1 - (1 - min(1, (t - now[0]) / 0.14)) ** 2
        hx = (before[3] + (now[3] - before[3]) * p) * W
        rx = (before[4] + (now[4] - before[4]) * p) * W
        base, bob = int(H * 0.775), abs(math.sin(t * 5.6)) * 20
        frame = self.arena(t)
        shadow = ImageDraw.Draw(frame, "RGBA")
        for x in (hx, rx):
            shadow.ellipse([x - 210, base - 30, x + 210, base + 34], fill=(10, 15, 40, 95))
        self.put(frame, self.sprite("rival", now[2], 760), rx, base - (0 if now[2] == "down" else bob * 0.6))
        self.put(frame, self.sprite("hero", now[1], 760), hx, base - (0 if now[1] == "duck" else bob))
        hit, age = now[5], t - now[0]
        if hit and age < 0.25:
            x = hx + 150 if hit == "f" else rx - 160
            r = (230 if hit == "KO" else 145) * (1 - age * 2)
            points = [(x + math.cos(k * math.pi / 9) * (r if k % 2 == 0 else r * .45),
                       base - 560 + math.sin(k * math.pi / 9) * (r if k % 2 == 0 else r * .45))
                      for k in range(18)]
            ImageDraw.Draw(frame).polygon(points, fill=(255, 200, 40), outline=WHITE)
            amp = (34 if hit == "KO" else 18) * (1 - age / 0.25)
            frame = ImageChops.offset(frame, int(math.sin(t * 90) * amp), int(math.cos(t * 77) * amp))
        self.label(frame)
        return frame

    # Segments ---------------------------------------------------------------
    def dream1(self, t, d):
        frame = self.cover(self.cfg["dream"][0], 1.04 + 0.07 * t / d)
        self.caption(frame, "ESTÁ SOÑANDO…", "Dreaming…", CYAN)
        return frame

    def dream2(self, t, d):
        frame = self.cover(self.cfg["dream"][-1], 1.02 + 0.18 * t / d)
        mix = max(0, min(1, (t - 1.1) / 1.7))
        if mix:
            frame = Image.blend(frame, self.plate(0, t), mix)
        self.caption(frame, "…CON LAS VEGAS", "…about Las Vegas", ORANGE, 110)
        return frame

    def card(self, t, d):
        frame = Image.new("RGB", (W, H), (9, 13, 21))
        draw = ImageDraw.Draw(frame)
        draw.rectangle([0, 0, W // 2, 820], fill=(16, 42, 78))
        draw.rectangle([W // 2, 0, W, 820], fill=(78, 16, 26))
        slide = (1 - min(1, t / 0.9)) ** 3 * 320
        self.put(frame, self.sprite("hero", "guard", 800), 280 - slide, 1430)
        self.put(frame, self.sprite("rival", "guard", 800), 800 + slide, 1430)
        self.text(frame, self.cfg["hero"]["name"], 190, 96)
        self.text(frame, "VS", 330, 80, RED)
        self.text(frame, self.cfg["rival"]["name"], 470, 96)
        self.text(frame, "HOY · TONIGHT  |  VEGAS 2056", 590, 44, GOLD)
        if t > 0.9:
            draw.rectangle([0, 1480, W, 1750], fill=(5, 7, 11))
            self.text(frame, "NOCHE DE PELEA", 1570, 124)
            self.text(frame, "FIGHT NIGHT", 1690, 56, GOLD)
        self.label(frame)
        return frame

    def vegas1(self, t, d):
        frame = self.plate(0, t)
        self.caption(frame, "LAS VEGAS 2056", "The dream city", (255, 95, 168), 110)
        return frame

    def vegas2(self, t, d):
        frame = self.plate(1, t)
        p = 1 - (1 - min(1, t / (d * 0.8))) ** 2
        pose = "step" if p < 0.97 and int(t * 5) % 2 else "guard"
        self.put(frame, self.sprite("hero", pose, int(760 + 180 * p)), -250 + 790 * p, 1780)
        self.caption(frame, "AHÍ VIENE", "Here comes " + self.cfg["hero"]["name"].title(), ORANGE, 110)
        self.label(frame)
        return frame

    def bout(self, t, d):
        frame = self.fight(t)
        if t < 1.3:
            self.caption(frame, "PRIMER ASALTO", "ROUND ONE", RED, 110)
        elif 5.3 <= t < 6.8:
            self.caption(frame, "¡LE PEGARON!", "He got tagged!", CYAN, 104)
        elif 7.6 <= t < 9.8:
            self.caption(frame, "¡AHORA SÍ!", "Here he comes back!", ORANGE, 110)
        elif t >= 11.1:
            self.caption(frame, "¡PUM!", "BOOM!", RED, 170)
        return frame

    def count(self, t, d):
        frame = self.fight(t, [(0, "guard", "down", .24, .76, None)])
        if t < 2.2:
            n = min(10, 1 + int(t / 0.22))
            self.caption(frame, str(n), "count" if n < 10 else "OUT", GOLD, 220)
        else:
            self.caption(frame, "¡NOCAUT!", "KNOCKOUT!", RED, 160)
        return frame

    def win(self, t, d):
        frame = self.arena(t)
        self.put(frame, self.sprite("hero", "win", 980), W / 2, H * 0.79 - abs(math.sin(t * 5.6)) * 40)
        draw, rng = ImageDraw.Draw(frame), random.Random(5)
        for i in range(170):
            x = (rng.random() * W + math.sin(t * 2 + i) * 24) % W
            y = (rng.random() * H + t * (200 + rng.random() * 260)) % H
            draw.rectangle([x, y, x + 11, y + (20 if i % 2 else 10)], fill=[GOLD, CYAN, RED, ORANGE][i % 4])
        self.caption(frame, "¡GANA!", "The winner!", GOLD, 120)
        self.label(frame)
        return frame

    def ending(self, t, d):
        frame = self.plate(2, t).point(lambda v: int(v * 0.75))
        art = self.cover(self.cfg["portrait"], 1.05 + 0.05 * t / d).crop((0, 300, W, 1620)).resize((760, 929))
        ImageDraw.Draw(frame).rectangle([150, 560, 930, 1509], fill=ORANGE)
        frame.paste(art, (160, 570))
        es, en = self.cfg["tagline"]
        self.caption(frame, es, en, ORANGE, 110)
        self.text(frame, self.cfg["hero"]["name"], 1640, 72, GOLD)
        return frame

    def segments(self):
        return [(3.5, self.dream1), (3, self.dream2), (6, self.card), (3, self.vegas1), (3, self.vegas2),
                (12, self.bout), (3, self.count), (2.5, self.win), (4, self.ending)]

    # Sound ------------------------------------------------------------------
    def load_audio(self, value):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", self.path(value), "-ac", "1", "-ar", str(SR),
                              "-f", "f32le", "-"], capture_output=True, check=True).stdout
        return np.frombuffer(raw, np.float32)

    def soundtrack(self, out):
        total = 40 * SR
        mix = np.zeros(total)

        def add(at, signal, gain):
            start = int(at * SR)
            n = min(len(signal), total - start)
            if n > 0:
                mix[start:start + n] += signal[:n] * gain

        def time(seconds):
            return np.arange(int(seconds * SR)) / SR

        if self.cfg.get("music"):
            song = self.load_audio(self.cfg["music"])[:total]
            add(0, song, 0.8 / max(0.01, np.abs(song).max()))
        else:  # original synth beat, written here, nothing sampled
            t = time(0.35)
            kick = np.sin(2 * np.pi * (46 * t + 70 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 10)
            beat = 60 / 107.67
            for i in range(int(40 / beat)):
                add(i * beat, kick, 0.45)
                t = time(beat * 0.9)
                note = 55 * 2 ** ([0, 0, -4, -2][(i // 4) % 4] / 12)
                add(i * beat, np.sin(2 * np.pi * note * t) * np.exp(-t * 4), 0.3)
        t = time(0.3)
        punch = np.sin(2 * np.pi * (60 * t + 110 * (1 - np.exp(-t * 40)) / 40)) * np.exp(-t * 14)
        t = time(1.6)
        bell = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k)
                   for f, a, k in [(880, 1, 2.6), (1320, .6, 3.5), (2217, .4, 4.5)]) / 2
        for move in MOVES:
            if move[5]:
                add(FIGHT_START + move[0], punch, 1.0 if move[5] == "KO" else 0.7)
        for at in (6.55, FIGHT_START, 30.0, 30.35):
            add(at, bell, 0.35)
        if self.cfg.get("voice"):
            voice = self.load_audio(self.cfg["voice"])
            start = int(36.02 * SR)
            mix[start:] *= 0.3
            add(36.02, voice, 0.9 / max(0.01, np.abs(voice).max()))
        mix = np.clip(mix * 0.85, -0.95, 0.95)
        with wave.open(str(out), "wb") as handle:
            handle.setnchannels(1)
            handle.setsampwidth(2)
            handle.setframerate(SR)
            handle.writeframes((mix * 32767).astype(np.int16).tobytes())

    def render(self):
        out = self.root / self.cfg["out"]
        audio = out.with_suffix(".wav")
        self.soundtrack(audio)
        encoder = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
             "-r", str(FPS), "-i", "-", "-i", str(audio), "-c:v", "libx264", "-preset", "veryfast",
             "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags",
             "+faststart", str(out)], stdin=subprocess.PIPE)
        for seconds, segment in self.segments():
            for k in range(int(seconds * FPS)):
                encoder.stdin.write(segment(k / FPS, seconds).convert("RGB").tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise SystemExit("ffmpeg failed")
        audio.unlink()
        print("wrote", out)


def demo(folder):
    """Flat placeholder shapes, so the recipe can be tested without any private art."""
    folder = Path(folder)
    art = folder / "art"
    art.mkdir(parents=True, exist_ok=True)
    cfg = json.loads((Path(__file__).parent / "fight.example.json").read_text(encoding="utf-8"))
    for side, color in (("hero", (255, 150, 40)), ("rival", (70, 160, 90))):
        for pose, value in cfg[side].items():
            if pose == "name":
                continue
            im = Image.new("RGBA", (600, 800), (0, 0, 0, 0))
            d = ImageDraw.Draw(im)
            top = 420 if pose in ("duck", "down") else 200
            d.ellipse([200, top - 180, 400, top + 20], fill=color)
            d.rounded_rectangle([180, top, 420, 790], 80, fill=color)
            reach = 560 if pose in ("jab", "swing") else 430
            d.ellipse([reach - 90, top + 30, reach + 30, top + 150], fill=(216, 25, 32))
            im.save(folder / value)
    ring = Image.new("RGB", (W, H), (40, 60, 150))
    d = ImageDraw.Draw(ring)
    for y in (1150, 1240, 1330):
        d.rectangle([0, y, W, y + 14], fill=(235, 235, 245))
    d.rectangle([0, 1380, W, H], fill=(190, 200, 225))
    ring.save(folder / cfg["ring"])
    for name, color in zip(cfg["dream"] + [cfg["portrait"]], [(90, 90, 130), (130, 90, 110), (200, 150, 90)]):
        Image.new("RGB", (W, H), color).save(folder / name)
    (folder / "fight.json").write_text(json.dumps(cfg, indent=2), encoding="utf-8")
    print("demo written to", folder)


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--demo":
        demo(sys.argv[2])
    elif len(sys.argv) == 2:
        Video(sys.argv[1]).render()
    else:
        raise SystemExit(__doc__)
