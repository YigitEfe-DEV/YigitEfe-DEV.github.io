---
title: Alibaba’s Qwen-Audio-4 Is Here: Voice AI That Listens While It Talks
seo_title: Alibaba Qwen-Audio-4: Voice AI That Listens While It Talks
description: Alibaba launched Qwen-Audio-4: full-duplex Live, ASR in 153 languages and TTS in 138. Pricing, limits and what it means for developers.
date: 2026-12-31T15:42:00+03:00
tags: [AI, Qwen-Audio-4, voice AI, speech recognition, text to speech]
cover_alt: Dark background with the title “Qwen-Audio-4”, the words Live, ASR and TTS, a blue-purple sound waveform and two-way arrows labeled full-duplex.
sources:
  - MarkTechPost, Alibaba Qwen Releases Qwen-Audio-4 Live, ASR and TTS Voice Models | https://www.marktechpost.com/2026/12/31/qwen-audio-4-live-asr-tts/
  - Business Upturn, Alibaba releases Qwen-Audio-4 voice models and runs part of the training on its own chips | https://businessupturn.com/technology/alibaba-releases-qwen-audio-4-voice-models-and-runs-part-of-the-training-on-its-own-chips/
---
What is Qwen-Audio-4? It is Alibaba’s new family of voice AI models, released on December 30, 2026. There are three: Qwen-Audio-4-Live for real-time conversation, Qwen-Audio-4-ASR for speech recognition and Qwen-Audio-4-TTS for text to speech. The headline feature is that Live is **full-duplex**: it keeps listening while it speaks.

That one word changes how a voice app feels, so it is worth slowing down on before we get to the numbers. It comes only a month after Qwen-Audio-3.1-Live, and Alibaba says this generation uses a new architecture and a revised training recipe rather than a light refresh of the old one.

## Half-duplex vs full-duplex, in plain terms

Most voice assistants you have used are **half-duplex**. They work like a walkie-talkie: you talk, a voice activity detector waits for silence, the system decides your turn is over, and only then does it answer. If you interrupt, the app either ignores you or stops abruptly and starts over. That is why talking to many assistants feels like leaving voicemails.

The classic way to build one is a **cascade**: a speech recognition model turns your audio into text, a language model writes a reply, and a text-to-speech model reads it out. Each step adds delay, and the tone of your voice is lost the moment it becomes text.

A **full-duplex** model takes audio in and sends audio out at the same time, in one stream. It can hear you say “wait, not that one” halfway through its own sentence and react, the way a person on a phone call does. It can also stay quiet when you pause to think, instead of jumping in after half a second of silence. Getting this turn-taking right is hard, which is why it has become a benchmark category of its own.

## What each model does

- **Live:** Alibaba says it reads tone, context and pauses to decide when to stay quiet, answer or interrupt. You can add to, change or cancel parts of a running task by voice, which Alibaba calls voice coding. It takes text and audio as input, with a maximum input of 64K.
- **ASR:** It covers 153 languages, separates speakers in real time in multi-person meetings and can read a shared screen to get technical terms, acronyms and model numbers right. Alibaba reports a 42.2% lower average error rate across 16 major languages than its own previous generation. Its polished-transcript feature already runs in Qwen Office and DingTalk.
- **TTS:** It supports 138 languages and 24 dialects, with separate control over voice and style, plus seven new Chinese and English accents. It offers two cloning modes: one tuned for natural prosody and one for staying close to the original voice.

## How Live thinks while it talks

The most interesting design choice is inside Live. It pairs a fast **foreground speech model** with a slower **background reasoning model**. The foreground model keeps the conversation going and answers simple requests itself. When a request needs real work, it hands that task to the background model and keeps talking with you while the answer is prepared. That is how you can change a request halfway through without starting the call again.

Developers choose how that hand-off works, with three delegation modes:

- `none`: no delegation, the speech model answers everything on its own.
- `responses`: Alibaba calls a backend model you configure, such as a large Qwen text model.
- `client`: your own application receives the task, runs it with your own tools and sends the result back.

The `client` mode is the one I find most useful. It means the voice layer can stay a thin, replaceable front end while the real logic, data and permissions stay in your code.

## Benchmarks, and how far to trust them

Here is what the numbers say, split by who measured them.

- **Independent:** On Artificial Analysis, where listeners vote blind between two voices, Qwen-Audio-4-TTS scored 1,370 Elo for provider voices, in first place. Its predecessor scored 1,366, so the lead over the last version is within the margin of error. In voice cloning for US and UK English it scored 1,274, ahead of MOSS-TTS-2.0-Pro-Preview at 1,245 and Eleven v4 at 1,159.
- **Alibaba’s own tests:** Live came first on five of six full-duplex measures, ahead of GPT-Live-1.2 and SeedDuplex. The sixth measure is not named and no per-measure scores were published. On DRAMA-Eval, TTS reached a 2.16% character error rate in Chinese and a 3.69% word error rate in English.

The 42.2% ASR improvement is measured against Alibaba’s previous model, not against rivals. No parameter counts and no latency figures were published for any of the three models. For a voice product, latency is often the number that matters most, so I would treat the self-reported results as a reason to test, not as a verdict.

## Pricing and access

For now the models are API-only on QwenCloud, with no downloadable weights, so there is no local or quantized option. The model IDs are `qwen-audio-4-live`, `qwen-audio-4-asr` and `qwen-audio-4-tts`. International list prices, as reported by MarkTechPost for the Singapore region:

- **Live:** $0.039 per active minute and $0.0195 per minute on standby. Background reasoning models are billed separately.
- **ASR:** $0.108 per hour of audio.
- **TTS:** $0.02 per 1,000 characters.

In China, Live starts at RMB 0.18 a minute. Rate limits are 60 requests a minute for Live, 600 for ASR and 180 for TTS. Live connects over WebSocket or WebRTC, and ASR files are capped at five minutes, so long recordings have to be split.

Standby is worth understanding because it halves the session price. While the session is idle, only speech wakes it, your app must keep streaming audio, and the standby settings are fixed in the first session update. If you build a kiosk or an always-on assistant, that is where most of your minutes will be.

## What it costs at real scale

List prices are easier to judge with a concrete month. Say your app handles 10,000 active minutes of conversation:

- Qwen-Audio-4-Live: about $390.
- OpenAI GPT-Live-1.2 at $0.05 a minute: about $500.
- Google Gemini Live Duplex 1 at $0.09 a minute: about $900.

For speech output, one million characters costs about $20 with Qwen-Audio-4-TTS and about $80 with Eleven v4. For transcription, 1,000 hours costs about $108 with Qwen-Audio-4-ASR and about $200 with Scribe v3. These are list prices from the same report and leave out the reasoning model behind Live, so the real gap depends on what you pair it with.

## The chip story behind the model

Alibaba also says part of the post-training ran on the Zhenwu 810, a training and inference chip from its T-Head unit launched in January. The team trained the language and acoustic models together on it and reports 4.65 million tokens and 60 hours of speech per card per hour, describing the run as stable.

That matters beyond this one release. Chinese labs have limited access to Nvidia’s best hardware, and every real training run on a domestic chip is evidence that the bottleneck is moving. Business Upturn’s takeaway is that if Zhenwu can handle real training work, the main constraint on Chinese AI shifts from silicon to power and data.

## My take as a developer

I build open-source tools in TypeScript and Rust, and three things stand out to me:

1. **Voice interfaces are getting cheap.** A full-duplex model at a few cents a minute makes a voice assistant realistic even for a side project. A year ago this kind of natural turn-taking was a demo, not a price list.
2. **Broad language coverage.** The long language lists matter if you ship for non-English users. Turkish is exactly the kind of language where I would test quality on my own samples, with real accents and technical words, before committing.
3. **Closed API means lock-in risk.** With no open weights, a price or terms change could hurt. I would keep the voice layer behind an interface in my code, use the `client` delegation mode so the logic stays mine, and log enough to switch providers if I have to.

If you want to try it, start small: one short conversation flow, measured for latency on a normal mobile connection, with a fallback to a plain text reply when the network drops. Voice products fail in the gaps between turns, so test the interruptions, not only the happy path.

Voice AI is getting both cheaper and more natural. The real question is how tightly you want to tie your product to one provider.
