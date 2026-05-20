## Day 1 — 2026-05-20

**Hours worked:** 2.5

**What I did:** Spent the first hour just planning — sketched out the folder 
structure, thought through how data flows from form input to audit result to 
shareable URL. Wanted to get that clear before touching any code.

Set up the full `/src` structure with Next.js App Router. Installed dependencies 
(Supabase, Anthropic SDK, Resend, UUID, Zod, Lucide) via pnpm. Nothing exciting 
but had a small hiccup with the Anthropic SDK version — sorted it quickly.

Most of the day went into three files: `types.ts`, `pricingData.ts`, and 
`auditEngine.ts`. Defined all shared types first — tools, plans, findings, leads, 
audit results. Then populated pricing for all 8 tools (Cursor, Claude, ChatGPT, 
GitHub Copilot, Gemini, Windsurf, OpenAI API, Anthropic API).

The audit engine took the longest. Ended up with 6 rule categories: seat-count 
mismatches, overpayment detection, same-vendor downgrades, cross-tool redundancy, 
API spend optimization, and optimal detection. Kept all helper functions exported 
separately so they're testable in isolation — that decision will pay off on Day 6.

Also built the `useFormPersist` hook with SSR-safe localStorage handling, set up 
both browser and admin Supabase clients, and added the env variable scaffold.

One non-code thing: spent maybe 30 minutes on naming. Landed on **BurnScope** — 
feels direct, slightly edgy, makes sense for an AI spend audit tool.

**What I learned:** Treating the audit engine as a pure rules/finance engine 
(zero AI, just math and conditionals) made the logic significantly cleaner. I kept 
wanting to make it "smarter" but the right call was defensible numbers over 
clever inference. Also: typing everything upfront is annoying for 2 hours and then 
saves you from 10 hours of confusion later.

**Blockers / what I'm stuck on:** The multi-tool form UX is unsolved. If someone 
uses 5 tools, the form gets long fast. Debating between a "add tool" card flow vs 
a checklist-first approach where users tick tools they use and then fill details. 
Haven't decided yet.

**Plan for tomorrow:** Build the spend input form and wire it to `useFormPersist`. 
Dynamic tool selection, plan dropdowns per tool, seat/spend inputs, validation. 
Want the form to feel fast and not overwhelming — that's the main design challenge.


