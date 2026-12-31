---
title: AI Just Put P-256 and Ed25519 on Notice: What US Agencies Want You to Replace Now
description: After AI lab discoveries, US agencies named DSA, old Diffie-Hellman, pairing crypto, P-256 and Ed25519 as at risk. Here’s what developers should do.
date: 2026-12-31T03:42:00+03:00
tags: [AI, cryptography, cybersecurity, post-quantum, developers]
cover_alt: Illustration of a cracked padlock with the text “P-256 & Ed25519 on the risk list after AI findings” on a dark navy background with hex code lines.
sources:
  - Nextgov/FCW, US officials detail cryptography most at risk from recent AI labs’ discoveries | https://nextgov.com/cybersecurity/2026/12/us-officials-detail-cryptography-most-risk-recent-ai-labs-discoveries/418028
  - SiliconANGLE, US agencies name the cryptographic algorithms most at risk from AI lab discoveries | https://siliconangle.com/2026/12/30/us-agencies-name-the-cryptographic-algorithms-most-at-risk-from-ai-lab-discoveries/
  - The Next Web, NSA names encryption at risk from AI | https://thenextweb.com/news/nsa-encryption-list-ai-p-256-nist-2027
---
AI and cryptography collided this week in a way developers can’t ignore. On December 30, the NSA, CISA, NIST, ODNI and ONCD published a joint statement that, for the first time, names the public-key cryptography most at risk from recent mathematical discoveries made by US frontier AI labs.

## Which algorithms are at risk?

The agencies said three groups should be mitigated immediately:

- **DSA**, the Digital Signature Algorithm, which NIST already dropped for new signatures in 2023.
- **Deprecated Diffie-Hellman groups**, specifically IKE groups 22, 23 and 24, still used to set up keys for some IPsec VPNs.
- **Pairing-based cryptography**, found in some blockchain signature schemes and zero-knowledge proof systems.

Next in line are prime-field elliptic curves other than P-384 and P-521. The examples given were ECDH and ECDSA on P-256, plus Ed25519. That matters: P-256 secures much of the web’s HTTPS traffic, and Ed25519 is the default for new OpenSSH keys. RSA, P-384 and P-521 are not on the list.

## Where did this come from?

Researchers at OpenAI and Anthropic, testing unreleased models, independently found weaknesses in the math behind these schemes and disclosed them responsibly. A senior official called it “a fairly low-resource attack comparatively.” Still, the agencies say their risk view hasn’t changed since their first statement on December 2, when they saw no immediate, widespread threat. Officials didn’t say how practical an attack is, or whether adversaries have reproduced the findings.

NIST also updated its timeline the same day: after December 31, 2027, it stops approving P-256, Ed25519 and other small curves for new use.

## What it means for developers

I build open-source tools in TypeScript and Rust, so I read this news by looking at my own code. ES256 and EdDSA JWTs, ECDSA P-256 in WebCrypto, Ed25519 signatures in Rust, my SSH keys: all of them are on this list.

Here’s the order I’d tackle it in:

1. **Inventory first.** List every algorithm your code and dependencies use. If you find DSA or old DH groups, replace them now.
2. **Abstract your crypto.** Put signing and key exchange behind one module, so switching algorithms becomes a config change rather than a rewrite.
3. **Start on post-quantum.** Try NIST’s quantum-resistant standards, approved in 2024, and hybrid approaches before you’re forced to.

No need to panic, but “we’ll deal with it later” just expired. Crypto agility is no longer optional.
