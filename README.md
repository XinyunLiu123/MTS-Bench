<h1 align="center">MTS-Bench: Mind the Space</h1>
<p align="center"><strong>Benchmarking Spatial State Evolution in Video World Models</strong></p>

<p align="center">
  <a href="https://xinyunliu123.github.io/">Xinyun Liu</a><sup>1</sup> · Mingyang Wu<sup>2</sup> · Yi Nian<sup>3</sup> · Siyuan Yang<sup>2</sup> · Fangzhou Lin<sup>2,4,5</sup> · Zhengzhong Tu<sup>2,*</sup>
</p>
<p align="center">
  <sup>1</sup>Sichuan University &nbsp; <sup>2</sup>Texas A&amp;M University &nbsp; <sup>3</sup>University of Southern California<br>
  <sup>4</sup>Worcester Polytechnic Institute &nbsp; <sup>5</sup>Tohoku University &nbsp; <sup>*</sup>Corresponding author
</p>

<p align="center">
  <a href="https://openreview.net/forum?id=Kff8gFq3Ea"><strong>📄 Paper</strong></a> &nbsp;·&nbsp;
  <a href="#overview"><strong>🌏 Project Overview</strong></a> &nbsp;·&nbsp;
  <a href="#dataset"><strong>📂 Dataset</strong></a> &nbsp;·&nbsp;
  <a href="#leaderboard"><strong>📊 Leaderboard</strong></a> &nbsp;·&nbsp;
  <a href="#quick-start"><strong>🚀 Quick Start</strong></a>
</p>

## 🔥 News

- **December 2026** · This repository now includes the evaluation prompts, frozen calibration mappings, and scripts for scoring and comparing generators.

<a id="overview"></a>

## 🌏 Overview

**If a car overtakes a train, where should the train appear in the next few frames?** A video can show the car moving forward while the train keeps pulling away. MTS-Bench evaluates both the instructed action and the spatial changes it implies.

Each of the **337 cases** pairs an image-to-video (I2V) task with a text-to-video (T2V) task. The benchmark covers scene motion, camera motion, and coupled motion across nine scene categories and two perspectives.

![Paired I2V and T2V tasks, motion tracks, prompt components, evaluation dimensions, and scoring](assets/overview.png)

## 🎬 Qualitative Examples

**Relative motion.** The camera vehicle should pass the train on the left while staying behind the motorcycle on the right. Watch the red box. In the upper sequence the train pulls ahead. In the lower sequence it leaves the view on the left as the car passes it.

![Two generated driving sequences with the train marked in red and the motorcycle in green](assets/relative-motion.png)

<details>
<summary><strong>Terminal state · Which generators place the trophy on the lower shelf?</strong></summary>

The final column shows where the trophy ends up. Several models move it toward the shelf but leave it on the tabletop. The terminal-state score (TSC) captures this distinction.

![Nine I2V generators attempting the same trophy placement task, with final frames and dimension scores](assets/endpoint.png)

</details>

<a id="leaderboard"></a>

## 📊 Leaderboard

Results from **Table 3** on the fixed **150-case** split, ranked by Overall. Scores range from 0 to 100. **Bold** marks the best score in each column within a modality. [What do the dimensions measure?](#dimensions)

### Image-to-video (I2V)

| Rank | Generator | ISP | IF | SCP | DSC | TSC | Overall ↑ |
| ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemini Omni Flash | 94.20 | **80.19** | **56.23** | 59.02 | **67.68** | **71.46** |
| 2 | Happy Horse 1.1 | 92.51 | 78.74 | 55.77 | 59.25 | 65.66 | 70.39 |
| 3 | MiniMax H3 | 93.48 | 72.46 | 54.20 | 59.20 | 62.63 | 68.39 |
| 4 | Wan 2.6 | 93.00 | 70.29 | 54.64 | 58.77 | 60.61 | 67.46 |
| 5 | Kling 3.0 Standard | **94.93** | 76.57 | 54.84 | **59.93** | 47.47 | 66.75 |
| 6 | LTX-2.5 | 92.03 | 63.29 | 51.65 | 58.94 | 43.43 | 61.87 |
| 7 | Cosmos 3 Super | 92.75 | 60.39 | 50.83 | 58.21 | 36.36 | 59.71 |
| 8 | HunyuanVideo-1.5 | 89.86 | 58.94 | 51.05 | 56.30 | 37.37 | 58.70 |
| 9 | CogVideoX-5B | 91.30 | 39.13 | 44.78 | 53.37 | 19.19 | 49.56 |

### Text-to-video (T2V)

| Rank | Generator | ISR | IF | SCP | DSC | TSC | Overall ↑ |
| ---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemini Omni Flash | **88.50** | **77.23** | **62.44** | **71.40** | **61.91** | **72.30** |
| 2 | Happy Horse 1.1 | 84.27 | 72.30 | 60.31 | 69.76 | 57.14 | 68.76 |
| 3 | MiniMax H3 | 82.39 | 64.55 | 58.22 | 70.74 | 41.67 | 63.51 |
| 4 | Wan 2.6 | 85.21 | 61.74 | 56.97 | 70.48 | 35.71 | 62.02 |
| 5 | LTX-2.5 | 82.86 | 58.45 | 55.14 | 67.40 | 30.95 | 58.96 |
| 6 | HunyuanVideo-1.5 | 71.60 | 51.88 | 52.29 | 67.44 | 32.14 | 55.07 |
| 7 | Kling 3.0 Standard | 35.68 | 65.49 | 55.69 | 59.37 | 48.81 | 53.01 |
| 8 | CogVideoX-5B | 70.19 | 37.32 | 47.10 | 63.50 | 7.14 | 45.05 |

## 📦 Installation

Use Python 3.10+ and FFmpeg on your `PATH`. The Python scripts use only the standard library.

```sh
git clone https://github.com/XinyunLiu123/MTS-Bench.git
cd MTS-Bench
python3 -m unittest
```

<a id="dataset"></a>

## 📂 Dataset Preparation

The [I2V](examples/i2v.jsonl) and [T2V](examples/t2v.jsonl) manifests describe the same shovel-and-bucket task. Each JSONL row contains a case ID, modality, task context, and scoring rubric. Supply the generated videos and the original I2V image using the case ID as the filename.

```text
images/spavobench-0000-01.jpg
videos/i2v/spavobench-0000-01.mp4
videos/t2v/spavobench-0000-01.mp4
```

The earlier [SpaVoBench image and instruction collection](https://huggingface.co/datasets/Xinyun-Liu/SpaVoBench) uses the name retained in the frozen prompts. Full evaluation requires matching case rubrics in the format above. This repository includes one example per modality and no media files for inference.

<a id="quick-start"></a>

## 🚀 Quick Start

For live evaluation, set `MTS_ENDPOINT` to the full Chat Completions URL, `MTS_API_KEY` to your access key, and `SOL_MODEL` to your GPT-5.6 Sol deployment ID. The evaluator sends the task, rubric, sampled frames, and any initial image to that endpoint.

```sh
python3 evaluate.py examples/i2v.jsonl --videos videos/i2v --images images \
  --generator my-model --sol-model "$SOL_MODEL" > i2v.jsonl

python3 evaluate.py examples/t2v.jsonl --videos videos/t2v \
  --generator my-model --sol-model "$SOL_MODEL" > t2v.jsonl

python3 aggregate.py i2v.jsonl t2v.jsonl
```

> **Reading the example output**
>
> The example has no prescribed endpoint. TSC has zero eligible cases, so both TSC and Overall are `null`. The other four dimensions still have scores. Failed requests produce `technical_error` and a nonzero exit code.

<a id="dimensions"></a>

## 📐 Evaluation Dimensions

| Dimension | What the evaluator checks |
| :--- | :--- |
| **ISP** · Initial Spatial State Preservation (I2V) | Do early frames preserve the input image’s entities, layout, and viewpoint? |
| **ISR** · Initial Spatial State Realization (T2V) | Does the opening scene establish the entities, relations, and motion specified in the text? |
| **IF** · Spatial Instruction Following | Does the correct actor execute the requested action, direction, and event order under the camera constraints? |
| **SCP** · Spatial Consequence Prediction | Do the additional spatial changes implied by the task and identified in its rubric occur? |
| **DSC** · Dynamic Spatial Consistency | Do identities, trajectories, occlusions, and geometry stay coherent over time? |
| **TSC** · Terminal State Completion | Does the video reach the required endpoint, including an explicit goal, and hold it when required? |

Each modality uses **five** dimensions. The first is ISP for I2V or ISR for T2V. TSC applies only to tasks with a defined endpoint.

## ⚙️ Evaluation Pipeline

![A driving example from initial state and generation prompt through video evaluation and frozen calibration](assets/evaluation.png)

1. [Evaluate](evaluate.py) each video independently. Sol receives 24 chronological frames padded to 224 × 224 pixels, the task context, and the [frozen prompts](prompts/) with the case rubric. The generator name stays hidden.
2. [Score](scoring.py) each valid judgment using the policy below. A failed action counts as task failure. Insufficient visual evidence for the evaluator can yield `unjudgeable`.
3. [Aggregate](aggregate.py) each dimension over cases valid for every compared generator in that modality. Overall is the unweighted mean of the five dimension scores.

## 📈 Dimension-wise Calibration

Sol returns a level `ℓ` from 0 to 3 and a within-level value `u` in [0, 1). The refined value `q = ℓ + u` is an input to selected mappings. [Frozen parameters](calibration.json) convert judgments to grades on [0, 3], which are then scaled to 0–100.

| Mode | ISP / ISR | IF | SCP | DSC | TSC |
| :--- | :--- | :--- | :--- | :--- | :--- |
| I2V | Level | Level | Ordinal on q | Ordinal on ℓ | Level |
| T2V | Level | Level | Ordinal on q | Isotonic on q | Level |

The mappings are specific to the paper’s Sol evaluator. Applying them requires no human labels or refitting.

## 🔬 Reproducing Paper Results

With the original cached judgments for all generators in one directory, recompute Table 3 offline.

```sh
python3 aggregate.py runs/*.jsonl
```

Check the returned `support` counts against the paper. The first four dimensions retain **138 I2V / 142 T2V** cases and TSC retains **33 I2V / 28 T2V**. The full 150-case manifests and reference judgments are separate from this code repository.

The leaderboard follows the printed table. Rounding the cached Gemini Omni Flash T2V results directly to two decimals gives 61.90 for TSC and 72.29 for Overall, each 0.01 below the printed value.

## ➕ Evaluating Your Own Model

Generate one MP4 per case and run [Quick Start](#quick-start) with your manifest, video folder, and a unique `--generator` name. For a fair comparison, pass all runs to the same aggregation command so they share the same eligible cases.

```sh
python3 aggregate.py baseline.jsonl my-model.jsonl
```

## 📄 License

A code license has not yet been selected.

## 📝 Citation

```bibtex
@misc{liu2026mindthespace,
  title  = {Mind the Space: Benchmarking Spatial State Evolution in Video World Models},
  author = {Liu, Xinyun and Wu, Mingyang and Nian, Yi and Yang, Siyuan and Lin, Fangzhou and Tu, Zhengzhong},
  year   = {2026},
  note   = {Preprint}
}
```

## 🙏 Acknowledgements

We thank the annotators who evaluated the videos and the teams behind the video generation models studied in MTS-Bench.
