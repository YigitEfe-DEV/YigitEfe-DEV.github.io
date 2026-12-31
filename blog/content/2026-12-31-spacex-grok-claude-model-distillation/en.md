---
title: Did SpaceX Train Grok on Claude? The AI Model Distillation Fight Explained
description: The NYT says SpaceX engineers trained Grok on Claude outputs. What model distillation is, what Musk said, and what it means for developers.
date: 2026-12-31T09:42:00+03:00
tags: [AI, model distillation, Grok, Claude, API terms of service]
cover_alt: Two model boxes linked by an arrow labeled distillation, next to a Terms of Service warning sign; title: AI Distillation.
sources:
  - The Next Web, Musk disputes report on SpaceX’s use of Claude to train Grok | https://thenextweb.com/news/spacex-grok-training-claude-anthropic-distillation
  - Gizmodo, Elon Musk’s SpaceX Secretly Used Claude to Train Grok: Report | https://gizmodo.com/elon-musks-spacex-secretly-used-claude-to-train-grok-report-2000859014
---
Did SpaceX train Grok on Claude? According to a New York Times report published on December 30, SpaceX engineers used outputs from Anthropic’s Claude models to improve Grok for more than a year. The technique is called **model distillation**: you collect a strong model’s answers and train another model on them.

## What the report says

The Times says it spoke with more than a dozen current and former SpaceX employees. According to the report:

- One project aimed to collect a million examples of Claude solving coding tasks step by step. It stopped at about 100,000.
- When company access was cut, some engineers switched to personal accounts, then to third-party services that resell other companies’ models.
- Anthropic complained last month, and SpaceX shut those projects down.

Anthropic’s terms forbid using its services to train competing models without written permission. Neither Anthropic nor SpaceX has issued an official statement on the report.

## Musk’s response

On X, Musk wrote: “To be clear, they did not cut us off, I cut them off.” He did not deny that Claude outputs were used, but called the amount “microscopic” and said Grok trains on roughly 130 trillion tokens. He framed the dispute as one about data ownership, and added that Tesla signed a long-term agreement with Anthropic last week. No details of that deal have been published.

## My take as a developer

I build open-source tools in TypeScript and Rust, and LLM APIs are part of my daily workflow. This story is a useful reminder:

1. **You may own the outputs, but not every use of them.** Many providers give you ownership of outputs while banning training of competing models. Read the terms before you build a dataset.
2. **Providers watch for distillation.** They run classifiers on API traffic to flag covert distillation, so large automated scraping can get an account shut down.
3. **Open-weight models are the cleaner path.** If you want to train a small model of your own, generating data from permissively licensed open-weight models (for example Apache-2.0) keeps you on safer legal ground.

Distillation is a powerful technique. Whose model you learn from is now a legal question, not just a technical one.
