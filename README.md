# gimbal-testing

A small made-up codebase for testing Gimbal's background agents end to end. Nothing here is real: the "Larkfield library desk" works out late fees for returned books.

The desk is open 9 to 5 on weekdays and closed on public holidays.

It has no dependencies, so an agent can check it out and run it with nothing to install.

```
node --test          # run the tests
node src/server.js   # start the desk on http://localhost:4173
```

- `docs/RULES.md` says how the desk works. Those lines are what goes into Gimbal's Atlas.
- `docs/GIMBAL-TEST-PLAN.md` is the list of things to try and what each should show.
- `.github/workflows/ci.yml` runs the tests on every pull request, so Gimbal has real checks to read.

Branches whose names start with `planted/` hold changes with deliberate mistakes in them. They are there to be opened as pull requests and caught. Do not merge them by hand.
