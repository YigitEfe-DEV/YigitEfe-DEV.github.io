---
title: Gemini Code Stolen, Anthropic Puts Security First: AI Lab Security Is the 2027 Priority
seo_title: Gemini Code Stolen, Anthropic Puts Security First
description: Google says Gemini model code was stolen and Anthropic stopped similar attacks. Why AI lab security is now the 2027 priority for developers.
date: 2026-12-31T21:42:00+03:00
tags: [AI security, Google Gemini, Anthropic, cybersecurity, developer security]
cover_alt: An orange shield and padlock on a dark navy background with network nodes and binary code, next to the headline “Gemini code stolen, Anthropic puts security first”.
sources:
  - The Next Web, Google says an attacker stole code from two Gemini AI models | https://thenextweb.com/news/google-gemini-4-code-stolen-hydrogen-carbon-breach
  - The Next Web, Hackers also tried to break into Anthropic and failed, Reuters reports | https://thenextweb.com/news/anthropic-hacking-attempts-google-gemini-theft-reuters
  - ETV Bharat (ANI), Anthropic CEO Dario Amodei says AI security a must even if development slows down | https://www.etvbharat.com/en/technology/making-security-top-priority-anthropic-ceo-dario-amodei-says-ai-security-a-must-even-if-development-slows-down-enn26123101242
  - Dario Amodei, We Must Pace the Frontier, Part 2 | https://darioamodei.com/post/we-must-pace-the-frontier-part-2
---
AI lab security stopped being an abstract debate in the last week of 2026. Google disclosed that an attacker copied code from two Gemini models over Christmas. A day later, Reuters reported that similar attempts hit Anthropic and were stopped. Then Anthropic CEO Dario Amodei said the company will make security its top priority in 2027, even if that slows model development. Here is what happened, what we know and don’t know, and what it means for developers like me who build open-source tools in TypeScript and Rust.

## What happened with the Gemini code theft?

In a blog post on Tuesday, December 29, Google said an attacker copied code from two of its Gemini models on December 24 and 25. According to TNW, the models were Gemini 4 Hydrogen and Gemini 4 Carbon. The attacker got into a testing environment by exploiting what Google called “a vulnerability involving an employee credential.” Google did not explain further.

The key line in Google’s statement: “There are no signs of model tampering, insider involvement, or unauthorized access to customer, user, or training data.” Google says it blocked the attacker’s access, has seen no sign that its other models, including unreleased ones, were touched, and that its products are working normally. Alphabet reported the incident to the US Securities and Exchange Commission as a material cybersecurity incident. Google says it is also working with law enforcement.

There are real gaps. Google has not said exactly what was taken. The biggest open question is whether model weights left the building along with the code. Google hasn’t said.

## Anthropic says it stopped similar attempts

On December 30, Reuters reported, citing an unnamed source, that hackers tried to break into Anthropic’s systems around the same time as the Google attack. According to that source, Anthropic spotted the attempts and stopped them. The source said Anthropic’s source code, models, model weights, and customer and staff data were not affected. Reuters described the attempts as similar to the Google intrusion, but could not establish whether the same attacker was behind both.

Google’s own wording points to something wider. The company said it had seen “attempts to access, distill, or exfiltrate code of AI models from Google and other AI companies.” It didn’t name the other companies. This looks less like one targeted break-in and more like a campaign across the industry.

## Dario Amodei: security becomes priority number one

The same day, Amodei posted on X. The main points:

- Anthropic is “making security its top priority in the new year,” and has been moving some of its best capabilities staff to security over the past few months.
- “We plan to increase this prioritisation even further in January.”
- “We have avoided being compromised by this week’s attacks.”
- “Having a lead is pointless if IP and models can simply be stolen.”
- The right response is to “greatly ramp up our investment in security, even if it slows down model development.”
- The industry needs “a Race to the Top on security.”

He also said Anthropic is “broadly supportive of legislation” that would tie the R&D compute available to AI labs to security milestones or standards. That is a company openly asking for a rule that could constrain itself. The scale of that shift is in Amodei’s own November essay, “We Must Pace the Frontier, Part 2”: in recent months Anthropic moved dozens of technical employees from RL, pretraining and inference to alignment, security, monitoring and safeguards projects for the indefinite future, and it is now moving over 100 more. The same essay says the company has found and fixed over 18,000 security issues in its internal systems, set up highly restricted computing clusters to make model weights much harder to steal, and delayed pretraining of its next model by at least six weeks, from November to January.

## Background: this isn’t the first attack

Lay out the last few months side by side and the pattern gets clearer:

- **September:** Anthropic reported that a Russian-speaking criminal group attacked about 30 AI companies in four days, trying to get a pre-release Claude model. In Anthropic’s words: “The actor never gained access; every attempted path failed.” The same group did breach another AI company’s test system and stole keys used to access several AI models.
- **November:** Mistral confirmed on December 27 that an intruder reached some customers’ coding workspaces in early November.
- **December:** The US National Security Agency said foreign intelligence services are targeting American AI labs. The Financial Times reported that OpenAI and Anthropic reach level three at most on RAND’s five-level security scale.

No public link connects these incidents. The direction is obvious anyway: frontier models are now among the most valuable targets for both states and criminal groups.

The politics are moving fast too. The US House Energy and Commerce Committee will hold an AI hearing on February 9, 2027, with the CEOs of Google, OpenAI, Meta, Anthropic, and SpaceX. It’s easy to guess this week will be on the agenda.

## Why code versus weights matters

Headlines say “code stolen,” but in an AI model, code and weights are very different things. Code describes the training loop, the model architecture, the data pipelines, and the serving stack. It’s valuable because it captures years of engineering decisions. Weights are the result of training: billions of numbers. Anyone with the weights and enough compute can run a working copy of the model on their own hardware.

That’s why Google’s silence on weights matters. If only code was taken, the attacker got the recipe but not the finished dish. If weights went too, a training run that cost a fortune changed hands in a single copy operation. Google’s mention of distillation fits here as well: groups that can’t steal weights can still harvest a model’s outputs at scale and train a smaller model on them.

## What this means for developers

Here’s my own take. I build small open-source tools, not billion-dollar models. But two phrases in Google’s statement felt very familiar: “employee credential” and “testing environment.” At a company with one of the largest security teams in the world, the weak link was a person’s credential and a test system that wasn’t guarded like production. In our own projects, that’s usually exactly where the risk sits too.

Concrete lessons I’m taking from this week:

- **Cut down long-lived keys.** In CI/CD, use short-lived tokens, such as GitHub Actions’ OIDC support, instead of permanent access keys. If one leaks, it should be useless within hours.
- **Protect staging like production.** Permissions loosened because “it’s only staging” are an attacker’s first stop. Apply least privilege to test environments as well.
- **Automate secret scanning.** Add tools like Gitleaks or TruffleHog to a pre-commit hook and to CI. A key that lands in a repo can sit there for years before anyone notices.
- **Watch your dependency chain.** In Rust, cargo audit and cargo deny; in TypeScript, npm audit and regular lockfile reviews are basic hygiene. For packages you publish, npm provenance or Sigstore signatures prove to users that a release really came from you.
- **Use hardware keys.** Hardware-backed two-factor on your GitHub, npm, and crates.io accounts, instead of SMS, is the single most effective step against phishing.
- **Isolate AI API keys.** LLM API keys are money now. Give each project its own key, a spending cap, and usage alerts.

Amodei’s line that a lead is pointless if IP can be stolen applies to small projects too. In open source, our code is already public. Our publishing keys, registry accounts, and CI secrets are not. An attacker shipping a malicious release under your name does far more damage than someone copying your code.

## What could change in 2027?

I’d watch three things in the coming months. First, the results of Google’s investigation, especially whether weights were taken. Second, whether the idea of tying compute to security standards turns into an actual bill. That could make security audits something close to a licence requirement for large labs. Third, release pace. Amodei openly accepts that security may slow development. If other labs follow, 2027 could bring fewer model releases, guarded much more tightly.

For developers, the message is simple. In the AI era, our most valuable assets are not just our code, but the keys that give access to that code and to the models we use. As we head into 2027, I’d add one line to your to-do list: review the secrets and access permissions across all your projects, once, this week.
