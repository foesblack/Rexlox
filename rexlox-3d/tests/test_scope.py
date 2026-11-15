"""Owner decision (rexlox-3d/CLAUDE.md): Blender 3D only inside rexlox-3d/;
the Remotion Shorts project (src/, public/, package.json) stays SVG 2D."""
import json
from pathlib import Path
import re
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pipeline import REPO  # noqa: E402

THREE_D_PACKAGES = re.compile(r"^(three|@react-three/.*|@remotion/three|babylonjs|@babylonjs/.*)$")
THREE_D_FILES = {".blend", ".glb", ".gltf", ".fbx", ".obj", ".usd", ".usdz", ".usdc", ".abc", ".dae"}
THREE_D_IMPORT = re.compile(
    r"""(from\s+|require\(\s*|import\(\s*)['"](three|@react-three/[^'"]+|@remotion/three|"""
    r"""[^'"]*\.(blend|glb|gltf|fbx|obj|usdz?))['"]""")
TWO_D_ROOTS = ("src", "public")


class ScopeTests(unittest.TestCase):
    def test_no_3d_dependencies(self):
        pkg = json.loads((REPO / "package.json").read_text(encoding="utf-8"))
        for section in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
            for name in pkg.get(section, {}):
                self.assertNotRegex(name, THREE_D_PACKAGES, f"{section}: {name}")

    def test_no_3d_files_in_2d_project(self):
        for root in TWO_D_ROOTS:
            for path in (REPO / root).rglob("*"):
                if path.is_file():
                    self.assertNotIn(path.suffix.lower(), THREE_D_FILES, str(path.relative_to(REPO)))

    def test_no_3d_imports_in_src(self):
        for path in (REPO / "src").rglob("*"):
            if path.suffix in (".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"):
                text = path.read_text(encoding="utf-8")
                self.assertIsNone(THREE_D_IMPORT.search(text), str(path.relative_to(REPO)))

    def test_import_pattern_catches_examples(self):
        for line in ("import * as THREE from 'three';", 'import {Canvas} from "@react-three/fiber";',
                     "import {ThreeCanvas} from '@remotion/three';", "const m = require('./rexlox.glb')"):
            with self.subTest(line=line):
                self.assertIsNotNone(THREE_D_IMPORT.search(line))
        self.assertIsNone(THREE_D_IMPORT.search("import {threeWords} from './caption/srt';"))


if __name__ == "__main__":
    unittest.main()
