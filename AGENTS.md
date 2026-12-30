# Term Lab

## What this is

A personal game development glossary. Make each term easier to learn by showing the same example with and without the feature. Keep the input fixed and make its effect easy to see.

Open `index.html` directly in a browser. There is nothing to build. GitHub Pages hosts the `master` branch at https://andr515i.github.io/term-lab/, so a push to `master` changes the live site. Keep file paths relative, because the site sits in a subfolder. `terms.js` holds the words and prompts, `scenes.js` holds the animations, and `index.html` holds the study list, the look and the page itself. The original study list, aliases and local progress belong to the learner.

## Every time you add or change a term

Update `changed` at the top of `terms.js`: `new` for a term that just got its words or animation, `updated` for one that looks or reads differently now. The learner uses that list to check your work. Take a term off once they have said it looks good.

Before you draw or write a term, follow “Explain first, then draw, then test it on someone new” in [docs/animation.md](docs/animation.md). A term isn't ready for the learner until `tools/check.js` passes.

## Where to look

- [Project decisions](docs/map.md) records what the learner has decided or dropped.
- [Animation principles](docs/animation.md) is a draft to try, pending feedback.
- Use [GitHub issues](https://github.com/andr515i/term-lab/issues) for tasks. Keep the chat log in `docs/log/`, local and gitignored. Leave transcripts out of public issues.
- For the latest skills, check the published branches of [andr515i/skills](https://github.com/andr515i/skills). This prototype used `new-skill-set` at `f89a4b7`. Keep prototypes on their own branch until the learner has tried them.
