---
title: Did SpaceX Train Grok on Claude? The AI Model Distillation Fight Explained
seo_title: Did SpaceX Train Grok on Claude? AI Distillation Explained
description: The NYT says SpaceX engineers trained Grok on Claude outputs. What model distillation is, what Musk said, and what it means for developers.
date: 2026-12-31T09:42:00+03:00
updated: 2026-12-31T16:00:00+03:00
tags: [AI, model distillation, Grok, Claude, API terms of service]
cover_alt: Two model boxes linked by an arrow labeled distillation, next to a Terms of Service warning sign; title: AI Distillation.
sources:
  - The Next Web, Musk disputes report on SpaceX’s use of Claude to train Grok | https://thenextweb.com/news/spacex-grok-training-claude-anthropic-distillation
  - Gizmodo, Elon Musk’s SpaceX Secretly Used Claude to Train Grok: Report | https://gizmodo.com/elon-musks-spacex-secretly-used-claude-to-train-grok-report-2000859014
---
Did SpaceX train Grok on Claude? According to a New York Times report published on December 30, SpaceX engineers used outputs from Anthropic’s Claude models to improve Grok for more than a year. The technique is called **model distillation**: you collect a strong model’s answers and train another model on them.

It is one of the most common tricks in AI and one of the most argued-over. This story shows why, and it has practical lessons for anyone who builds on top of model APIs.

## What the report says

The Times says it spoke with more than a dozen current and former SpaceX employees. According to the report:

- One project aimed to collect a million examples of Claude solving coding tasks step by step. It stopped at about 100,000. The full plan would have needed roughly half a trillion tokens and cost millions of dollars, by the Times’ estimate, and hundreds of people worked on projects like it.
- When company access was cut, some engineers switched to personal accounts, then to third-party services that resell other companies’ models, so their use would not trip Anthropic’s alarms.
- Anthropic complained last month, and SpaceX shut those projects down. The Grok training staff were cut off for good, while access for Tesla and some SpaceX engineers came back within days.

Anthropic’s terms forbid using its services to train competing models without written permission. Neither Anthropic nor SpaceX has issued an official statement on the report.

## Musk’s response

On X, Musk wrote: “To be clear, they did not cut us off, I cut them off.” He did not deny that Claude outputs were used, but called the amount “microscopic” and said Grok trains on roughly 130 trillion tokens. He gave no figure for the Claude share. He framed the dispute as one about data ownership, saying AI companies should not gain rights to a company’s data just because their tools touched it. He added that Tesla signed a long-term agreement with Anthropic last week. No details of that deal have been published.

## A complicated relationship

The two companies have been rivals, critics and business partners within the same year. As TNW and Gizmodo lay it out:

- **January:** Anthropic cut xAI’s access to Claude. A SpaceX executive told staff their Anthropic access was gone.
- **February:** Musk merged xAI into SpaceX.
- **April:** Musk testified in court that xAI had “partly” used distillation on OpenAI’s models to train Grok.
- **May:** Anthropic agreed to pay SpaceX $1.25 billion a month for compute from the Colossus 1 data center in Memphis, and many SpaceX engineers had their Claude access restored.
- **July:** Musk posted that he had been “clearly wrong” about Anthropic.
- **October:** Musk said SpaceX’s agent would hand some tasks to Claude. Anthropic reportedly worried this would expose how Claude reasons step by step. The complaint and the cutoff followed within weeks.

There is one more twist: the New York Times is itself suing SpaceX’s AI unit over articles used to train Grok, which is worth keeping in mind when reading the report.

## How distillation actually works

The idea is older than chatbots. In classic **knowledge distillation**, a small “student” model learns to copy a large “teacher” model’s outputs, including how confident the teacher is in each possible answer. The student ends up much cheaper to run while keeping a lot of the teacher’s skill.

With a closed API you never see the teacher’s internals, only its text. So API distillation is really large-scale **synthetic data**: send many prompts, save the answers, and fine-tune your own model on those pairs. The most valuable answers are the ones that show their work. A step-by-step solution to a coding task teaches a student far more than a bare final answer, which is exactly what the SpaceX project was collecting.

Anthropic calls one version of this **active extraction**: prompting the model to lay out its full reasoning so a smaller model can learn from it. In an October report, the company described distillers as “persistent and inventive.”

## Why the AI industry fights about it

Nearly every lab uses distillation internally to make smaller, cheaper versions of its own models. The fight is about doing it to someone else’s model. A frontier model costs billions to train, and distillation lets a competitor capture part of that work for the price of API calls.

That is why US labs have accused Chinese rivals of large-scale covert distillation. In September, Anthropic linked more than 23 million Claude exchanges to the Chinese lab Moonshot. In April, the US government issued a memo pledging to crack down on coordinated campaigns that extract capabilities from American models, and a new law due to take effect within days will put Chinese firms that copy American models on a public list. Providers also defend themselves directly, using classifiers on API traffic to spot covert distillation and cutting off accounts that do it.

The legal footing is mostly contract, not copyright. Anthropic’s standard terms say customers own the outputs they receive, but they also prohibit using them to train competing models without approval. SpaceX’s own enterprise terms forbid training any AI system on Grok’s outputs without permission. In other words, both sides use the same rule they are now arguing over.

## My take as a developer

I build open-source tools in TypeScript and Rust, and LLM APIs are part of my daily workflow. This story is a useful reminder:

1. **You may own the outputs, but not every use of them.** Many providers give you ownership of outputs while banning training of competing models. Read the terms before you build a dataset, and remember that “competing” can be read broadly.
2. **Providers watch for distillation.** They run classifiers on API traffic to flag covert distillation, so large automated scraping can get an account shut down. Routing around a ban through personal accounts or resellers does not make it allowed.
3. **Open-weight models are the cleaner path.** If you want to train a small model of your own, generating data from permissively licensed open-weight models (for example Apache-2.0) keeps you on safer legal ground. Check each model’s license, since some open models have their own limits on using outputs.
4. **Keep a record of where your data came from.** If you fine-tune anything, save which model, version and terms produced each part of your dataset. It is cheap now and very hard to rebuild later.

Distillation is a powerful technique. Whose model you learn from is now a legal question, not just a technical one.
