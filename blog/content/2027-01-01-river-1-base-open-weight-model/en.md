---
title: River-1-Base: How a four-person team trained a 2.66T open-weight model in 60 days
seo_title: River-1-Base: 4 People, 60 Days, a 2.66T Open-Weight Model
description: River-1-Base open-weight model: 2.66T parameters, 1M-token context, ~$7.5M to train. Benchmarks, license and hardware needs.
date: 2027-01-01T15:42:00+03:00
tags: [River-1-Base, open-weight model, River AI, mixture of experts, AI]
cover_alt: Dark navy cover titled “River-1-Base: 4 kişi, 60 gün, 2,66T parametre” (River-1-Base: 4 people, 60 days, 2.66T parameters) with the model’s key specs; on the right, a mixture-of-experts diagram where a token is routed to a few highlighted teal squares out of a large grid of experts.
sources:
  - River AI, River-1-Base | https://river.ai/river-1-base
  - Hugging Face, River-1-Base model card | https://huggingface.co/riverai-org/River-1-Base
  - Implicator.ai, River AI Releases River-1-Base, a 2.66T Open-Weight Model | https://www.implicator.ai/river-ai-river-1-base-open-weight-model-license/
  - Tbreak, River-1-Base: 2.66T Open-Weight AI Model and Local Hardware Needs | https://tbreak.com/river-1-base-open-weight-ai-local-hardware/
---
The last day of 2026 brought one of the biggest open releases of the year: River-1-Base, a 2.66-trillion-parameter open-weight base model from the startup River AI, free to download from Hugging Face. According to the company, a team of four built the whole project, including smaller test models and the training software, in about 60 days, for roughly $7.5 million in compute. In this post I look at what the River-1-Base open-weight model actually is, how it works, what its benchmarks do and don’t prove, the license detail that matters most, and what it means for me as a developer who builds open-source tools in TypeScript and Rust.

## What is River-1-Base?

River-1-Base is a base model that River AI announced on December 31, 2026. A base model continues text. It has not been tuned to follow instructions or to chat, so it is not an assistant you can download today and start asking questions. Someone has to post-train it first.

River says the model focuses on code, math, science and long context. The weights live on Hugging Face at riverai-org/River-1-Base, with no gated access request. According to Implicator.ai, River AI is led by xAI co-founder Igor Babuschkin. It was incorporated in April 2026, raised $1.1 billion in August from investors including Nvidia, and sells a service that trains open models on customers’ own data. It has not named the four people who built the model.

Babuschkin wrote on X: “River AI succeeded at pretraining a new open weight LLM from scratch that beats any other model we’ve tested against.” Perplexity CEO Aravind Srinivas followed with: “We’re going to start post training on this model shortly and roll it onto Perplexity Computer.” He gave no date.

## How it works

River-1-Base is a mixture-of-experts (MoE) model. An MoE model has many small “expert” networks in each layer and routes each token through only a few of them. That keeps the compute per step far smaller than the total parameter count suggests.

Here are the numbers River published:

- **Parameters:** 2.66T total, 52.8B active per token. River calls this 50.4x sparsity and “the highest sparsity of any public autoregressive foundation model.”
- **Architecture:** 62 layers, 1,536 routed experts per layer with top-16 routing, plus 2 shared experts per layer.
- **Engram memory:** about 235B parameters of “Engram” conditional memory at layers 1 and 30.
- **Context:** a native 1,048,576 tokens, so about 1 million.
- **Data:** 15.42T tokens, about 4.88 × 10^24 FLOPs of compute.
- **Hardware:** 2,304 NVIDIA GB300 GPUs.
- **Efficiency:** 57.3% sustained MFU (how much of the hardware’s theoretical throughput was actually used) and a 97.7% median rolling 24-hour goodput.

Those last two numbers interest me as much as the parameter count. One of the hardest parts of large training runs is keeping expensive GPUs from sitting idle through stalls, failures and restarts. If River’s figures hold up, a very small team kept a very large cluster busy for two months.

## $7.5 million and 60 days: reading the numbers right

“Four people, 60 days, $7.5 million” makes a great headline, but the figure needs context. River says training took about 1.38 million GB300 GPU-hours. The $7.5 million comes from pricing those hours at an example rate of $5.45 per hour. At steady-state speed, River puts it closer to $6 million.

As Implicator.ai points out, the number leaves out salaries and earlier experiments, which River doesn’t price. So it would be wrong to say anyone can now train a model like this for $7.5 million. The fair reading is that the final training run cost about that much in compute. Even so, it’s a figure that challenges the idea that frontier-scale pretraining belongs only to the biggest labs.

## What the benchmarks show

River compared its model base-to-base against DeepSeek-V4-Pro-Base, which River says was trained on 33T tokens, against River-1-Base’s 15.42T. The headline results:

- **SWE-bench Verified Func (232 tasks):** 59.91% for River vs. 44.40% for DeepSeek.
- **Aider Polyglot:** 50.22% vs. 48.44%.
- **LiveCodeBench:** 43.17% vs. 39.43%.
- **MATH (4-shot, 5,000 problems):** 82.18% vs. 71.24%.
- **GPQA Diamond:** 57.07% vs. 51.52%.
- **MMLU-Pro (5-shot):** 74.34% vs. 71.98%.
- **LongBench-v2 (256K):** 50.50% vs. 47.71%.

The coding gap is large. But every one of these results comes from River’s own evaluations, and no independent benchmark existed at release. River’s own page also lists where the model falls behind: it trails DeepSeek on SimpleQA and TriviaQA, which test factual recall, and on broad non-English web knowledge. On Paloma100, a 100-language test, it scores worse than Kimi K3.1. And because Moonshot has published no public base checkpoint for Kimi K3.1 Pro, River compared against a post-trained model as an approximation. Some commenters on Hacker News also asked whether River’s training data included distillation traces from Kimi and DeepSeek. That’s a question, not a finding, but it’s one more reason to wait for independent tests before drawing big conclusions.

## The license detail that matters

The model is open-weight, but it doesn’t ship under an unrestricted open-source license. The River Open Model License allows commercial use, research, fine-tuning, reinforcement learning, distillation and redistribution. River’s announcement describes the one condition as distributed derivatives keeping “River” in their name.

Implicator.ai reports that the license file reaches further than the announcement. According to its reading, anyone who uses the model or its “outputs or results” to create, train, fine-tune or improve an AI model must put “River-1” at the start of that model’s name, even if the model is never distributed. For comparison, Meta’s Llama 3.1 license has a similar naming clause, but only for models that are distributed or made available. DeepSeek ships V4 Pro under the MIT license, with no naming rule at all.

The practical takeaway: if you plan to generate synthetic data with River-1-Base and train your own model on it, read the license file itself rather than the announcement.

## Can I run it locally?

Short answer: no. According to Tbreak, the weights take about 5.32 TB on disk, split across 254 safetensors shards, stored in BF16, with some components at higher precision. River’s serving notes list about 1.71 TiB (roughly 1.88 TB) of compressed GPU memory, plus 437.1 GiB (roughly 469 GB) of host memory for two lookup tables, before any other serving overhead. That’s a multi-server data-center setup. Even a 128 GB Mac Studio is nowhere close.

For most of us, access to River-1-Base will come through companies that post-train it and serve it behind an API, which is exactly what Perplexity’s announcement hints at.

## What it means for developers

Reading about this release, I jotted down a few notes for myself.

1. **Large-scale pretraining isn’t only for huge teams anymore.** Four people pretraining a model at this scale shows what small teams can do with good tooling and solid infrastructure engineering. As someone who builds open-source tools, I find that encouraging. Of course, not everyone has $1.1 billion in funding and 2,304 GB300s. But the message that the bottleneck is infrastructure quality more than headcount is an important one.
2. **A base model isn’t a product.** Downloading River-1-Base expecting a coding assistant would be a mistake. Its real value is as a strong starting point for teams that will post-train it. I wouldn’t be surprised to see instruction-tuned models and APIs built on it in the coming weeks.
3. **Test benchmarks against your own work.** A high SWE-bench score doesn’t mean a model will do well in your TypeScript monorepo or your Rust project. Whenever a new model arrives, I turn a few real tasks from my own repositories into a small eval set and compare models on it. When an API built on River shows up, that is the fairest way to try it.
4. **Long context plus a code focus suits agents.** A native 1-million-token context and code-heavy training point in the right direction for agents that need to read a whole codebase at once. I’m curious how a coding agent built on top of this model will actually perform.
5. **Read the license against your toolchain.** If model outputs flow through your data pipeline, a clause about “outputs” can affect the whole chain. In my open-source projects I list the licenses of the models I use in the README, and with a naming requirement like River’s, that matters even more.

## Conclusion

River-1-Base raises an interesting question about scale and team size in AI: if four people can pretrain a model this large in two months on about $7.5 million of compute, how does the competition change? The company’s results look strong, especially in code and math, but they are all River’s own tests, and independent evaluations haven’t arrived yet. The license also reaches further than the announcement says. My advice as a developer: be excited, but wait for independent benchmarks, read the license yourself, and once an API appears, try the model on your own real tasks.
