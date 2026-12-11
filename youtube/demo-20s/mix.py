"""Map the GSAP event names to the shared Mayora sound families."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
DURATION = 20
FAMILIES = {
    'message': ('notification', 'answer', 'email'),
    'pending': ('waiting',),
    'confirm': ('connected', 'request'),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('timeline_cues', type=Path)
    parser.add_argument('output_dir', type=Path)
    args = parser.parse_args()
    cue_times = json.loads(args.timeline_cues.read_text())
    grouped_cues = {
        family: [cue_times[event] for event in events]
        for family, events in FAMILIES.items()
    }
    (args.output_dir / 'cues.json').write_text(json.dumps(grouped_cues, indent=2) + '\n')
    subprocess.run(
        [sys.executable, str(ROOT / 'reel/mix.py'), '--output-dir', str(args.output_dir),
         '--duration', str(DURATION)],
        check=True,
    )


if __name__ == '__main__':
    main()
