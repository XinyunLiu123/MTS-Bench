"""Frozen MTS-Bench dimension mappings. No fitting or human labels required."""
import json
from bisect import bisect_right
from math import exp
from pathlib import Path

POLICY = json.loads(Path(__file__).with_name("calibration.json").read_text())
INITIAL = {"i2v": "initial_spatial_state_preservation", "t2v": "initial_spatial_state_realization"}
SHARED = ("spatial_instruction_following", "spatial_consequence_prediction",
          "dynamic_spatial_consistency", "terminal_state_completion")


def dimensions(mode):
    return (INITIAL[mode], *SHARED)


def grade(mode, name, result):
    """Return a continuous grade on [0, 3], or None for excluded observations."""
    status = result["status"]
    if status in ("not_applicable", "unjudgeable", "technical_error"):
        return None
    level, u = result["level"], result["within_level_score"]
    if (status != "valid" or type(level) not in (int, float) or level not in range(4)
            or type(u) not in (int, float) or not 0 <= u < 1):
        raise ValueError(f"Invalid judgment for {name}")
    rule = POLICY[mode].get(name)
    if rule is None:
        return float(level)

    q = level + u
    if "cutpoints" in rule:
        x = level if rule["input_kind"] == "level" else q
        return sum(1 / (1 + exp(c - rule["slope"] * x)) for c in rule["cutpoints"])

    # Isotonic interpolation, clipped to the fitted domain.
    xs, ys = rule["x_thresholds"], rule["y_thresholds"]
    i = bisect_right(xs, q)
    if i == 0 or i == len(xs):
        return ys[0] if i == 0 else ys[-1]
    t = (q - xs[i-1]) / (xs[i] - xs[i-1])
    return ys[i-1] + t * (ys[i] - ys[i-1])


def scores(record):
    mode, results = record["modality"], record["dimensions"]
    if set(results) != set(dimensions(mode)):
        raise ValueError("Expected exactly five modality-specific dimensions")
    output = {}
    for name in dimensions(mode):
        value = grade(mode, name, results[name])
        output[name] = None if value is None else 100 * value / 3
    return output
