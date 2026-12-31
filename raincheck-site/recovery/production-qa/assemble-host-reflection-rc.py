"""Stage a separate ground-reflection revision from the verified hosted r3 package.

Usage: python3 -B assemble-host-reflection-rc.py VERIFIED_R3_DIR NEW_OUTPUT_DIR
Keep the companion floor_reprojection.py beside this recipe or under reflection-stability/.
No exports to a hosted service are performed.
"""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

R3 = {
    "index.html": "0dd231e7418d9a8461b93ed7e3bee217a2b6e81e2bc3df14cb03560bc7a58a60",
    "assets/raincheck-bootstrap-r3.css": "8c1eda0dfe078da68d393ab0f8235241b5f2bf416452aefe4a5bf222041f5bc6",
    "assets/raincheck-bootstrap-r3.js": "32edc4d3734892807910d8cd25421c072a62e3b892a2f9795a39c612f748a34a",
    "assets/raincheck-error-r3.js": "8eef1a4e93c6be8bb783de705bf8236ece573df1b4dfd48eb98b5ded2987ed59",
    "assets/raincheck-runtime-r3.js": "05331b72a4a543b5e6fe2b3196f86489ad2fc6945ab993b6dc79511361b0a5b2",
    "assets/payload-01.js": "82b0b57335c0109ad4c5f672f79948ac374bf4cb1f76bfcb69a1f2c180040813",
    "assets/payload-02.js": "4a159d6b1df0af8cac254e8c23ec6e82c920df07136ccb57b851e57a11ae2e56",
    "assets/payload-03.js": "a8cbd690e6739434ffcc0f75138bb7cb90f925dd0868c57682a2cf714f71c0a9",
    "assets/payload-04.js": "4dd09a17ad56e46ec4ae4f24b4f1c11166eb670dfe4e5e9ef8d80f1d82854356",
    "assets/payload-05.js": "2a8347c0a9e51265eeb2acb0ffbb1423f229494d63863b78102d67c87d09f227",
}
REPLACEMENTS = {
    "raincheck-bootstrap-r3.js": "raincheck-bootstrap-floor-r4.js",
    "raincheck-runtime-r3.js": "raincheck-runtime-floor-r4.js",
}


def once(s, previous, new):
    if s.count(previous) != 1:
        raise ValueError(f"Expected exactly one reference to {previous}")
    return s.replace(previous, new, 1)


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def load_patch():
    path = Path(__file__).resolve().parent
    src = path / "floor_reprojection.py"
    if not src.is_file():
        src = path / "reflection-stability" / src.name
    spec = importlib.util.spec_from_file_location("floor_reprojection", src)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.apply


def assemble(source, output):
    source, output = source.resolve(), output.resolve()
    if output.exists() or output.is_relative_to(source):
        raise ValueError("Output must be a new directory outside the original")
    if set(R3) != {p.relative_to(source).as_posix() for p in source.rglob("*") if p.is_file()}:
        raise ValueError("Input does not have the exact hosted r3 files")
    if {f: sha(source/f) for f in R3} != R3:
        raise ValueError("Input does not match exact verified hosted r3 checksums")
    bootstrapOld, runtimeOld = REPLACEMENTS
    bootstrapNew, runtimeNew = REPLACEMENTS.values()
    index = once((source/"index.html").read_text(), "./assets/"+bootstrapOld, "./assets/"+bootstrapNew)
    bootstrap = once((source/"assets"/bootstrapOld).read_text(), "load('"+runtimeOld+"')", "load('"+runtimeNew+"')")
    original = (source/"assets"/runtimeOld).read_text()
    runtime = load_patch()(original)
    assert runtime.count("_t.setRenderTarget(xo),vo(bn),") == original.count("_t.setRenderTarget(xo),vo(bn),") == 1
    assert runtime.count("textureLod(") == original.count("textureLod(")
    assert runtime.count("floorMirrorMatrix.value.multiplyMatrices(") == 1
    assert "u&&oi%(Yt<1?3:1)==0" in original and "u&&oi%(Yt<1?3:1)==0" in runtime
    with tempfile.TemporaryDirectory(prefix="raincheck-reflection-build-", dir=output.parent) as tmp:
        staging = Path(tmp)/"dist"
        shutil.copytree(source, staging)
        (staging/"index.html").write_text(index)
        for prev, next_, content in [(bootstrapOld, bootstrapNew, bootstrap), (runtimeOld, runtimeNew, runtime)]:
            (staging/"assets"/prev).unlink()
            p = staging/"assets"/next_
            p.write_text(content)
            subprocess.run(["node","--check",str(p)],check=True)
        for f, old_sha in R3.items():
            if f != "index.html" and not f.endswith(tuple(REPLACEMENTS)):
                assert sha(staging/f) == old_sha, f
        manifest = {p.relative_to(staging).as_posix(): {"bytes":p.stat().st_size, "sha256":sha(p)} for p in sorted(staging.rglob("*")) if p.is_file()}
        staging.rename(output)
    return manifest


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path)
    cli.add_argument("output", type=Path)
    args = cli.parse_args()
    print(json.dumps(assemble(args.source, args.output), indent=2))
