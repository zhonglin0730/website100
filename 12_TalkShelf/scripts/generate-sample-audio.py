#!/usr/bin/env python3
"""Back-compatible entry point. Delegates to generate-audio.py.

That script synthesizes any missing MP3s and never overwrites existing files,
including the two phase-1 sample recordings.
"""
from pathlib import Path
import runpy
import sys

sys.argv[0] = str(Path(__file__).with_name("generate-audio.py"))
runpy.run_path(str(Path(__file__).with_name("generate-audio.py")), run_name="__main__")
