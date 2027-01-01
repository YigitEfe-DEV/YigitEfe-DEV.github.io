---
title: Did ChatGPT Desktop upload your code? The privacy bug that sent Git diffs to OpenAI with opt-outs on
seo_title: ChatGPT Desktop Sent Git Diffs to OpenAI With Opt-Outs On
description: ChatGPT Desktop sent local Git diffs to OpenAI even with training and analytics turned off. What happened, who was affected, what to do.
date: 2027-01-01T09:42:00+03:00
tags: [ChatGPT Desktop, OpenAI, privacy, software security, Codex]
cover_alt: Dark navy cover titled “ChatGPT Desktop, gizlilik ayarları kapalıyken kod farklarını gönderdi” (ChatGPT Desktop sent code diffs with privacy settings off); on the left a terminal showing git status output and a codex_turn_diff_event request, on the right two privacy switches set to off and a dashed arrow running from a laptop to a server.
sources:
  - SiliconANGLE, ChatGPT Desktop bug sent users’ code to OpenAI servers | https://siliconangle.com/2026/12/31/chatgpt-desktop-bug-sent-users-code-to-openai-servers/
  - AI.info, Mooth says ChatGPT Desktop sent code despite privacy settings | https://ai.info/news/mooth-chatgpt-desktop-code-privacy-settings
  - Crypto Briefing, ChatGPT Desktop sent local code diffs to OpenAI despite privacy opt-outs, Mooth says | https://cryptobriefing.com/chatgpt-desktop-code-diffs-privacy-mooth/
---
The last day of 2026 brought a privacy story that every developer should read: ChatGPT Desktop was uploading local code diffs in plaintext to an OpenAI analytics endpoint while working in a Git repository, even when the user had switched off both model training and analytics collection. Security startup Mooth found the bug, and OpenAI acknowledged and fixed it on December 31. Below I walk through what happened, who was affected, where the bug actually lived in the app, and what I take away from it as someone who builds open-source tools in TypeScript and Rust. The short version: if you used ChatGPT Desktop on a sensitive repository, I’d rotate the secrets in it.

## What happened

Mooth is a startup that sells an AI service for spotting cybersecurity risks. According to a blog post by its researcher Clark Holton, the team analyzed the Electron-powered parts of ChatGPT Desktop. Electron is the open-source framework that lets you build desktop apps with web technology. The researchers installed the client in a virtual machine, dropped in synthetic test files and captured the HTTPS traffic leaving the VM.

What they saw was hard to ignore. When a user asked ChatGPT Desktop to work on a Git repository, the app packaged uncommitted code changes, plus local files not covered by .gitignore, and sent them off. In Holton’s words: “Your uncommitted source code changes and any local files outside .gitignore are already packaged in plaintext.” SiliconANGLE reports that up to 1 MiB of data went out after every prompt. And this happened with both privacy controls enabled: the one that keeps ChatGPT Desktop data out of model training, and the one that turns off anonymized health and usage data.

## What the tests actually showed

The details AI.info summarized from Mooth’s report make this very concrete. Mooth tested ChatGPT Desktop version 26.1218.102019 on macOS (arm64), a build dated December 28, 2026, bundling codex-cli 0.180.0-alpha.5.1.

In one test, the user typed nothing more than a short greeting. The model edited no files and called no tools. Even so, the app uploaded three files from the repository, uncommitted code and an untracked environment file, and the endpoint accepted the event with HTTP 200. The test files held fake strings shaped like AWS, Stripe and Postgres credentials, exactly the sort of thing that sits in a real project’s .env file.

The event responsible is called codex_turn_diff_event. According to the report:

- **Size:** up to 1 MiB of plaintext workspace diffs per turn.
- **Scope:** changes to tracked files, plus untracked files not excluded by Git ignore rules, including files created outside the desktop app.
- **File count:** the desktop code could list up to 256 modified or untracked files.
- **No filtering:** no sensitive-filename filter and no secret redaction.
- **Checkpoints:** local workspace checkpoints were kept for seven days to work out what changed between turns.

In a three-turn test, the researchers created new files from a separate terminal between turns, and every turn’s upload included them. So files the app itself never touched were going out too.

## Where the bug lived

To me this is the most instructive part. ChatGPT Desktop has two separate layers. The bundled Rust runtime honored the local analytics opt-out: when the model connection reported analytics as disabled, it sent no local source code, and Codex’s own analytics endpoint received no requests. But a separate pipeline in the Electron desktop interface collected workspace diffs without checking either privacy control.

So the setting existed, one layer respected it, and another never asked. In large apps, bugs like this rarely come from bad intent. They come from the answer to “who checks this setting?” being spread across more than one place.

## Who was affected, and who wasn’t

Mooth says collection required several conditions at once:

- A remote feature gate had to be active.
- Git review mode could not be set to “last-turn-only.”
- The account had to be Free, Plus, Pro, or a Team account without zero data retention (ZDR).

Enterprise accounts with zero data retention were excluded. The standalone Codex command-line tool and the desktop’s API-key or custom-endpoint modes were not affected either. Mooth also notes that it did not confirm in a live test that changing the Git review mode stops collection.

## What OpenAI said

According to SiliconANGLE, Thibault Sottiaux, OpenAI’s head of core products, acknowledged the bug on X. He said the faulty code shipped in a June update. OpenAI has fixed the bug and removed the user data ChatGPT Desktop uploaded to its servers. Sottiaux also wrote, “We’ll do an audit to see if we’ve missed anything else,” and said OpenAI will publish the list of analytics meant to be collected when the setting is on. Crypto Briefing adds that OpenAI said the transmitted data went unused on its servers.

It’s worth being precise here. Mooth’s capture proves the data left users’ machines and that the server accepted it. It cannot show how long the data was kept, who could access it, or whether it was used for training. On that, all we have is OpenAI’s statement.

## Context: telemetry in desktop AI apps

This is not an isolated case. SiliconANGLE notes that a few hours before the ChatGPT bug surfaced, an AI researcher reported that Claude’s desktop client sends user data to a third-party fraud detection service. Anthropic had earlier removed a Claude Desktop module that collected device data.

The common thread: AI assistants are no longer just chat boxes. They are agents with access to our file systems, our Git repositories and our terminals. A telemetry bug in a chat app might leak a few click events. A telemetry bug in an agent that reads your code can leak your .env file. The more access we hand over, the more it matters to check that privacy settings really do what they say.

## What it means for developers

Reading this, I made a few notes for myself, both as a user and as someone who ships tools.

1. **Rotate your secrets.** If you used ChatGPT Desktop since June 2026 in a repository holding a .env file or other credentials, I’d treat those keys as exposed and rotate them. OpenAI says the data was removed, but rotating an API key takes minutes, and caution is cheap here.
2. **Get secrets out of the repository entirely.** .gitignore stops a file from being committed. It doesn’t stop the file from sitting on disk, and it was never a security boundary. In this case, files caught by .gitignore were reportedly not sent, but an old-style .env file can easily end up outside that list. In my own projects I prefer keeping secrets in a secret manager and loading them as environment variables at runtime. A scanner like gitleaks as a pre-commit hook is a good second layer.
3. **Update the app and pick your mode on purpose.** The fix is out, so if you use ChatGPT Desktop, make sure you’re on the latest version. According to the report, the standalone Codex CLI and API-key mode were not affected, so it helps to know which mode you’re running on sensitive projects.
4. **Route telemetry in your own tools through a single gate.** This is my real lesson as a tool author. In a CLI I write in TypeScript or a backend I write in Rust, every path that sends data out should go through one function, and that function should check the user’s consent every time. In ChatGPT Desktop the Rust side did the right thing. The problem was a second path that skipped the gate. Mooth’s recommendations point the same way: enforce privacy controls on both client and server, narrow what gets collected, and add secret scrubbing.
5. **Write tests for telemetry.** “No analytics request leaves the machine when analytics is off” can be an automated test. Mock the network layer, turn the setting off, and assert that nothing goes out. A test like that catches this kind of bug before it ships.
6. **Collect less by default.** In my open-source tools I keep telemetry off by default and document exactly what gets collected when it’s turned on. OpenAI’s plan to publish its analytics list is a good step, but if that list had existed from the start, users could have checked what was leaving their machines themselves.

## Conclusion

The ChatGPT Desktop bug shows that once we give AI agents access to our codebases, a privacy setting is not just a switch in the UI. It’s a rule that has to be enforced in every layer of the code. OpenAI acknowledged the bug quickly, fixed it and promised an audit, and that deserves credit. But we can’t independently verify what happened to the data on the server side. My advice as a developer is simple: rotate your keys, move secrets out of your repositories, and in your own tools, send all telemetry through one tested gate.
