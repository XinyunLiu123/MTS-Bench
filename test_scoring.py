import json
import unittest
from pathlib import Path

from aggregate import aggregate
from evaluate import render
from scoring import dimensions, grade


def record(generator, case, level, endpoint=True):
    judgments = {d: {"status": "valid", "level": level, "within_level_score": 0.5}
                 for d in dimensions("i2v")}
    if not endpoint:
        judgments["terminal_state_completion"] = {"status": "not_applicable"}
    return dict(generator=generator, modality="i2v", case_id=case, dimensions=judgments)


class BenchmarkTests(unittest.TestCase):
    def test_prompts(self):
        for path in Path(__file__).with_name("examples").glob("*.jsonl"):
            case = json.loads(path.read_text())
            _, prompt = render(case)
            self.assertNotIn(case["case_id"], prompt)

    def test_calibration(self):
        dsc = "dynamic_spatial_consistency"
        result = dict(status="valid", level=3, within_level_score=0.76)
        self.assertAlmostEqual(grade("i2v", dsc, result), 1.9140206896203744)
        self.assertAlmostEqual(grade("t2v", dsc, result), 2.084479371316306)
        self.assertEqual(grade("i2v", "spatial_instruction_following", result), 3)
        with self.assertRaises(ValueError):
            grade("i2v", dsc, dict(result, within_level_score=1))

    def test_common_support(self):
        rows = [record("a", "one", 3), record("b", "one", 2),
                record("a", "two", 0, False), record("b", "two", 1, False),
                record("a", "extra", 0)]
        result = aggregate(rows)["i2v"]["scores"]["a"]
        self.assertEqual(result["terminal_state_completion"], 100)
        self.assertEqual(result["spatial_instruction_following"], 50)
        self.assertIsNone(aggregate(rows[2:])["i2v"]["scores"]["a"]["Overall"])
        with self.assertRaises(ValueError):
            aggregate(rows + rows)
