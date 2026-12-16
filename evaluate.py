"""Score anonymous videos using a Sol deployment with a Chat Completions endpoint."""
import argparse
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from string import Template
from urllib.request import Request, urlopen

from scoring import dimensions, scores

PROMPTS = Path(__file__).with_name("prompts")


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def render(case):
    mode = case["modality"]
    blocks = []
    for name in dimensions(mode):
        rule = case["rubric"][name]
        lines = [f"### {name}", f"Status: `{rule['status']}`"]
        lines.extend(f"- {item}" for item in rule["requirements"])
        blocks.append("\n".join(lines))
    template = Template((PROMPTS / f"{mode}_user.txt").read_text())
    prompt = template.substitute(case["context"], rubric="\n\n".join(blocks))
    if digest(prompt) != case.get("prompt_sha256", digest(prompt)):
        raise ValueError("Rendered prompt does not match the case manifest")
    return (PROMPTS / f"{mode}_system.txt").read_text(), prompt


def duration_seconds(path):
    if shutil.which("ffprobe"):
        cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=noprint_wrappers=1:nokey=1", str(path)]
        return float(subprocess.check_output(cmd))
    probe = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path)], capture_output=True)
    duration = re.search(rb"Duration: (\d+):(\d+):([\d.]+)", probe.stderr)
    if not duration:
        raise ValueError("Cannot read video duration")
    h, m, s = map(float, duration.groups())
    return 3600*h + 60*m + s


def frames(path):
    end = max(0, duration_seconds(path) - 0.1)
    resize = "scale=224:224:force_original_aspect_ratio=decrease,pad=224:224:(ow-iw)/2:(oh-ih)/2"
    for index in range(24):
        for offset in (0, 0.1, 0.25, 0.5):
            time = max(0, end * index / 23 - offset)
            cmd = ["ffmpeg", "-v", "error", "-ss", f"{time:.3f}", "-i", str(path),
                   "-frames:v", "1", "-vf", resize, "-q:v", "3", "-f", "image2pipe",
                   "-c:v", "mjpeg", "pipe:1"]
            frame = subprocess.run(cmd, capture_output=True)
            if frame.returncode == 0 and frame.stdout:
                yield round(time, 3), frame.stdout
                break
        else:
            raise ValueError(f"Cannot decode frame {index}")


def image(data):
    encoded = base64.b64encode(data).decode("ascii")
    return {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{encoded}"}}


def evaluate(case, video, initial, model):
    system, prompt = render(case)
    content = [{"type": "text", "text": prompt}]
    if case["modality"] == "i2v":
        content.extend([{"type": "text", "text": "--- Task initial image ---"},
                        image(initial.read_bytes())])
    times, data = zip(*frames(video))
    content.append({"type": "text", "text": "--- Chronological generated-video frames ---\n"
                    f"Timestamps in seconds: {list(times)}"})
    content.extend(map(image, data))
    payload = {"model": model, "temperature": 1.0, "max_completion_tokens": 16000,
               "messages": [{"role": "system", "content": system},
                            {"role": "user", "content": content}]}
    request = Request(os.environ["MTS_ENDPOINT"], data=json.dumps(payload).encode(),
                      headers={"Authorization": "Bearer " + os.environ["MTS_API_KEY"],
                               "Content-Type": "application/json"})
    with urlopen(request, timeout=180) as response:
        reply = json.load(response)["choices"][0]["message"]["content"].strip()
    result = json.loads(reply.removeprefix("```json").removesuffix("```").strip())["dimensions"]
    for name in dimensions(case["modality"]):
        status = result[name]["status"]
        applicable = case["rubric"][name]["status"] == "applicable"
        if status not in (("valid", "unjudgeable") if applicable else ("not_applicable",)):
            raise ValueError(f"Unexpected {status} for {name}")
    return {"dimensions": result, "evaluator": model, "timestamps": times,
            "prompt_sha256": digest(prompt), "system_sha256": digest(system)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--videos", required=True, type=Path)
    parser.add_argument("--images", type=Path)
    parser.add_argument("--generator", required=True)
    parser.add_argument("--sol-model", required=True, help="Sol deployment ID")
    args = parser.parse_args()
    failed = 0
    for line in args.manifest.read_text().splitlines():
        if not line.strip():
            continue
        case = json.loads(line)
        cid = case["case_id"]
        if not re.fullmatch(r"[\w.-]+", cid):
            parser.error("Invalid case ID")
        if case["modality"] == "i2v" and not args.images:
            parser.error("I2V requires --images")
        initial = args.images / f"{cid}.jpg" if args.images else None
        row = dict(case_id=cid, modality=case["modality"], generator=args.generator)
        try:
            row.update(evaluate(case, args.videos / f"{cid}.mp4", initial, args.sol_model))
            row["scores"] = scores(row)
        except (OSError, subprocess.CalledProcessError, ValueError, KeyError,
                TypeError, IndexError, AttributeError) as exc:
            print(f"{cid}: {type(exc).__name__}: {exc}", file=sys.stderr)
            failed += 1
            row["dimensions"] = {name: {"status": "technical_error"}
                                 for name in dimensions(case["modality"])}
            row["scores"] = scores(row)
        print(json.dumps(row, allow_nan=False), flush=True)
    return int(failed > 0)


if __name__ == "__main__":
    sys.exit(main())
