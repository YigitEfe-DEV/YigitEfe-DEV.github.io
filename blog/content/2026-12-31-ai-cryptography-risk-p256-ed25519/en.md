---
title: AI Just Put P-256 and Ed25519 on Notice: What US Agencies Want You to Replace Now
seo_title: AI Puts P-256 and Ed25519 on the Risk List: What to Replace
description: After AI lab discoveries, US agencies named DSA, old Diffie-Hellman, pairing crypto, P-256 and Ed25519 as at risk. Here’s what developers should do.
date: 2026-12-31T03:42:00+03:00
updated: 2026-12-31T16:00:00+03:00
tags: [AI, cryptography, cybersecurity, post-quantum, developers]
cover_alt: Illustration of a cracked padlock with the text “P-256 & Ed25519 on the risk list after AI findings” on a dark navy background with hex code lines.
sources:
  - Nextgov/FCW, US officials detail cryptography most at risk from recent AI labs’ discoveries | https://nextgov.com/cybersecurity/2026/12/us-officials-detail-cryptography-most-risk-recent-ai-labs-discoveries/418028
  - SiliconANGLE, US agencies name the cryptographic algorithms most at risk from AI lab discoveries | https://siliconangle.com/2026/12/30/us-agencies-name-the-cryptographic-algorithms-most-at-risk-from-ai-lab-discoveries/
  - The Next Web, NSA names encryption at risk from AI | https://thenextweb.com/news/nsa-encryption-list-ai-p-256-nist-2027
---
AI and cryptography collided this week in a way developers can’t ignore. On December 30, the NSA, CISA, NIST, ODNI and ONCD published a joint statement that, for the first time, names the public-key cryptography most at risk from recent mathematical discoveries made by US frontier AI labs.

It follows a first statement on December 2 that warned of the discoveries without naming any methods. For four weeks, cryptographers could only guess what was affected. Now there is a list, an order of priority and, from NIST, a date.

## A quick refresher: why public-key crypto works at all

Public-key cryptography rests on **trapdoor functions**: operations that are easy to compute in one direction and practically impossible to reverse without a secret. Multiplying two large primes is easy; factoring the result back is hard, which is what RSA relies on. Elliptic curve cryptography uses a different hard problem, the elliptic curve discrete logarithm: given a public key, which is a point on a curve, recover the private number that produced it.

According to the officials, the AI labs demonstrated mathematical techniques that could drastically speed up deriving a private key from the public parts of certain algorithms. That is the whole game. If the private key can be recovered, an attacker can read traffic protected by key exchange or forge digital signatures, the things that underpin banking, web browsing and secure messaging. Importantly, the officials said this does not necessarily require a quantum computer.

## Which algorithms are at risk?

The agencies said three groups should be mitigated immediately:

- **DSA:** The Digital Signature Algorithm, used to sign electronic records. NIST stopped approving it for new signatures in 2023, but officials believe some critical infrastructure operators still rely on it.
- **Deprecated Diffie-Hellman groups:** Specifically IKE groups 22, 23 and 24, deprecated in 2017 and still used to set up keys for some IPsec VPNs.
- **Pairing-based cryptography:** A specialized form of elliptic curve cryptography found in some blockchain signature schemes, such as Ethereum’s, and in zero-knowledge proof systems.

Next in line are prime-field elliptic curves other than P-384 and P-521. The examples given were ECDH and ECDSA on P-256, plus Ed25519. That matters: P-256 secures much of the web’s HTTPS traffic, and Ed25519 is the default for new OpenSSH keys and is widely used for code signing. RSA, P-384 and P-521 are not on the list, and one senior official said the government remains confident in the larger curves.

## Where did this come from?

Researchers at OpenAI and Anthropic, testing unreleased models, independently found weaknesses in the math behind these schemes and disclosed them responsibly. A senior official called it “a fairly low-resource attack comparatively.” Still, the agencies say their risk view hasn’t changed since December 2, when they saw no immediate, widespread threat. The new statement is meant to tell defenders with limited resources where to start.

There is a lot officials did not say. They did not describe the techniques, did not say how practical an attack is and would not say whether China or another adversary has reproduced the work. The New York Times reported that Anthropic’s researchers estimated the cost of breaking elliptic curve cryptography at hundreds of millions to billions of dollars, which is expensive for a hobbyist and affordable for a state. Back on December 2, cryptographer Filippo Valsorda argued that 256-bit curves, including P-256 and the Curve25519 family, were likely broken or much weaker than thought. That was speculation then; the new list now names both.

## The new timeline

NIST also updated its timeline the same day:

- **After December 31, 2027:** P-256, Ed25519 and other small curves are no longer approved for new use.
- **After 2028:** NIST advises against RSA and the larger curves.
- **After 2032:** approval ends for every public-key method of this kind that a quantum computer could break.

NIST’s rules bind US government agencies, and many companies follow them voluntarily because their customers and auditors do. The EU’s roadmap gives critical infrastructure until the end of 2030. Big organizations already know how slow this is: JPMorgan reportedly aims to finish its switch by July 1 and does not expect to make it.

## Where these algorithms hide in a normal web stack

It is easy to read “P-256” and think it is somebody else’s problem. In practice it is everywhere a modern app touches:

- **HTTPS:** most TLS certificates on the web are ECDSA P-256 or RSA, and key exchange usually uses P-256 or X25519.
- **Login:** passkeys and WebAuthn default to ES256, which is ECDSA on P-256.
- **Tokens:** JWTs signed with ES256 or EdDSA, which is Ed25519.
- **Infrastructure:** SSH host and user keys, Git commit signing, package and release signing.
- **Crypto wallets:** Bitcoin and Ethereum account keys use secp256k1, another 256-bit prime-field curve, and Ethereum’s consensus layer uses pairing-based BLS signatures.

The statement names P-256 and Ed25519 as examples rather than giving a full list, so check each curve you use against the official guidance as it is published.

## What it means for developers

I build open-source tools in TypeScript and Rust, so I read this news by looking at my own code. ES256 and EdDSA JWTs, ECDSA P-256 in WebCrypto, Ed25519 signatures in Rust, my SSH keys: all of them are on this list.

Here’s the order I’d tackle it in:

1. **Inventory first.** List every algorithm your code and dependencies use, including certificates, tokens, SSH keys and signing keys in CI. If you find DSA or old DH groups, replace them now.
2. **Abstract your crypto.** Put signing and key exchange behind one module, so switching algorithms becomes a config change rather than a rewrite. Store the algorithm name next to every key and signature.
3. **Use an approved bridge.** P-384 is still approved and supported almost everywhere: in WebCrypto it is `namedCurve: "P-384"`, in JWTs it is ES384, and RustCrypto has a `p384` crate. For SSH, a 384-bit ECDSA or a large RSA key avoids the small curves for now.
4. **Start on post-quantum.** NIST approved quantum-resistant standards in 2024: ML-KEM for key exchange and ML-DSA and SLH-DSA for signatures. Hybrid key exchange, which combines a classical method with ML-KEM, already ships in major browsers and in recent OpenSSH releases, so turn it on where you can.
5. **Rotate, don’t just upgrade.** Signatures made with a weak key stay forgeable. Plan to re-sign long-lived artifacts and rotate long-lived keys, not only change the default for new ones.

CISA and NIST said more post-quantum migration guidance is coming within days, so expect concrete recommendations to follow this list.

No need to panic, but “we’ll deal with it later” just expired. Crypto agility is no longer optional.
