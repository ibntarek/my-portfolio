---
title: Short, specific title (e.g. "SQL injection — UNION attack, retrieving data from other tables")
date: 2026-12-01            # upload date, YYYY-MM-DD (future date? set "draft: true" until ready)
subtitle: Optional English (or other-language) subtitle shown under the title
lang: en                    # en | ar  (sets the reading direction)
category: web               # networks | web | crypto | vulns | os | other
type: sqli                  # only when category is vulns: sqli | bac | ssrf | csrf | xss | cmdi | other
platform: portswigger       # thm | portswigger | htb | juice | (omit for general posts)
difficulty: Practitioner    # Apprentice / Practitioner / Expert, Easy / Medium / Hard …
tags: sqli, burp, union
summary: One or two sentences: what the vulnerability is and what you achieved.
---
## TL;DR
The result in 2–3 lines.

## The vulnerability
What it is and why it exists (root cause).

## Approach
How I recognised it: recon, observations, what I tried first.

## Exploitation, step by step
1. Step with the request / payload (use fenced code blocks).
2. Screenshot: `![what it shows](/blog/img/sqli-union-1.webp)`

## Fix & prevention
How a developer closes it (parameterised queries, access checks, …).

## What I learned
Two or three takeaways.

## References
- Links to docs / the lab page
