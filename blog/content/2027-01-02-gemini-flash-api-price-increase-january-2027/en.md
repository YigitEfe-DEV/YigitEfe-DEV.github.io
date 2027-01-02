---
title: Gemini Flash API prices doubled on January 1, 2027: what developers pay now and what to do about it
seo_title: Gemini Flash API Prices Doubled on January 1, 2027
description: Gemini 3.8 Flash and 3.6 Flash API prices doubled on January 1, 2027. The new rates, a cost example, and the options developers have now.
date: 2027-01-02T03:45:00+03:00
tags: [Gemini API, Gemini 3.8 Flash, API pricing, Google AI Studio, LLM costs]
cover_alt: Dark navy cover with the headline “Gemini Flash API prices doubled” and a bar chart showing input rising from $0.75 to $1.50 and output from $3.75 to $7.50 per million tokens.
sources:
  - Google AI Studio, Gemini Developer API pricing | https://aistudio.google.com/docs/pricing
  - Google Blog, Gemini 3.8 Flash and 3.8 Flash Cyber | https://blog.google/innovation-and-ai/models-and-research/gemini-models/3-8-flash-and-3-8-flash-cyber/
  - OpenAI, Deprecations | https://developers.openai.com/api/docs/deprecations
  - TS2, Google doubles Gemini 3.8 Flash API prices as introductory rates end | https://ts2.tech/en/google-doubles-gemini-3-8-flash-api-prices-as-introductory-rates-end/
  - Trend & Ticker, Gemini 3.8 Flash price doubles to $1.50 input | https://trendandticker.com/news/technology/2027-01-01/alphabet-googl-gemini-3-8-flash-price-doubles-hydrogen
  - DEV Community, What else changes in January 2027 | https://dev.to/helmhubtools/gemini-38-flash-api-prices-double-on-january-1-2027-what-it-costs-and-what-else-changes-in-27ll
  - DeepLearning.AI The Batch, Carbon, Hydrogen, Neon, oh my | https://www.deeplearning.ai/the-batch/carbon-hydrogen-neon-oh-my/
---
The first price hike of the year landed on developers’ bills. Gemini 3.8 Flash API prices doubled on January 1, 2027. According to Google’s AI Studio pricing page, the paid Standard tier now charges $1.50 per million input tokens, up from $0.75, and $7.50 per million output tokens, up from $3.75. Gemini 3.6 Flash got the exact same increase, and context caching, Batch and Flex rates all doubled with it.

None of this should be a surprise. When Google launched Gemini 3.8 Flash on September 2, 2026, its announcement said plainly that these were introductory prices and that they would expire on December 31, 2026. Still, plenty of products were built on the cheap rate over the last four months without that date on anyone’s calendar. I build open-source tools in TypeScript and Rust, so I read the news with two questions in mind: how much does the bill actually change, and is Flash still the obvious choice? Here is what I found.

## What changed: the new rates at a glance

Prices per 1 million tokens, through December 31, 2026 and from January 1, 2027:

- **Input:** $0.75 → $1.50
- **Output (including thinking tokens):** $3.75 → $7.50
- **Cached input:** $0.075 → $0.15
- **Cache storage (per hour):** $0.50 → $1.00
- **Batch/Flex input:** $0.375 → $0.75
- **Batch/Flex output:** $1.875 → $3.75
- **Priority input:** $1.35 → $2.70
- **Priority output:** $6.75 → $13.50

The figures come from Google’s Gemini Developer API pricing page, and Gemini 3.6 Flash has identical rates.

Google Cloud’s Vertex AI tells the same story. TS2 reports that on non-global endpoints, input went from $0.825 to $1.65 and output from $4.125 to $8.25, with the same January 1 increase listed for Gemini 3.7 Flash. Trend & Ticker adds that text-to-speech prices doubled too: Gemini 3.8 Flash TTS audio output went from $9 to $18, and Flash-Lite TTS from $6 to $12. A guide on DEV Community confirms that both TTS models were part of the January 1 change.

What didn’t change matters just as much. The free tier is still there: per the pricing page, input, output and caching for 3.8 Flash and 3.6 Flash remain free of charge on the free tier. The catch is that content sent on the free tier is used by Google to improve its products, so it isn’t a real escape hatch for anything that handles customer data. Gemini 3.5 Flash-Lite ($0.30 input, $2.50 output) and 3.1 Flash-Lite ($0.25 input, $1.50 output) kept their prices.

## What it does to your bill

“Double” is easy to say, but the numbers make it real. Take TS2’s example of 20 million uncached input tokens and 5 million output tokens:

- **Old rates:** 20 × $0.75 + 5 × $3.75 = $15 + $18.75 = $33.75
- **New rates:** 20 × $1.50 + 5 × $7.50 = $30 + $37.50 = $67.50

There’s a detail that’s easy to miss here. Google bills reasoning tokens at the output rate, and output costs five times as much as input. An agent running at a high thinking level can burn through a lot of expensive tokens behind a short visible answer. Google itself says the model may use more tokens at higher effort levels. If you run a coding agent, long tasks or multi-step tool calls, the output line is where you’ll feel this most.

## The real story: Flash now costs the same as Gemini 4 Hydrogen

To me, the most interesting part isn’t the increase itself but where the new price lands. Google’s pricing page lists Gemini 4 Hydrogen at $1.50 per million input tokens and $7.50 per million output tokens. Yesterday Flash cost half as much as Hydrogen. Today they cost the same.

Hydrogen is the fast, low-cost member of the Gemini 4 family, released on November 12, 2026. According to DeepLearning.AI’s newsletter The Batch, it was adapted from Carbon and built for coding and agentic work. It has a 1-million-token context window, a default output limit of 64,000 tokens, and accepts text, images, audio and video. Artificial Analysis measured it at 173 tokens per second at its fastest setting, and it scored 51 on the Intelligence Index at high reasoning.

Gemini 3.8 Flash is no slouch either. Google says it beats most larger frontier models on DeepSWE v1.1, a long-horizon software engineering benchmark, and it scored 54.9% on HLE-Verified. But if you’re paying the same money either way, there’s a strong reason to test the newer generation on your own workload.

One caveat: Gemini 4 has its own change coming. The pricing page says that starting January 12, 2027, cache writes on all Gemini 4 models will cost 1.25 times your service tier’s base input rate, and you can opt out of cache writes in advance. If you’re weighing a move to Hydrogen, factor that line in.

## Other January dates worth a calendar entry

Google isn’t the only provider changing things this month. OpenAI’s deprecations page lists several shutdowns:

- **January 6:** tts-1, tts-1-hd and gpt-4o-mini-tts shut down. The suggested replacement is gpt-realtime-2.1-mini, which per the page doesn’t run on /v1/audio/speech and needs the Realtime API.
- **January 14:** gpt-4o, gpt-4o-mini, gpt-4.1 and gpt-4.1-mini shut down, with gpt-6-luna as the suggested replacement.
- **January 20:** gpt-realtime, gpt-audio and their mini versions shut down, replaced by gpt-realtime-2.1 and gpt-audio-1.5.

So a lot of teams will be juggling two things this month: a bigger Google bill and model migrations on OpenAI. Both point to the same lesson. Model names and pricing assumptions shouldn’t be buried deep in your code.

## What developers can do now

This is the short list I’m working from for my own projects:

1. **Measure first.** Pull last month’s input and output token counts from your AI Studio or Cloud billing. If output tokens, especially thinking tokens, make up a big share, the increase hits you harder than average.
2. **Move non-urgent work to Batch.** Batch and Flex are still half the Standard rate. If you move a nightly summarization, classification or enrichment job to Batch, you’re effectively still paying the old Standard price.
3. **Route simple tasks to Flash-Lite.** Not every request needs your strongest model. At the new rates, 3.5 Flash-Lite is 5 times cheaper than 3.8 Flash on input and 3 times cheaper on output. It’s a good fit for tagging, short translations and format conversion.
4. **Test Hydrogen on your own data.** A newer model now sits at the same price. Build a set of 50 to 100 real requests from your product and run both models side by side. That will tell you more than any benchmark table.
5. **Pick the thinking level on purpose.** A high effort level isn’t needed for every call. Google suggests lower levels to cut token overhead, and dropping to low for simple answers cuts your output bill directly.
6. **Move model choice into config.** In my TypeScript projects I prefer a small router over hard-coded model names:

```ts
// Model names are placeholders; check the real IDs on the pricing page
type Task = "classify" | "summarize" | "agent";

const MODELS: Record<Task, string> = {
  classify: process.env.MODEL_CLASSIFY ?? "flash-lite-model-id",
  summarize: process.env.MODEL_SUMMARIZE ?? "flash-model-id",
  agent: process.env.MODEL_AGENT ?? "hydrogen-model-id",
};

export const pickModel = (task: Task): string => MODELS[task];
```

When a price changes or a model is retired, you change an environment variable instead of your code. In Rust, the same idea works with an enum and a config file.

7. **Set a budget alert.** Price changes are usually announced in advance, but most people notice them when the invoice arrives. A monthly budget with a threshold alert in your cloud account takes a few minutes to set up.

## What this price hike tells us

There’s a bigger lesson here. Introductory pricing has become a common pattern for AI APIs: a new model launches cheap, developers build on it, and then the price moves to its real level. In Google’s case it wasn’t hidden; the plan was announced on day one. But when you plan a product, budget for the price after the introductory period ends, not the price you see today.

For anyone building from Turkey, there’s one more layer: these prices are in US dollars. Combined with the exchange rate, a doubling looks even bigger in a small team’s budget. That’s why thinking ahead about model choice, caching and batch jobs is real money for small teams.

## Conclusion

As of January 1, 2027, Gemini 3.8 Flash and 3.6 Flash cost twice as much on the paid tier. The free tier, the Batch discount and Flash-Lite prices are unchanged. Most importantly, Flash now costs exactly the same as Gemini 4 Hydrogen. My advice is simple: measure your bill, move non-urgent work to Batch and simple work to Flash-Lite, and test Hydrogen on your own workload now that it costs the same. Then pull the model name out of your code and into config, so the next price change is a one-line fix.
