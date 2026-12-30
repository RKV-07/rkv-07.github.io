# rkv-07.github.io

The source of [my portfolio](https://rkv-07.github.io/), built with [Astro](https://astro.build).

```bash
npm install
npm run dev                                 # local site
npm run build && npm test                   # build, then browser tests
GITHUB_TOKEN=... npm run refresh            # update contributions and posts
npm run readme-art -- ../rkv-07/assets      # redraw the profile README artwork
```

Edit the words in `src/data/profile.ts` and `src/data/projects.ts`. Every push to `main` deploys to GitHub Pages, and a daily run picks up new posts and contributions.
