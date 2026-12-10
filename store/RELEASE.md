# English SayHi — App Store release (iPhone)

Same pipeline as Chinese SayHi: GitHub Actions on a macOS runner builds, signs and uploads to TestFlight; App Store Connect
metadata is filled through the API; Tiên creates the app record, publishes App Privacy and approves the submission himself.
Android/Google Play is postponed.

## Identity
- Bundle id `com.levantien.englishsayhi`, name `English SayHi`, SKU `englishsayhi001`, version 1.0, iPhone only.
- Apple team: the Cóc Nhảy / Chinese SayHi developer account (Lê Văn Tiên). The Apple Distribution certificate is reused; the
  App Store provisioning profile is per bundle id.
- Copyright `© 2026 Lê Văn Tiên`. Category Education. Age 4+. Free, no in-app purchase, no ads.

## Build (`.github/workflows/store-ios.yml`, manual "Run workflow")
- Web build with `NEXT_PUBLIC_UNLOCK_MODE=xu` (topics open with xu earned by studying), `PURCHASE_PROVIDER=unavailable`,
  `MOCK_ADS=false`, `REWARD_SHARES=false`.
- `MEDIA_ORIGIN` (default `https://levantien012345-byte.github.io/english-sayhi`) is used for lesson audio, Bài khóa media
  and `NEXT_PUBLIC_COURSE_ORIGIN`. The `out/audio` folder and the Bài khóa `.bin`/`.webp` files are removed from the app.
- Secrets needed on this repo: `IOS_CERTIFICATE_P12_BASE64`, `IOS_CERTIFICATE_PASSWORD`, `IOS_DEVELOPMENT_TEAM`,
  `IOS_PROVISIONING_PROFILE_BASE64`, `IOS_PROVISIONING_PROFILE_NAME`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_PRIVATE_KEY`.
- Raise `build_number` for every upload.

## New levels without a new build
The app ships Levels 1–3. At launch it fetches `course/remote-v1.json` from the website (written by
`scripts/remote-course/build.mjs` in `prebuild`), which holds the course index plus every clip id, gloss and Bài khóa pack that
the store build does not have (compared with `scripts/remote-course/baseline-v1.json`). Level JSON is fetched from the website
first, with the bundled copy as the offline fallback. So adding L4–L7 = build the content, deploy the website. No App Review.
- Re-freeze the baseline right before each store build:
  `node --import ./scripts/remote-course/register.mjs scripts/remote-course/build.mjs --freeze`
- New features or code changes (not only content) still need a new build.

## Order
1. Pick the icon (`store/icons/`, `resources/`), regenerate icons + splash, capture screenshots (6.9", 6.7", 6.5").
2. Register App ID + App Store profile, set the GitHub secrets.
3. Tiên: App Store Connect > Apps > + New App (iOS, `English SayHi`, Vietnamese, bundle id above, SKU `englishsayhi001`).
4. Run the workflow, wait for TestFlight "Valid", install through TestFlight and test.
5. Fill metadata (`store/LISTING.md`), review notes, contact (same as Cóc Nhảy), screenshots.
6. Tiên: App Privacy "No, we do not collect data" > Publish; record a 1–2 min iPhone screen video for App Review.
7. Submit only after Tiên says so.
