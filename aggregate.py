"""Aggregate cached judgments separately by modality and common support."""
import argparse
import json
from collections import defaultdict
from pathlib import Path
from statistics import fmean

from scoring import dimensions, scores


def aggregate(records):
    tables = defaultdict(lambda: defaultdict(dict))
    for row in records:
        videos = tables[row["modality"]][row["generator"]]
        case = row["case_id"]
        if case in videos:
            raise ValueError(f"Duplicate case {case} for {row['generator']}")
        videos[case] = scores(row)

    report = {}
    for mode, models in tables.items():
        names = dimensions(mode)
        support = {}
        results = {model: {} for model in models}
        for name in names:
            common = set.intersection(*(
                {case for case, values in videos.items() if values[name] is not None}
                for videos in models.values()
            ))
            support[name] = len(common)
            for model, videos in models.items():
                results[model][name] = fmean(videos[c][name] for c in common) if common else None
        for row in results.values():
            row["Overall"] = fmean(row.values()) if None not in row.values() else None
        report[mode] = {"support": support, "scores": results}
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", type=Path, nargs="+")
    args = parser.parse_args()
    records = (json.loads(line) for path in args.files
               for line in path.read_text().splitlines() if line.strip())
    print(json.dumps(aggregate(records), indent=2, allow_nan=False))
