#!/usr/bin/env python3
"""
Kesar 2027 — Pure Black Countdown to Midnight Celebration (Pure Python)

Before 12:00 (January 1, 2027 00:00:00):
    Pure black screen with ONLY the live countdown timer.

At exactly 12:00:00:
    All effects burst open automatically — fireworks, confetti & marigold
    petal cannons, glowing sky lanterns, twinkling stars, and the
    Happy New Year, 2027 message.

Run with:
    python kesar_2027.py
"""

from __future__ import annotations

import datetime as dt
import math
import random
import tkinter as tk
from typing import Dict, List, Tuple

PALETTES: Dict[str, Dict[str, object]] = {
    "kesar": {
        "label": "Kesar",
        "accent": "#FF9933",
        "bright": "#FFD166",
        "colors": ["#FF9933", "#FFB703", "#FFD166", "#FFF3D1", "#F97316", "#FB7185"],
        "lantern": "#FFD98A",
    },
    "peacock": {
        "label": "Peacock",
        "accent": "#22D3EE",
        "bright": "#A5F3FC",
        "colors": ["#22D3EE", "#38BDF8", "#34D399", "#FFD166", "#E0F2FE", "#818CF8"],
        "lantern": "#A5F3FC",
    },
    "rose": {
        "label": "Rose",
        "accent": "#FB7185",
        "bright": "#FDA4AF",
        "colors": ["#FB7185", "#F43F5E", "#FDE047", "#FFF1F2", "#FF9933", "#E879F9"],
        "lantern": "#FECDD3",
    },
    "emerald": {
        "label": "Emerald",
        "accent": "#34D399",
        "bright": "#FDE68A",
        "colors": ["#34D399", "#10B981", "#FDE68A", "#FF9933", "#ECFDF5", "#22D3EE"],
        "lantern": "#A7F3D0",
    },
}

PALETTE_ORDER = ["kesar", "peacock", "rose", "emerald"]
TARGET_TIME = dt.datetime(2027, 1, 1, 0, 0, 0)
SKY_BG = "#08060E"


def hex_fade(color: str, factor: float) -> str:
    f = max(0.0, min(1.0, factor))
    r1, g1, b1 = int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16)
    r0, g0, b0 = int(SKY_BG[1:3], 16), int(SKY_BG[3:5], 16), int(SKY_BG[5:7], 16)
    return (
        f"#{int(r0 + (r1 - r0) * f):02x}"
        f"{int(g0 + (g1 - g0) * f):02x}"
        f"{int(b0 + (b1 - b0) * f):02x}"
    )


class MidnightCelebrationApp:
    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        self.root.title("2027")
        self.root.geometry("1200x720")
        self.root.minsize(640, 420)
        self.root.configure(bg="#000000")

        self.palette_id = "kesar"
        self.celebrating = dt.datetime.now() >= TARGET_TIME
        self.frame_count = 0
        self.width = 1200
        self.height = 720

        self.stars: List[Tuple[float, float, float, float]] = []
        self.rockets: List[dict] = []
        self.sparks: List[dict] = []
        self.confetti: List[dict] = []
        self.lanterns: List[dict] = []
        self.bar: tk.Frame | None = None
        self.palette_buttons: Dict[str, tk.Button] = {}

        self.canvas = tk.Canvas(root, bg="#000000", highlightthickness=0)
        self.canvas.pack(fill=tk.BOTH, expand=True)

        self.canvas.bind("<Configure>", self._on_resize)
        self.canvas.bind("<Button-1>", self._on_click)
        self.root.bind("<Escape>", lambda _e: self.root.destroy())

        if self.celebrating:
            self._start_celebration()

        self.root.after(18, self._tick)

    def _on_resize(self, event: tk.Event) -> None:
        if event.width > 50 and event.height > 50:
            self.width = event.width
            self.height = event.height

    def _on_click(self, event: tk.Event) -> None:
        if self.celebrating and event.y < self.height - 56:
            self._spawn_burst(event.x, event.y, scale=1.12)

    def _start_celebration(self) -> None:
        self.celebrating = True
        self.canvas.configure(bg=SKY_BG, cursor="crosshair")
        self.root.configure(bg=SKY_BG)

        self.stars = [
            (random.random(), random.random() * 0.82, random.uniform(1.0, 2.2), random.random() * 6.28)
            for _ in range(72)
        ]
        self.lanterns = [
            {
                "rx": random.uniform(0.06, 0.94),
                "y": random.uniform(0.1, 1.05) * self.height,
                "size": random.uniform(10, 18),
                "speed": random.uniform(0.32, 0.65),
                "phase": random.uniform(0, 6.28),
            }
            for _ in range(8)
        ]

        # Build bottom theme switcher only after midnight arrives
        self.bar = tk.Frame(self.root, bg="#0F0B18", padx=18, pady=10)
        self.bar.place(relx=0.5, rely=1.0, anchor="s")
        for pid in PALETTE_ORDER:
            p = PALETTES[pid]
            btn = tk.Button(
                self.bar,
                text=str(p["label"]),
                font=("Segoe UI", 10, "bold"),
                relief=tk.FLAT,
                bd=0,
                padx=12,
                pady=6,
                cursor="hand2",
                command=lambda chosen=pid: self.set_palette(chosen),
            )
            btn.pack(side=tk.LEFT, padx=4)
            self.palette_buttons[pid] = btn
        self._style_controls()

        # Frame-1 grand bursts & confetti cannons
        self.launch_finale()

    def _style_controls(self) -> None:
        for pid, btn in self.palette_buttons.items():
            p = PALETTES[pid]
            if pid == self.palette_id:
                btn.configure(bg="#261E38", fg=str(p["bright"]))
            else:
                btn.configure(bg="#141020", fg="#C9C0B5")

    def set_palette(self, pid: str) -> None:
        if pid in PALETTES:
            self.palette_id = pid
            self._style_controls()
            self.launch_finale()

    def launch_finale(self) -> None:
        w, h = self.width, self.height
        self._spawn_burst(w * 0.24, h * 0.26, scale=1.18)
        self._spawn_burst(w * 0.76, h * 0.24, scale=1.22)
        self._spawn_burst(w * 0.50, h * 0.19, scale=1.3)
        self._spawn_confetti_cannons()
        for delay, xr, yr, scale in [
            (320, 0.16, 0.32, 1.08),
            (460, 0.84, 0.30, 1.08),
            (840, 0.36, 0.22, 1.2),
            (980, 0.64, 0.21, 1.2),
            (1320, 0.50, 0.17, 1.32),
        ]:
            self.root.after(delay, lambda x=xr, y=yr, s=scale: self._launch_rocket(x, y, s))

    def _spawn_confetti_cannons(self) -> None:
        colors: List[str] = list(PALETTES[self.palette_id]["colors"])  # type: ignore[arg-type]
        colors += ["#FFD166", "#FF9933", "#FFF3D1", "#FB7185"]
        w, h = self.width, self.height

        for side_x, dir_x in ((w * 0.06, 1), (w * 0.94, -1)):
            for _ in range(48):
                angle = (
                    random.uniform(-math.pi * 0.46, -math.pi * 0.12)
                    if dir_x > 0
                    else random.uniform(-math.pi * 0.88, -math.pi * 0.54)
                )
                spd = random.uniform(9.0, 19.0)
                self.confetti.append(
                    {
                        "x": side_x,
                        "y": h * 0.72,
                        "vx": math.cos(angle) * spd,
                        "vy": math.sin(angle) * spd - random.uniform(1.5, 4.5),
                        "size": random.uniform(4.5, 8.0),
                        "color": random.choice(colors),
                        "life": 1.0,
                        "wobble": random.uniform(0, 6.28),
                    }
                )

        for _ in range(42):
            self.confetti.append(
                {
                    "x": random.uniform(0, w),
                    "y": random.uniform(-h * 0.22, -6),
                    "vx": random.uniform(-1.5, 1.5),
                    "vy": random.uniform(2.0, 4.8),
                    "size": random.uniform(4.5, 8.0),
                    "color": random.choice(colors),
                    "life": 1.0,
                    "wobble": random.uniform(0, 6.28),
                }
            )

    def _launch_rocket(self, x_ratio: float, y_ratio: float, scale: float = 1.0) -> None:
        colors: List[str] = list(PALETTES[self.palette_id]["colors"])  # type: ignore[arg-type]
        tx = self.width * x_ratio
        ty = self.height * y_ratio
        sx = tx + random.uniform(-self.width * 0.06, self.width * 0.06)
        sy = self.height + 10
        frames = random.uniform(28, 38)
        g = 0.22
        vx = (tx - sx) / frames
        vy = (ty - sy - 0.5 * g * frames * frames) / frames
        self.rockets.append(
            {"x": sx, "y": sy, "vx": vx, "vy": vy, "ty": ty, "color": random.choice(colors), "scale": scale, "trail": []}
        )

    def _spawn_burst(self, x: float, y: float, scale: float = 1.0) -> None:
        colors: List[str] = list(PALETTES[self.palette_id]["colors"])  # type: ignore[arg-type]
        primary = random.choice(colors)
        secondary = random.choice([c for c in colors if c != primary] or ["#FFF5D6"])
        count = int(72 * scale)
        willow = random.random() > 0.5

        for i in range(count):
            angle = (2 * math.pi * i / count) + random.uniform(-0.08, 0.08)
            spd = random.uniform(2.2, 6.5) * scale
            self.sparks.append(
                {
                    "x": x,
                    "y": y,
                    "px": x,
                    "py": y,
                    "vx": math.cos(angle) * spd,
                    "vy": math.sin(angle) * spd,
                    "color": secondary if i % 3 == 0 else primary,
                    "life": 1.0,
                    "decay": random.uniform(0.009, 0.018) if willow else random.uniform(0.014, 0.026),
                    "g": 0.13 if willow else 0.085,
                    "r": random.uniform(1.8, 3.0),
                }
            )

    def _tick(self) -> None:
        self.frame_count += 1
        c = self.canvas
        w, h = self.width, self.height
        c.delete("all")

        # Before 12:00: Pure black screen + ONLY countdown timer
        if not self.celebrating:
            diff = (TARGET_TIME - dt.datetime.now()).total_seconds()
            if diff <= 0:
                self._start_celebration()
            else:
                total = int(math.ceil(diff))
                days = total // 86400
                hours = (total % 86400) // 3600
                minutes = (total % 3600) // 60
                seconds = total % 60
                if days > 0:
                    text = f"{days:02d}  :  {hours:02d}  :  {minutes:02d}  :  {seconds:02d}"
                    sub = "Days         Hours          Min          Sec"
                else:
                    text = f"{hours:02d}  :  {minutes:02d}  :  {seconds:02d}"
                    sub = "Hours          Min          Sec"
                c.create_text(
                    w / 2, h / 2 - 12,
                    text=text, fill="#FFFFFF",
                    font=("Consolas", max(32, int(min(w, h) * 0.095)), "bold"),
                )
                c.create_text(
                    w / 2, h / 2 + 52,
                    text=sub, fill="#666666",
                    font=("Segoe UI", 11),
                )
            self.root.after(120, self._tick)
            return

        # After 12:00: All celebration effects running
        palette = PALETTES[self.palette_id]
        accent_bright = str(palette["bright"])
        lantern_color = str(palette["lantern"])

        for rx, ry, size, phase in self.stars:
            twinkle = 0.45 + 0.45 * math.sin(self.frame_count * 0.05 + phase)
            col = hex_fade("#FFF6E5", twinkle * 0.72)
            c.create_oval(rx * w, ry * h, rx * w + size, ry * h + size, fill=col, outline="")

        for lt in self.lanterns:
            lt["y"] -= lt["speed"]
            lt["phase"] += 0.03
            if lt["y"] < -40:
                lt["y"] = h + 20
                lt["rx"] = random.uniform(0.06, 0.94)
            lx = lt["rx"] * w + math.sin(lt["phase"]) * 12
            ly = lt["y"]
            sz = lt["size"]
            c.create_oval(
                lx - sz * 1.1, ly - sz * 1.2, lx + sz * 1.1, ly + sz * 1.2,
                fill=hex_fade(str(palette["accent"]), 0.16), outline="",
            )
            c.create_oval(
                lx - sz * 0.5, ly - sz * 0.65, lx + sz * 0.5, ly + sz * 0.65,
                fill=lantern_color, outline="",
            )

        if self.frame_count % 30 == 0:
            self._launch_rocket(random.uniform(0.14, 0.86), random.uniform(0.14, 0.42), random.uniform(0.95, 1.22))

        for r in self.rockets[:]:
            r["trail"].append((r["x"], r["y"]))
            if len(r["trail"]) > 8:
                r["trail"].pop(0)
            r["x"] += r["vx"]
            r["y"] += r["vy"]
            r["vy"] += 0.22
            if len(r["trail"]) > 1:
                c.create_line(*[coord for pt in r["trail"] for coord in pt], fill="#FFE2A8", width=2)
            if r["vy"] >= -0.4 or r["y"] <= r["ty"]:
                self._spawn_burst(r["x"], r["y"], r["scale"])
                self.rockets.remove(r)

        for s in self.sparks[:]:
            s["px"], s["py"] = s["x"], s["y"]
            s["vx"] *= 0.968
            s["vy"] = s["vy"] * 0.968 + s["g"]
            s["x"] += s["vx"]
            s["y"] += s["vy"]
            s["life"] -= s["decay"]
            if s["life"] <= 0.02:
                self.sparks.remove(s)
                continue
            c.create_line(s["px"], s["py"], s["x"], s["y"], fill=hex_fade(s["color"], s["life"]), width=s["r"])

        for p in self.confetti[:]:
            p["wobble"] += 0.1
            p["vx"] *= 0.985
            p["vy"] = p["vy"] * 0.988 + 0.22
            p["x"] += p["vx"] + math.sin(p["wobble"]) * 1.1
            p["y"] += p["vy"]
            if p["y"] > h * 0.78:
                p["life"] -= 0.02
            if p["life"] <= 0.02 or p["y"] > h + 24:
                self.confetti.remove(p)
                continue
            sz = p["size"]
            c.create_oval(
                p["x"] - sz, p["y"] - sz * 0.58, p["x"] + sz, p["y"] + sz * 0.58,
                fill=hex_fade(p["color"], p["life"]), outline="",
            )

        cy = h * 0.46
        c.create_text(
            w / 2, cy - 68,
            text=f"New Year Celebration  ·  {palette['label']}  ·  January 1, 2027",
            fill=accent_bright, font=("Segoe UI", 11),
        )
        c.create_text(
            w / 2, cy,
            text="Happy New Year, 2027.",
            fill="#F8F3EB", font=("Georgia", max(28, int(min(w, h) * 0.08)), "bold"),
        )
        c.create_text(
            w / 2, cy + 56,
            text="Wishing you bright kesar light, joyful celebrations, and a peaceful year ahead.",
            fill="#CFC6BA", font=("Segoe UI", 12),
        )

        self.root.after(18, self._tick)


def main() -> None:
    root = tk.Tk()
    MidnightCelebrationApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
