"""Compatibility entry point: current village generator replaces V0.4 geometry."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name("generate_village.py")),run_name="__main__")
