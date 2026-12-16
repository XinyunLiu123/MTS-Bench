# MTS-Bench

**Mind the Space: Benchmarking Spatial State Evolution in Video World Models**

Evaluate I2V and T2V outputs with the paper's prompts, frozen Sol calibration and
dimension-wise common support. Requires Python 3.10+ and FFmpeg.

### Score videos

Set `MTS_ENDPOINT` to a full Chat Completions URL and `MTS_API_KEY` in your shell.
Supply your Sol deployment ID. The mappings are specific to that evaluator.
Name each video `<case_id>.mp4` and its I2V input `<case_id>.jpg`.

```sh
python evaluate.py examples/i2v.jsonl --videos videos --images images \
  --generator my-model --sol-model "$SOL_MODEL" > scores.jsonl
python aggregate.py scores.jsonl
```

For T2V use `examples/t2v.jsonl` and omit `--images`. Replace the one-case
examples with a matching benchmark JSONL manifest for a full run.
The historical name SpaVoBench is preserved in the frozen prompts.

### Compare runs

`python aggregate.py a.jsonl b.jsonl` recomputes scores from saved judgments
without API access. Each dimension uses cases valid for every included generator
within its modality. Scores are on a 0–100 scale. An empty dimension makes
Overall undefined (`null`). Check support counts before comparing runs.

Failed requests are marked `technical_error` and cause a nonzero exit.
Run `python -m unittest` for offline checks.
