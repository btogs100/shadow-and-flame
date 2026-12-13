# shared locations for the test scripts: the built game, this folder, and which Chrome to drive
import os, pathlib
TEST_DIR = pathlib.Path(__file__).resolve().parent
ROOT = TEST_DIR.parent
PLAY_DIR = str(ROOT / 'play')
GAME_URL = (ROOT / 'play' / 'index.html').as_uri()
CHROME = os.environ.get('CHROME') or None   # None = Playwright's bundled Chromium
