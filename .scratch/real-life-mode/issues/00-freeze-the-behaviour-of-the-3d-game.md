# 00: Freeze the behaviour of the 3D game before the real-life mode

**Status:** ready-for-agent

**Blocked by:** None (can start immediately)

## Parent

[Spec](../spec.md)

## What to build

The deployed game must not change while the real-life mode is built beside it. Record what it does today, so that any difference fails a test. The scripts that play on the deployed game exist already (`npm run smoke`, [after a deployment](../../../docs/agents/after-deploy.md)); this ticket adds what runs in CI.

## Acceptance criteria

- [ ] About thirty rounds between bots are simulated from fixed seeds, covering the three difficulties, special roles and lovers, and the three universes; their results are recorded in the repository and compared at each test run
- [ ] The recorded rounds are the same in two separate processes, and add at most about 15 s to the tests
- [ ] A few saves made by the current version (lobby, mid-round, meeting, sabotage, end) are kept as files, restored at each test run, and played on without an error
- [ ] Updating the recorded results takes an explicit command, and the pull request says why
- [ ] A round with a guest is played in a browser in CI, on the built game, with a local relay instead of the public ones: create, join, meeting, vote, reload, host takeover, resume
- [ ] The scripts of `tools/smoke` have passed on the deployed game from a good connection
