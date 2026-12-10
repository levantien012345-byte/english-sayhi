# English SayHi — website (GitHub Pages)

The public repository `levantien012345-byte/english-sayhi` serves the app, the privacy page, the lesson audio and the Bài khóa media from its `gh-pages` branch:

- App: https://levantien012345-byte.github.io/english-sayhi/
- Privacy (paste into App Store Connect): https://levantien012345-byte.github.io/english-sayhi/privacy/
- Course data for the store app: https://levantien012345-byte.github.io/english-sayhi/course/remote-v1.json and `course/level-N.json`

Publish from the box: `scripts/deploy-pages.sh` (builds with base path `/english-sayhi`, force-pushes an orphan `gh-pages` snapshot).
Before every deploy: `node scripts/pack-baikhoa.mjs`, then `/workspace/english-sayhi-data/guard-bk.sh` must print `GUARD OK`.

The iPhone app loads its audio, Bài khóa media and course data from this site, so the site must stay public and online.
Never rename the repository or change the base path without a new app build.
