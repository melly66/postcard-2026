# Postcard from 2026

**Netlify Unwrapped — Track 2: Year in Review.**

Not your commits, not your screen time — the year you actually lived. Enter three
moments, the hardest part, what you're proudest of, and the year's energy.
A model writes you a holiday postcard from 2026 itself: a title, a one-word
verdict, a letter, three chapters, and a wish for 2027. Download it as an SVG keepsake.

Live: https://coruscating-lamington-d8a29f.netlify.app

## Primitive: Netlify AI Gateway (core feature)

Every word on the postcard is model-written at request time. The Netlify
Function (`netlify/functions/postcard.mjs`) instantiates the official OpenAI
SDK with **no arguments** — Netlify AI Gateway injects the credentials and
base URL at runtime. No provider keys in the repo, no env vars to set.
Primary model `gpt-4o-mini`, fallback `gemini-flash-lite-latest`.
If the gateway fails, the app says so honestly instead of faking a letter.

## Run / deploy

Static site in `public/`, one function. Deploy the folder to Netlify
(drag-and-drop or `netlify deploy --prod`). The AI Gateway activates after
the first production deploy. Free plan is enough.

## Privacy

Inputs are sent to the function and the model, and are not stored anywhere.
