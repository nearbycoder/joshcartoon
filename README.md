<img src="public/faces/hank.webp" width="150" alt="Hank, a hamster, annoyed">

# Josh Cartoon

**[joshcartoon.com](https://joshcartoon.com)**: 202 interactive cartoons about what AI did in 2026. Loud, stupid, fully voice acted, and every one has buttons. There is also a kitchen, 72 easter eggs, and somebody old you have to earn.

It's an homage to the Flash cartoons of 1999, and to [Joe Cartoon](https://joecartoon.com), who put a frog in a blender first. Not affiliated.

![The front page](public/og.jpg)

## Run it

```sh
npm install
npm run dev
```

You don't need the voices to work on it. If there's no `media/` folder, the dev server borrows them from the live site.

| | |
|---|---|
| `npm run build` | type-check, check the house rule, build |
| `npm test` | play every cartoon to the end in headless Chrome, making different choices each time |
| `npm run thumbs` | same, and re-shoot the thumbnails |
| `npm run pictures` | re-render the cast cutouts and the hover reels |
| `npm run voices` | re-record any line whose words changed |
| `npm run media` | upload `media/` to R2 and point the site at it |

The tests and pictures want Chrome (`CHROME=/path/to/it`) and ImageMagick.

## How it works

There are no video files. A cartoon is one async function that tells actors what to do:

```ts
await t.say('d1');
const c = await t.pick(['Good boy', 'Bad bot'], 'It’s looking up at you.');
g.mood(c ? 'sad' : 'happy');
t.gib(g);
await t.end('He’s an outdoor bot now.');
```

Things you can ask of the audience: `pick`, `tap`, `mash`, `hold`, `dial`, `type`, `timing`, `drag`, `fling`, `steer`, `rub`, `crank`, `switches`, `repeat` and `beat`.

- **`src/toons/`**: the cartoons, by shelf. `news.ts` has the true story behind each one.
- **`src/engine/`**: `stage.ts` runs the show, `director.ts` cuts the camera to whoever's talking, `actors.ts` is the cast, `sets.ts` builds the rooms, `ink.ts` is the cel shading and the ink line, `post.ts` is the lens (depth of field, bloom, grain), `sfx.ts` synthesizes every sound effect and tune.
- **`src/lobby.ts`**: the kitchen. **`src/eggs.ts`**: spoilers.
- **`tools/voice/`**: about 2,750 lines of dialogue, recorded on one desktop. See below.

### The voices

Every character starts as a written description in `cast.json` and one approved audition in `refs/`. Nobody real was cloned.

1. **Perform.** [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) VoiceDesign plays most of the cast. It acts better than anything else we tried, but it forgets what a character sounds like between lines, so every line gets several takes. [VoxCPM2](https://github.com/OpenBMB/VoxCPM) plays the five who need an accent or an age it can't do: Clump, Senator Mossback, Grandma Dot, the judge and the bear. Both are Apache-2.0.
2. **Check.** Whisper checks the words, CAM++ checks that the take still sounds like that character's audition, and the closest take wins.
3. **Listen.** An audio model then sat through the recordings and complained. Takes it hated are in `banned.json`, and they never come back.
4. **One actor per part.** `same.py` puts every winning take through [Seed-VC](https://github.com/Plachtaa/seed-vc), which keeps the performance and swaps the throat for that character's one approved voice. Hank in cartoon 3 is the same Hank as in cartoon 190. Six of them (the bear, the judge, Grandma Dot, Timmy, Senator Mossback and Vinny) were already the same person every time, so they're left alone. (Seed-VC is GPL-3.0. It's a tool we run, none of it is in this repo.)
5. **Mix.** `mix.py` cuts dead air, softens harsh shouts, adds the phones and megaphones, and packs one mp3 per cartoon.

Voices and hover reels live in an R2 bucket and are served through a rewrite in `vercel.json`. If you fork this, point that rewrite and `tools/media.mjs` at your own bucket.

## House rule

This is parody. No real AI lab, model or chatbot is named on the site, not even inside a link, and `tools/names.mjs` fails the build if one sneaks in. Everybody in the cartoons is made up.

MIT.
