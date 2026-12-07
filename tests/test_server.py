"""Server tests: health, static files, scores, path safety and quit-on-close. Standard library only.
Run: python3 -m unittest discover -s tests"""
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


class ServerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.home = tempfile.mkdtemp()
        cls.port = free_port()
        env = dict(os.environ, BA_HOME=cls.home)
        cls.proc = subprocess.Popen([sys.executable, "-m", "bioarcade.server", "--port", str(cls.port), "--no-browser", "--keep-alive"],
                                    cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(50):
            try:
                cls.get("/api/health"); break
            except OSError:
                time.sleep(0.1)

    @classmethod
    def tearDownClass(cls):
        cls.proc.kill(); cls.proc.wait()

    @classmethod
    def get(cls, path, headers=None):
        req = urllib.request.Request(f"http://localhost:{cls.port}{path}", headers=headers or {})
        with urllib.request.urlopen(req, timeout=3) as r:
            return r.status, r.read()

    def post(self, path, body):
        req = urllib.request.Request(f"http://localhost:{self.port}{path}", data=json.dumps(body).encode(), method="POST",
                                     headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=3) as r:
                return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read())

    def test_health_and_page(self):
        from bioarcade import __version__
        self.assertEqual(json.loads(self.get("/api/health")[1])["version"], __version__)
        self.assertIn(b"Bio Arcade", self.get("/")[1])
        for g in ["ribosome", "polymerase", "tumble", "phage", "antibody", "spindle", "fold", "spotter", "quizshow"]:
            self.assertIn(f"games/{g}.js".encode(), self.get("/")[1])

    def test_scores_round_trip_and_ranking(self):
        self.assertEqual(self.post("/api/scores", {"game": "fold", "name": "abc", "score": 100})[1]["rank"], 1)
        r = self.post("/api/scores", {"game": "fold", "name": "x<y>z!", "score": 250, "mode": "classic"})[1]
        self.assertEqual(r["rank"], 1)
        self.assertEqual(r["table"][0]["name"], "XYZ")
        for i in range(12):
            self.post("/api/scores", {"game": "fold", "name": "zz", "score": 1000 + i})
        table = json.loads(self.get("/api/scores")[1])["fold"]
        self.assertEqual(len(table), 10)
        self.assertEqual(table[0]["score"], 1011)
        self.assertTrue(Path(self.home, "scores.json").is_file())

    def test_bad_scores_rejected(self):
        for body in ({"game": "../x", "score": 1}, {"game": "fold", "score": -5}, {"game": "fold", "score": "9"}, [1, 2]):
            self.assertEqual(self.post("/api/scores", body)[0], 400)

    def test_no_path_escape_and_local_only(self):
        with self.assertRaises(urllib.error.HTTPError):
            self.get("/../server.py")
        with self.assertRaises(urllib.error.HTTPError) as e:
            self.get("/api/scores", {"Origin": "https://evil.example"})
        self.assertEqual(e.exception.code, 403)


class QuitTest(unittest.TestCase):
    def test_quits_after_window_closes(self):
        port = free_port()
        env = dict(os.environ, BA_HOME=tempfile.mkdtemp())
        code = ("import bioarcade.lifecycle as L; L.GRACE_S = 1.0\n"
                "import bioarcade.server as s\n"
                "s.Lifecycle.__init__.__defaults__ = (None, 1.0, 180.0)\n"
                f"s.serve({port}, open_browser=False)\n")
        p = subprocess.Popen([sys.executable, "-c", code], cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            for _ in range(50):
                try:
                    socket.create_connection(("127.0.0.1", port), 0.2).close(); break
                except OSError:
                    time.sleep(0.1)
            sock = socket.create_connection(("127.0.0.1", port))
            sock.sendall(f"GET /api/window HTTP/1.1\r\nHost: localhost:{port}\r\n\r\n".encode())
            time.sleep(1.5)
            self.assertIsNone(p.poll(), "quit while a window was still open")
            sock.close()
            p.wait(timeout=8)
            self.assertEqual(p.returncode, 0)
        finally:
            if p.poll() is None:
                p.kill()


if __name__ == "__main__":
    unittest.main()
