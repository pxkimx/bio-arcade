"""High-score tables, kept in ~/Library/Application Support/Bio Arcade/scores.json (BA_HOME overrides)."""
from __future__ import annotations

import json
import os
import re
import threading
import time
from pathlib import Path

KEEP = 10
GAME_ID = re.compile(r"^[a-z0-9-]{1,32}$")


def home() -> Path:
    env = os.environ.get("BA_HOME")
    return Path(env) if env else Path.home() / "Library" / "Application Support" / "Bio Arcade"


class Scores:
    def __init__(self, path: Path | None = None):
        self._path = path
        self.lock = threading.Lock()

    @property
    def path(self) -> Path:
        return self._path or home() / "scores.json"

    def read(self) -> dict:
        try:
            data = json.loads(self.path.read_text(encoding="utf-8"))
            return data if isinstance(data, dict) else {}
        except (OSError, ValueError):
            return {}

    def add(self, entry: dict) -> tuple[int, list]:
        """Add one score; returns (rank starting at 1, or 0 if it did not make the table; the game's table)."""
        if not isinstance(entry, dict):
            raise ValueError("expected an object")
        game = str(entry.get("game", ""))
        if not GAME_ID.match(game):
            raise ValueError("bad game id")
        score = entry.get("score")
        if not isinstance(score, (int, float)) or score != score or score < 0 or score > 1e9:
            raise ValueError("bad score")
        name = re.sub(r"[^A-Za-z0-9 ]", "", str(entry.get("name", "") or ""))[:3].upper() or "???"
        mode = re.sub(r"[^a-z0-9-]", "", str(entry.get("mode", "") or ""))[:24]
        row = {"name": name, "score": int(score), "mode": mode, "date": time.strftime("%Y-%m-%d")}
        with self.lock:
            data = self.read()
            table = [r for r in data.get(game, []) if isinstance(r, dict)]
            table.append(row)
            table.sort(key=lambda r: -int(r.get("score", 0)))
            table = table[:KEEP]
            rank = next((i + 1 for i, r in enumerate(table) if r is row), 0)
            data[game] = table
            self.path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.path.with_suffix(".tmp")
            tmp.write_text(json.dumps(data, indent=1), encoding="utf-8")
            os.replace(tmp, self.path)
        return rank, table
