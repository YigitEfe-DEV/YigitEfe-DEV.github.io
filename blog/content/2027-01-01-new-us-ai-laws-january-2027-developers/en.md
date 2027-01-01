---
title: New US AI laws take effect January 1, 2027: what actually changes for developers
seo_title: New US AI Laws From January 1, 2027: What Changes for Devs
description: New AI laws took effect January 1, 2027 in New York, Illinois, Colorado and California. What they mean for chatbot, model and tool builders.
date: 2027-01-01T21:45:00+03:00
tags: [AI laws, RAISE Act, AI regulation, chatbots, developers]
cover_alt: Dark navy cover with the headline “New US AI laws take effect” and four cards for the New York, Illinois, Colorado and California laws.
sources:
  - New York State Senate, A9449 (RAISE Act amendment, chapter 96 of 2026) | https://www.nysenate.gov/legislation/bills/2025/A9449
  - LegiScan, Illinois SB 315, Artificial Intelligence Safety Measures Act | https://legiscan.com/IL/bill/SB315/2025
  - Colorado General Assembly, HB26-1263, Conversational Artificial Intelligence Service Operator Requirements | https://leg.colorado.gov/bills/HB26-1263
  - Colorado General Assembly, SB26-189, Automated Decision-Making Technology | https://leg.colorado.gov/bills/SB26-189
  - Newsweek, List of major new AI laws going into effect in 2027 | https://www.newsweek.com/list-of-major-new-ai-laws-going-into-effect-in-2027-12905352
  - Cloud Security Alliance, research note on the RAISE Act’s first day | https://labs.cloudsecurityalliance.org/research/csa-research-note-raise-act-effective-state-ai-laws-jan2027/
  - Skadden, Illinois enacts AI safety law, first state to mandate independent third-party audits | https://www.skadden.com/insights/publications/2026/07/illinois-enacts-ai-safety-law-becoming-first-state
  - Davis Wright Tremaine, Colorado AI Act repeal and new transparency law | https://www.dwt.com/blogs/privacy--security-law-blog/2026/05/colorado-ai-act-repeal-new-transparency-law
  - Morrison Foerster, California revamps AI transparency requirements | https://www.mofo.com/resources/insights/261001-california-revamps-ai-transparency-requirements
  - California Lawyers Association, Summaries of California 2026 privacy, AI and technology bills | https://calawyers.org/privacy-law/summaries-of-california-2026-privacy-ai-and-other-technology-related-bills/
  - AI Product Accelerator, New AI laws start January 1: what small AI builders should check | https://www.aiproductaccelerator.com/blog/new-ai-laws-start-january-1-what-small-ai-builders-should-check
---
The new year changed more than the calendar. New AI laws took effect across the US on January 1, 2027: New York’s RAISE Act, Illinois’s Artificial Intelligence Safety Measures Act, Colorado’s chatbot and automated-decision rules, and the next phase of California’s content provenance requirements all started on the same day. There is still no federal AI law in the US, so the states are filling the gap. According to Newsweek’s roundup, nine separate AI laws kick in across four states during 2027.

I build open-source tools in TypeScript and Rust, so I read the coverage with one question in mind: do any of these laws actually touch a developer like me? The short answer: if you are not training a giant model yourself, the headline rules don’t reach you. But if you ship a chatbot, build a tool that feeds into hiring or lending decisions, or make anything that generates images, the picture changes. Below I go through who each law covers and what you can do about it in practice.

## New York’s RAISE Act: the 72-hour rule for frontier models

The law everyone is talking about is New York’s RAISE Act. An amendment signed in March 2026 brought it close to California’s SB 53, and it took effect in that form on January 1, 2027. The Cloud Security Alliance published a research note on day one that lays out the two groups the law defines:

- **Frontier developer:** a company that has trained, or started training, a foundation model using more than 10^26 operations.
- **Large frontier developer:** a frontier developer that, together with its affiliates, had more than $500 million in revenue the previous year.

Large frontier developers must register with the state through the RAISE Portal, which opened in November 2026. Critical safety incidents have to be reported within 72 hours, and notices of imminent danger within 24 hours. A transparency report goes out whenever a new or substantially modified model is deployed. Fines reach $1 million for a first violation and $3 million for later ones, enforced by the state Attorney General. The regulator is a new office inside New York’s Department of Financial Services.

The definition of “catastrophic risk” is worth reading too: a model contributing to more than 50 deaths or serious injuries, or more than $1 billion in property damage, in a single incident. The scenarios covered are help with chemical, biological, radiological or nuclear weapons, autonomous cyberattacks, and a model escaping its developer’s control.

One detail matters for developers. Per the CSA note, the 10^26 count includes later fine-tuning and reinforcement learning. So someone who takes a very large open model and trains it heavily could, in theory, creep toward the threshold. Developers like us who call an API or fine-tune a small model are nowhere near it.

## Illinois: the first state to require independent audits

Illinois’s SB 315 also took effect on January 1 and uses the same thresholds as New York. Anyone building a frontier model must report a serious safety incident to the state and the Attorney General within 72 hours. Disclosure statements renew every year, not every two years as in New York.

What sets Illinois apart is auditing. From January 1, 2028, or 90 days after a company first qualifies as a large developer if that comes later, the largest developers must hire an independent third-party auditor every year and publish a redacted version of the results. Newsweek calls Illinois “the first state to make the biggest developers hire independent auditors every year.” Published safety frameworks also become mandatory in 2028.

## California: provenance data and chatbot rules

California’s SB 53, which covers frontier models, has been in force since January 2026, with a 15-day window for critical incidents and 24 hours for imminent danger. The bigger 2027 change is elsewhere: the California AI Transparency Act (SB 942) moved into its next phase.

From January 1, 2027, large online platforms with more than 2 million monthly users must detect provenance data in shared content and show users an interface that says whether that data exists and which system produced the content. Generative AI hosting platforms may no longer knowingly offer a model that doesn’t add the required disclosures. Each violation costs $5,000, and every day counts as a separate violation. A default watermark rule for cameras and phones sold in California starts on January 1, 2028.

California’s other new rules mostly concern large companies:

- **AB 1609:** companies earning over $500 million a year must make a good-faith effort to connect customers to a person within 15 minutes during business hours, or book a callback within one business day. Customer service bots can’t pass themselves off as human.
- **SB 867:** toys with built-in chatbots designed for children under 16 can’t be made or sold until 2031.
- **SB 951:** layoff notices caused by AI or automation must be labeled “a technology displacement.”

## Colorado: rules that reach anyone running a chatbot

For small teams, I think Colorado has the most concrete change. HB 26-1263 covers anyone who runs conversational AI open to the public, and its operator requirements started on January 1, 2027. The rules:

- Tell users they are talking to AI, repeatedly and whenever it comes up. According to AI Product Accelerator, that means at the start of each day’s first conversation and at least every three hours, or a notice that stays on screen; check the statute for the exact cadence.
- Have a protocol that refers users to crisis services when suicide or self-harm comes up.
- Never imply that answers come from, or equal, a licensed doctor, lawyer, mental health professional or dietitian.
- Add protections for users known or estimated to be under 18.

According to AI Product Accelerator, there are carve-outs for customer service and narrow-topic tools. It’s still unclear whether embedding someone else’s chat widget on your site makes you an “operator.”

Colorado’s second law, SB 26-189, replaced the original Colorado AI Act. When someone is turned down for a job, loan, home, insurance, health care or education decision shaped by AI, they can learn how the technology was used, correct errors in their data and ask for human review. The state Attorney General enforces it under the Colorado Consumer Protection Act, and Newsweek reports fines of up to $20,000 per violation. From January 1, 2027, companies that build these tools owe their customers technical documentation. According to Davis Wright Tremaine, a pending legal challenge from xAI could still delay the law.

## Where does the federal government stand?

A December 2025 executive order set up a task force at the US Department of Justice to challenge state AI laws. According to the CSA note, its only reported move so far is joining a lawsuit against Colorado’s original law. No lawsuit has been reported against the RAISE Act, SB 53 or SB 315, so for now these obligations stand.

## Why this matters even if you build outside the US

I’m based in Turkey, and these laws still matter to me. They care about where your users are, not where you sit. If you ship a SaaS product or an open-source chatbot and get users from the US, Colorado and California rules can apply to you. They also set a direction for the whole industry: AI disclosure, crisis protocols and human review are moving from “nice to have” to expected.

## What developers can do now

Here’s the short checklist I made for my own projects. It isn’t legal advice, but it’s a solid place to start:

1. **Say it’s AI in the first message.** Adding a line like “I’m an AI assistant” to your chatbot’s first reply takes a minute. Colorado asks for it directly, and California bans customer service bots from posing as human.
2. **Add a crisis path.** Any open-ended chat tool needs a flow that points users to a crisis line when self-harm comes up. Writing it as a rule checked in code is safer than leaving it to the system prompt.
3. **Don’t strip provenance data.** If your tool generates or processes images, video or audio, keep the provenance metadata in the file. California’s law asks for a hidden disclosure with the generating system’s name, version and timestamp. A resize or compression step that silently drops that data could cause trouble for a platform that uses your tool.
4. **Put human review on decision tools.** If you build something that scores people for hiring, lending or housing, log the reason for each decision, leave a way for a person to override it, and keep a change history.
5. **Know which side you’re on.** Calling someone else’s model through an API makes you a customer, not a frontier developer. If you’re heavily retraining a large open model, though, keep track of your compute.

## Conclusion

January 1, 2027 is the day US AI regulation moved from paper to practice. Frontier model companies now have to report incidents within hours, and Illinois has opened the door to independent audits. For small teams like mine, the message is simpler: tell users they’re talking to AI, route risky conversations to human help, and leave the final word on important decisions to a person. Writing those habits into your code today is much cheaper than rewriting it when the next law lands.
