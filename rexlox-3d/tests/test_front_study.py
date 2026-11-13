"""CLI safety checks run without bpy; actual Blender smoke is documented separately."""
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / 'blender/build_front_study.py'


class FrontStudyCliTests(unittest.TestCase):
    def run_cli(self, *args):
        return subprocess.run([sys.executable, str(SCRIPT), *args],
                              capture_output=True, text=True)

    def test_requires_separator_before_importing_blender(self):
        result = self.run_cli('--output', 'anything.blend')
        self.assertEqual(result.returncode, 2)
        self.assertIn('arguments must follow --', result.stderr)

    def test_rejects_output_outside_build(self):
        result = self.run_cli('--', '--output', str(ROOT / 'outside.blend'))
        self.assertEqual(result.returncode, 2)
        self.assertIn('output must be inside', result.stderr)

    def test_rejects_existing_preview_even_without_blend(self):
        (ROOT / 'build').mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=ROOT / 'build') as tmp:
            output = Path(tmp) / 'existing.blend'
            output.with_suffix('.png').write_bytes(b'existing preview')
            result = self.run_cli('--', '--output', str(output))
            self.assertEqual(result.returncode, 2)
            self.assertIn('refusing to overwrite', result.stderr)
            self.assertEqual(output.with_suffix('.png').read_bytes(), b'existing preview')


if __name__ == '__main__':
    unittest.main()
