import shutil
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture
def brand_dir(tmp_path):
    dst = tmp_path / "example"
    shutil.copytree(ROOT / "brands" / "example", dst)
    from fce.samples import make
    make(dst)
    return dst
