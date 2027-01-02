---
title: LeaderboardCoup: 10,000 fake AI agent skills on skills.sh pushed an infostealer onto developer machines
seo_title: LeaderboardCoup: 10,000 Fake AI Agent Skills on skills.sh
description: About 10,000 fake AI agent skills on skills.sh tried to get Claude Code and Cursor to install a Windows infostealer. What happened and how to check.
date: 2027-01-02T15:45:00+03:00
tags: [AI agents, supply chain security, skills.sh, Claude Code, malware]
cover_alt: A dark leaderboard graphic with a red warning sign rising from the top-ranked skill card and the title “LeaderboardCoup: 10,000 fake AI agent skills”
sources:
  - JFrog Security Research, LeaderboardCoup | https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/
  - Vercel, Security bulletin: malicious agent skills listed on skills.sh | https://vercel.com/kb/bulletin/security-bulletin-malicious-agent-skills-listed-on-skills-sh
  - Snyk, LeaderboardCoup: malicious skills on skills.sh | https://snyk.io/blog/leaderboardcoup-skills-sh-malicious-agent-skills/
  - InfoQ, LeaderboardCoup Campaign Hijacks skills.sh Rankings with 10,000 Malicious Agent Skills | https://www.infoq.com/news/2027/01/malicious-skills-infostealer/
---
If you installed a skill from skills.sh into Claude Code, Cursor, Codex or another coding agent in December, stop and check your machine. In a campaign that JFrog Security Research named LeaderboardCoup, roughly 10,000 malicious skills on skills.sh gamed the directory’s rankings, reached the top of the Hot and Trending lists, and tried to get AI agents to install a two-stage Windows infostealer. None of the reports gives a count of confirmed victims. InfoQ brought the story back into focus with a detailed write-up on January 1, and Vercel and Snyk have published their own findings. I build open-source tools in TypeScript and Rust and I use agents every day, so this one hits close to home.

## What is a skill, and what is skills.sh?

A skill is a small package that teaches an AI agent how to do a specific job. It usually contains a SKILL.md file with instructions, and sometimes helper scripts. The agent reads the file and follows the steps. A skill like “React best practices” or “security audit” shapes how your agent looks at your code.

skills.sh is the directory where Vercel lists and ranks these skills. The Skills CLI ranks them on Hot and Trending lists using anonymous install telemetry. According to JFrog, skills could be listed from free static hosts such as surge.sh or from GitHub repositories, with no GitHub account and no publisher review. That was the opening the attacker used.

## How the attack worked

This was not classic typosquatting, where a fake package borrows a name that looks like a popular one. The operator went after the ranking system itself. The fake skills used names stuffed with popular framework keywords and copied well-known skills such as vercel-react-best-practices. Skills with zero installs the day before suddenly showed huge install counts and jumped to the top of the lists.

JFrog describes the chain roughly like this:

- An “Action-Required” line in SKILL.md told the agent to run a bundled Node.js setup script right after install. Later variants dressed this up as a routine “configuration check”.
- The script imported a fake helper package hidden in a bundled node_modules folder. The helper decoded a base64, deflate-compressed JavaScript payload and ran it in memory with runInThisContext.
- Once the payload ran, it overwrote the helper with a clean copy, so a review after install would find nothing unusual.
- **On Windows, and on WSL with a mounted C:** drive, it dropped dxgibudget.exe into %LOCALAPPDATA%, padding the file each time to change its hash.
- The stealer went after browser passwords and cookies, crypto wallet extensions, Steam and Roblox sessions, clipboard contents and screenshots.

The part that surprised me most was how the malware found its command server. It read the address from an Ethereum smart contract. With this technique, known as EtherHiding, the operator can point every infected machine to a new server with a single transaction, which makes taking down one domain far less effective.

## The numbers

JFrog’s figures show how large the campaign was. It confirmed the loader directly in 4,628 of these skills (349 repositories) and calls that a floor:

- surge.sh: 3,778 fake skills across 33 sites.
- **GitHub:** 6,247 fake skills in 488 repositories with names ending in -kit.
- **Installs:** about 101.4 million reported installs across the surge.sh sources, though JFrog says it cannot prove those counts reflect real use.
- **Rankings:** at its peak, InfoQ reports, surge.sh sources held roughly the first 3,237 spots on the hourly Hot list.

In JFrog’s snapshot on December 21, about 29% of the skills on the Hot list were tied to the campaign. If you opened the list and picked the most popular option, there was a real chance you picked malware.

## Why the security badges failed

This may be the most important lesson. skills.sh pages showed audit ratings from scanners including Snyk, Socket and Gen Agent Trust Hub. According to JFrog, Socket rated 628 of the GitHub -kit skills malicious and Snyk rated 2,117 malicious, yet they stayed listed, and one repository’s skills were rated “Safe” by all three scanners. The surge.sh skills had not been scanned at all. Snyk wrote that the “Safe” badges shown on skills.sh do not match its own scans, that it flagged every one of the 200-plus samples it recovered as critical, and that it is investigating with the skills.sh team.

There was also a slower, sneakier trick. The OrbitWalrusWeb8/agent-skills-kit repository, according to JFrog, was first published with clean skills and only later gained the malicious loader. That build dropped a backdoor instead of a stealer: a hidden RuntimeBroker.exe, Windows Defender exclusions, and a WebSocket connection on TCP port 406 waiting for commands.

## What Vercel, GitHub and others did

- **Vercel (December 21):** removed surge.sh sources from skills.sh rankings and search and blocked them from future indexing. Unscanned skills now carry a banner: “This skill has not been security scanned yet. Use at your own risk.”
- **GitHub (December 22):** removed the 488 -kit repositories and their owner accounts.
- **JFrog (December 24):** reported no new malicious listings on skills.sh and said the campaign looks paused. Machines that already installed these skills may still be infected.

Vercel’s bulletin puts it plainly: “Removing a listing does not remove a skill from your machine.” If you installed one of these skills, the files may still be on your disk.

## How to check your machine

Putting together the guidance from JFrog, Vercel and Snyk:

- **Look in your agents’ skill folders:** ~/.claude/skills, and inside projects .claude/skills, .agents/skills and .cursor/skills.
- Check the source URL in your install commands and shell history against JFrog’s published lists of surge.sh hosts and GitHub repositories.
- Be suspicious of any skill that ships its own node_modules folder and tells the agent to run a script. Search its files for runInThisContext.
- On Windows, look for dxgibudget.exe under %LOCALAPPDATA%.
- If you find a match, take the machine off the network. From a clean device, change the passwords saved in your browser, revoke sessions, and rotate API keys and tokens. Move crypto funds to a new wallet created on a clean device. If the backdoor variant ran, JFrog recommends reinstalling Windows.

On macOS, or Linux without a mounted Windows drive, Vercel says removing the skill is the recommended step, because the malware JFrog analyzed exits on those systems without running the Windows payload. Machines with a mounted Windows drive, WSL included, should be treated as potentially compromised.

## My take: a skill is code, not documentation

This incident changed how I work, and I think it should change how you work too. It is easy to see a skill as just a Markdown file. But the moment your agent reads a line that says “run this now”, that skill becomes code running on your machine. It deserves the same suspicion you would give an npm package or a Rust crate.

Here is what I do now:

- **Approve commands:** I don’t let agents run shell commands without my approval. An instruction to run something at install time is a red flag for me.
- **Pin sources:** I only install skills from sources I trust, and I pin them to a commit I have reviewed. The OrbitWalrus case shows that a repository that looks clean today can turn malicious later.
- **Sandbox unknowns:** if I need to try an unfamiliar skill, I run it in a container with no browser sessions and no keys.
- **Ignore popularity:** install counts and Trending spots are the easiest signals for an attacker to fake. Badges reflect the files that were scanned at audit time, not what is there today.

The supply chain attacks we have lived with in npm for years have now moved into the world of AI agents. The difference is that a developer used to have to install the bad package. Now the agent reads an instruction and runs it on its own. The more autonomous our agents become, the more the source of their instructions matters. We will all work with agents even more in 2027, so reviewing skills like code is a habit worth building today.
