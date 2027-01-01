---
title: Grok 5 beta is out: how close does the 1.8T-parameter Grok 5 get to Claude and GPT?
seo_title: Grok 5 Beta: Price, Benchmarks and What It Means for Devs
description: Grok 5 beta is live: a 1.8T looped transformer at $2/$6 per 1M tokens, five points behind Opus 5.6. What it means for developers.
date: 2027-01-01T03:42:00+03:00
tags: [Grok 5, SpaceXSI, AI models, LLM API, coding assistants]
cover_alt: Dark navy cover titled “Grok 5 beta çıktı” with a bar chart of Artificial Analysis Intelligence Index scores: Opus 5.6 (65), Fable 5.2 (62), GPT-6.3 Astra (61), Grok 5 (60), Gemini 4 Neon (59) and Grok 4.7 (34), with Grok 5 highlighted in orange.
sources:
  - SpaceXSI, Grok 5 announcement | https://spacexsi.com/news/grok-5
  - SiliconANGLE, SpaceXSI opens Grok 5 beta | https://siliconangle.com/2026/12/31/spacexsi-opens-grok-5-beta-claiming-top-results-on-spacex-and-tesla-engineering-tests
  - Techmeme, Artificial Analysis on Grok 5 | https://www.techmeme.com/261231/p22
---
While most of us were busy with New Year’s plans, SpaceXSI shipped one more thing before 2026 ended: Grok 5 beta launched on December 31, 2026. The company calls it “a new frontier model for coding, engineering, and knowledge work.” Grok 5 is a 1.8-trillion-parameter “looped transformer,” priced at $2 per million input tokens and $6 per million output tokens, with both rates cut in half for the beta. On the independent Artificial Analysis Intelligence Index it scores 60, good for fourth place. Here is what Grok 5 is, where the numbers come from, and what it means to me as someone who builds open-source tools in TypeScript and Rust.

## What is Grok 5, and who can use it?

Grok 5 is the new flagship model from SpaceXSI, Elon Musk’s AI company. Quick refresher: SpaceX acquired xAI in February, and the AI unit took the SpaceXSI name in October. The Grok brand stayed the same, but the company behind it did not.

The model is in beta. According to SpaceXSI’s announcement, anyone can apply through grok.com, and enterprise customers go through their account teams. SiliconANGLE reports that subscribers to the $200-a-month Ultra plan already have access. Beta testers can also use Grok 5 inside Grok Build, SpaceXSI’s coding app, and in Grok Bot. For developers, API keys live at console.x.ai and the docs at docs.grok.com.

## Pricing might be the real headline

Benchmark tables are the shop window of every launch, but the first page I open as a developer is pricing. Grok 5’s standard API rates:

- **Input:** $2 per million tokens
- **Output:** $6 per million tokens
- **Cached input:** $0.20 per million tokens
- **Beta discount:** 50% off these rates for the beta, with higher usage limits
- **Long context (1M tokens):** 3x the standard price after the beta ends

SpaceXSI also publishes cost-per-task comparisons. On CodeBench 4.1 it says one task costs $4.27 with Grok 5 versus $15.62 with Claude Opus 5.6. On AA-Briefcase it lists $7.93 for Grok 5, $17.58 for GPT-6.3 Astra and $22.29 for Opus 5.6. These are the company’s own measurements, so treat them with care, but the direction is clear: SpaceXSI is not claiming to be the smartest model. It is claiming to be the cheapest at this level of intelligence.

The $0.20 cached-input rate deserves attention too. In agent workflows, the same system prompt, tool definitions and code context get sent to the model again and again, so most of the bill is cached input. I see this in my own tools: an agent working over a large codebase pays more for repeated context than for new tokens.

## Benchmarks: strong, but not on top

Two numbers will drive most of the conversation about Grok 5. The first comes from an independent source. On the Artificial Analysis Intelligence Index, Grok 5 scores 60. In the ranking SiliconANGLE reports, Claude Opus 5.6 leads with 65, Fable 5.2 is second with 62 and GPT-6.3 Astra is third with 61. Grok 5 is fourth, with Gemini 4 Neon right behind at 59. According to the commentary Techmeme gathered, Artificial Analysis says Grok 5 jumped 25 points over its predecessor and is especially strong at agentic knowledge work, coding and scientific reasoning.

That is a big jump. In SpaceXSI’s own table, Grok 4.7 scores 34 on the index. SiliconANGLE notes that Grok 4.7 trailed Opus 5.6 by roughly 30 points, and Grok 5 cuts that gap to about five. Grok 5 also took first place on AA-Briefcase, Artificial Analysis’s test of long-running agentic knowledge work, with an Elo of 1,822, and its 6% hallucination rate is among the lowest the firm has measured.

The second key number comes from the company’s own tests. SpaceXSI says Grok 5 scored 85.3% on TeslaBench, which is built from the work of Tesla engineers writing embedded software for vehicles and Optimus robots, versus 82.7% for Opus 5.6. On SpaceX’s guidance, navigation and control (GNC) evaluation, Grok 5 reached 94.8%, up from 33.1% for Grok 4.7. These tests are not public and have not been independently verified, so I read them as claims.

The rest of the table needs a balanced read as well. In SpaceXSI’s own published results, Opus 5.6 leads on HLE-Diamond reasoning (75.9% versus 60.2%) and on Terminal-Bench 4.1 (73.7% versus 67.7%). On CodeBench 4.1, Grok 5 (67.5%) and GPT-6.3 Astra (67.7%) are nearly tied. So Grok 5 does not win everywhere, but it is now in the top four, and much cheaper.

## How it works: what is a “looped transformer”?

The most interesting word on the technical side is “looped.” In a standard transformer, data passes through each layer once. As SiliconANGLE explains, Grok 5 instead reruns the same block of layers several times, which adds processing depth without adding parameters. Think of it like a loop: run the same function over the input a few times and refine the representation a little on each pass.

The result: at 1.8 trillion parameters, Grok 5 is smaller than Grok 4.7 (2.1 trillion) yet scores higher. Other figures from SpaceXSI:

- **Training data:** 100 trillion tokens
- **Hardware:** 11 days of training on 220,000 NVIDIA GPUs, with an architecture designed for NVIDIA GB300 NVL72 racks
- **Software:** the first model on the company’s new in-house C++ training stack
- **Efficiency:** the median rack ran at 86% of its rated 136 kW during training
- **Inference:** an in-house engine written in pure CUDA and inline PTX, serving 5x more tokens per GPU than Grok 4.7

That 5x tokens-per-GPU figure also explains how the price can be this low. A smaller model, a leaner inference engine and high hardware utilization together push down the cost per million tokens. As someone who does low-level performance work in Rust, I find it notable that a company writes its inference engine down at the PTX level: dropping general-purpose frameworks for hardware-specific code pays off once you operate at this scale.

## Context: the last move of the year in the AI race

Grok 5 makes more sense in context. In November, Musk called Claude Opus 5.5 “a masterpiece” and predicted Grok 5 would overtake it within two or three months. According to SiliconANGLE, Grok 5 now sits five points above Opus 5.5 on the index, so part of that prediction held. But Anthropic shipped Opus 5.6 in the meantime, and the top spot did not change hands. Musk, as Techmeme reports, says there is “a clear path to #1.”

There is also a curious detail. According to SiliconANGLE, under a deal signed in May, Anthropic rents all the capacity of Colossus 1, the Memphis supercomputer SpaceXSI inherited from xAI, while SpaceXSI trains its own models on the newer Colossus 2. Two rivals are competing and doing business at the same time. In AI infrastructure, tangled relationships like this are becoming normal.

## The safety side

SpaceXSI says Grok 5 was tested for biological risk, cybersecurity, child safety and self-harm. Some high-risk areas were reviewed by independent external evaluators, and cyber use has dedicated safeguards against offensive misuse. In the company’s table, harmful compliance in long-horizon jailbreak attempts dropped from 0.65% on Grok 4.7 to 0.00% on Grok 5. A more detailed model card has not been published yet, and the company says it will follow. I’d want to see that model card before putting the model into production, because that is usually where the limitations are written down.

## What it means for developers

To me, Grok 5’s real impact is more price pressure at the frontier. A few concrete takeaways:

1. **Abstract your model layer.** In my TypeScript tools I try to keep model calls behind a single interface. When a new model like Grok 5 arrives, being able to change one config line and run it against my own test set is a big advantage. If you haven’t baked one provider’s SDK into every corner of your code, trying Grok 5 this week takes minutes.
2. **Build your own benchmark.** Vendor tables point you in a direction, but they are not enough to decide. Pick 20 to 30 real tasks from your own projects, run them on each model, and measure accuracy and cost per task. That is the only way to see whether the $4.27 CodeBench claim holds up on your codebase.
3. **Don’t design around beta pricing.** The 50% discount is temporary, and we already know long context will cost 3x after the beta. Build a product around beta rates and your costs could double overnight when the discount ends, and more than that for long context.
4. **Take caching seriously.** To benefit from the $0.20 cached rate, structure prompts with the stable part first and the changing part last. In agent loops, that one change can cut the bill noticeably.
5. **Don’t lock into one provider.** The top five models on Artificial Analysis are now only a few points apart, which means the best model can change from month to month. That is why my open-source tools prioritize supporting several providers and falling back to another model.

## Conclusion

Grok 5 closes 2026 on a strong note for SpaceXSI: a model that reaches the independent top four, smaller than its predecessor but smarter, and much cheaper than its rivals. Anthropic and OpenAI still hold the top spots, and the company’s most striking claims rest on its own tests. For developers, though, the message is clear: frontier-level intelligence keeps getting cheaper every month. Running your own small test set against Grok 5 this week is the quickest way to see whether the claims hold up for your work.
