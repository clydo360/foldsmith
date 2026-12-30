---
name: foldsmith
description: Design, implement or critique responsive marketing websites, product launches, studio portfolios and editorial homepages. Use for art direction, Webflow-style visual storytelling, live product demonstrations, typography, interaction and responsive redesigns. Skip unrelated backend work and routine application logic.
---

# Foldsmith

Design around the moment a visitor can judge the offer for themselves. Keep the user's brand, stack, accessibility needs, content and requested scope. For a critique, rank findings by the decision they obstruct. For a build, carry the direction through working code and verification.

## Find the decisive detail

Inspect the existing page, tokens, assets, routes and working actions. Complete this sentence internally using concrete nouns.

> Before [visitor] can [action], they need to see [specific evidence].

A developer deciding whether to install a tool may need to compare two outputs. A collector choosing a chair may need to see how its back meets the seat. Promote that difference to the largest useful visual. Remove any section that repeats the same answer unless it serves a distinct audience.

Sketch two competing arrangements in words. Change what appears first, the scale of the evidence and the interaction model. Pick the one that resolves the visitor's biggest uncertainty sooner. For examples and tradeoffs consult [composition studies](references/studies.md). Never transfer a reference site's identity, copy, assets or exact composition.

## Compose across the fold

- Start with a readable promise and an inspectable object. If the object needs room, let its leading edge enter the first viewport with a meaningful title. Avoid cropping away the very detail the visitor came to see.
- Derive a recurring visual gesture from the subject. A recording tool can use the playhead to align captions and mark the active sample. Use it in a second functional location, then stop. If the same gesture works unchanged for an unrelated brand, rethink it.
- Establish shared alignment lines for navigation, display type, media and captions. Let one element break the grid where scale conveys meaning. Keep the surrounding text aligned so the break feels deliberate.
- Change pace when the visitor's question changes. Follow a large demonstration with compact specifications or a quiet reading passage. Group comparable items on a common baseline. Give unrelated stories different proportions.
- Write headings that still communicate the offer when read alone. Use the action's actual outcome as its label. Distinguish illustrative samples from real results. Never invent clients, endorsements, prices, metrics or functionality.

## Build the visual system

Use project tokens first. On a blank canvas try a 12-column grid with fluid gutters, collapsing to four tracks when the smallest useful content no longer fits. Choose display size from the longest important phrase. Test the headline with the real font and its fallback. Keep reading lines around 50–70 characters and labels legible. Reserve the strongest contrast for the next decision. Check text contrast (4.5:1 for ordinary text, 3:1 for large text) and visible control boundaries.

Choose media by what it proves. Use supplied or licensed assets, keep attribution, and set intrinsic dimensions. If assets are missing, build a meaningful native specimen such as a real type sample, a functional filter or a scaled diagram. If authenticity requires a missing photograph, flag the gap. Keep essential content available without animation.

## Choreograph a change

Identify which object persists, what changes and how the visitor gets back. For a comparison, keep the crop and labels fixed while switching the variable under inspection. For a process, carry one input through the steps. Use short transitions tied to state, allow interruption and respect reduced motion. Keep native scrolling. Provide keyboard and touch equivalents, visible focus, descriptive accessible names and clear failure states. Reuse existing components and avoid a new animation dependency for a simple transition.

## Recompose and inspect

On mobile decide which detail survives first. Replace a miniature desktop screenshot with a legible crop and access to the full view. Keep the control beside its result in DOM order. Reconsider sticky elements on short screens. Never hide layout errors with global overflow clipping.

When browser tools are available inspect a narrow phone, the width just before the layout switches, and a wide desktop. Test long content, keyboard navigation, the main action, return path, reduced motion and slow or missing media. Check for unintended overflow, clipped focus, layout shifts and unreadable crops. Fix defects and repeat affected checks. Run relevant project checks. Report what changed, what was actually tested and any unresolved dependencies.
