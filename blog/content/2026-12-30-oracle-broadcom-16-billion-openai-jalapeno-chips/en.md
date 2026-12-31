---
title: Oracle Borrows $16B From Broadcom for OpenAI’s Jalapeño Chips: What It Means for AI Infrastructure
description: Oracle is borrowing nearly $16 billion from Broadcom to buy OpenAI’s custom Jalapeño AI chips. Here’s what the deal means and why it matters.
date: 2026-12-30T21:42:00+03:00
tags: [OpenAI, Oracle, Broadcom, AI chips, AI infrastructure]
cover_alt: An orange-outlined chip on a dark background with a red pepper at its center and the headline “Oracle × Broadcom ~$16B loan for OpenAI’s Jalapeño chips”.
sources:
  - Business Recorder (Reuters), Oracle borrowing up to $16 billion to buy OpenAI’s Jalapeño chips | https://www.brecorder.com/news/40456037/oracle-borrowing-up-to-16-billion-to-buy-openais-jalapeno-chips-reports
  - Yahoo Finance (Verdict), Oracle secures $16bn Broadcom loan for OpenAI chips | https://finance.yahoo.com/news/oracle-secures-16bn-broadcom-loan-105844653.html
---
Oracle is borrowing nearly $16 billion from Broadcom to buy **OpenAI’s Jalapeño AI chips**, according to a report from The Information that Reuters picked up on December 30. It is described as the first financing arrangement of its kind for OpenAI’s custom silicon.

## What’s in the deal?

Broadcom has agreed to lend Oracle up to $15.7 billion for the purchases, according to the reports. Oracle could own the chips outright and lease them back to OpenAI, and its total chip spend could exceed the loan itself.

The paper trail is the fun part. Earlier this month, Oracle disclosed a loan agreement of up to $15.7 billion without naming the lender. Broadcom disclosed a facility of the same size to fund a customer’s AI equipment purchases, without naming the customer. Oracle declined to comment, and Reuters said it could not immediately verify the report.

## What is Jalapeño?

Jalapeño is OpenAI’s first custom AI chip, unveiled in June and designed by OpenAI engineers together with Broadcom. It’s built for **inference**: running a trained model to answer requests in apps like ChatGPT.

## Why does it matter?

OpenAI reportedly holds a cloud contract with Oracle worth around $300 billion. Oracle’s contracted backlog sits at $638 billion, and it expects $90 to $95 billion in capital spending this fiscal year. The takeaway: AI infrastructure is no longer just about buying Nvidia GPUs. Labs are designing their own chips, and the industry is inventing new ways to pay for them.

## My take as a developer

I build open-source tools in TypeScript and Rust, and inference is the part I care about most. What it costs to call a model comes down largely to inference hardware, so more custom chips should mean cheaper APIs and lower latency over time. But infrastructure built on this much debt ties a lot to AI companies’ revenue. In my own projects, I’ll keep the model layer swappable and avoid locking into a single provider.
