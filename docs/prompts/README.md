# Image prompts

These are the prompts that made the menu photos, copied here word for word so the photo pipeline can be reviewed. The decisions behind them are D14, D15 and D19 in the [decision log](../SPEC.md#decision-log), and [CREDITS.md](../../apps/server/public/images/CREDITS.md) says which generator made which files.

| Order | Prompt | Given to | What it produced |
| --- | --- | --- | --- |
| 1 | [antigravity-food-images.md](antigravity-food-images.md) | Google Antigravity | The original 55 images: 8 categories, 14 restaurant interiors and 33 shared dish photos (D14). Antigravity made the categories and four interiors; the rest came from OpenAI image generation in Codex, as CREDITS.md lists. |
| 2 | [chatgpt-restaurant-dish-images.md](chatgpt-restaurant-dish-images.md) | OpenAI image generation in Codex | All 97 restaurant-specific dish photos, each in the style of that restaurant's dining room (D15). |
| 3 | [chatgpt-reshoot-burger-bistro-and-buns.md](chatgpt-reshoot-burger-bistro-and-buns.md) | OpenAI image generation in Codex | 12 re-shoots from the review of PR 26: Burger Bistro's photos to match its bright dining room, and two burgers that had seeded buns. |
| 4 | [chatgpt-reshoot-no-drinks.md](chatgpt-reshoot-no-drinks.md) | OpenAI image generation in Codex | 36 re-shoots with no drink beside the food, so a photo never suggests a drink comes with the order. |

After each round, `npm run photos:copies -w @food/server` remade the card-size copies, and `npm run check` confirmed that every dish on every menu has its own photo.

The prompts are kept as they were run, so they name the paths and branches of the time: the design PNGs folder was `Designs/` (now `designs/`), and the re-shoots were committed to the PR 26 branch. The ChatGPT prompts say to paste them into ChatGPT, but every image from them was made with OpenAI image generation in Codex, as CREDITS.md says.
