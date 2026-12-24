# After a deployment

Every push to `main` deploys to https://micoli.github.io/masquerader/. Once the CI run is green, play on the deployed game, then read Sentry. Needs Chrome, the `sentry` CLI signed in, and a good connection: the scripts use the real relays, and a poor network looks like a broken game.

1. Note the time and the release, then play the scripts of `tools/smoke`:

   ```bash
   SMOKE_RELEASE=$(git rev-parse origin/main) npm run smoke
   ```

   They check the release served, a tutorial lesson, a round with a guest (meeting, vote, reload, back to the lobby), a host takeover and a resumed game. A failure leaves a trace in `node_modules/.cache/smoke`. `SMOKE_URL` plays on another address, `SMOKE_RETRIES` allows retries.

2. A few minutes later, list what Sentry received from this release (first 12 characters of the commit):

   ```bash
   sentry issue list micoli/masquerader --query "release:<release>"
   ```

   An issue first seen after the deployment is a regression until shown otherwise. Ignore the `development` environment, which comes from local servers.

3. Report the result of each script and each new issue. If a script fails, tell a network failure (`ERR_TIMED_OUT`, a page stuck on "Joining the game…" while Sentry or other sites time out too) from a fault of the game before concluding.

4. For a regression, propose to revert the merge: pushing the revert deploys the former game.

`npm run smoke:local` plays the same scripts on the game built from the working copy, with a relay of its own and no network: use it before a merge. It also runs on each pull request.

Not covered: the look of the 3D scenes, the sound, the voice, real phones.
