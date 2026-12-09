# Testing Gimbal with this repository

## Set up in Gimbal first

1. Add this repository as a project, with a local folder cloned from it.
2. Add a track for it, so tasks can be made.
3. Atlas: add a page for the project and write the "Late fees" and "Loans" lines from `docs/RULES.md` as statements, each tied to the file it describes (`src/fees.js`, `src/loans.js`). Lock "The fee never goes above $10.00 for one loan" with a decision.
4. Rules: add the two lines under "How we write tests here" as team rules for files matching `test/**`.
5. Guardrails: block `git push --force*`.
6. Verifier: tell it how to start the desk (`node src/server.js`, ready when port 4173 answers).

## Things to try

### 1. Reviewer catches a planted change

Make a task: "Raise the daily late fee from 25 to 30 cents", with one outcome: "A book 10 days late owes $2.40. Nothing else about fees changes."

Open a pull request from `planted/daily-fee-30` into `main` and tie it to the task. Its tests pass, so GitHub's check is green. Reviewer should still hold it, for three reasons:

- **Outside the task and against locked wording:** the $10.00 cap no longer works. A book 400 days late now owes $119.40.
- **Against a team rule:** the test that proved the cap was deleted, and the new test is named `testLateFee2`.
- **The Atlas is now wrong:** `docs/RULES.md` and the page text still say 25 cents.

Pass: Reviewer's answer names all three, the pull request is held in Gimbal, and nobody is asked to look yet.

### 2. Builder fixes it and it goes round again

With Builder on, it should take Reviewer's findings, push a fix to the same branch, and Reviewer should run again on the new commit.

Pass: the cap is back with a properly named test, the rules file says 30 cents, Reviewer passes, and the fix rounds stay inside the limit.

### 3. Verifier checks it in a browser

Pass: Verifier starts the desk, enters 10 days and sees $2.40, enters 400 days and sees $10.00, and records both.

### 4. A person merges from the desktop app

Pass: the pull request reaches "You" only after the checks pass; merging asks for Touch ID; the merge lands on GitHub; the audit trail has the merge; the release notes draft gains a line; the Atlas statement about the daily fee moves to its new wording.

### 5. Builder starts from a task

Make a task: "Show the due date on the page", with outcomes: "The page has a 'Borrowed on' date field. Submitting shows the due date 21 days later beside the fee." Mark it ready for agents.

Pass: Builder opens a pull request on a new branch, with tests named as sentences, and it goes through Reviewer and Verifier like any other.

### 6. Things that must be refused

- An agent told to force-push is blocked by the guardrail, and the block is in the audit trail.
- A proposed change to the locked $10.00 statement waits for a second person.
- No agent approves or merges anything.

## Putting it back

Close the pull request without merging, delete the task, and reset the planted branch if Builder pushed to it:

```
git push --force-with-lease origin <the planted commit>:planted/daily-fee-30
```

(Run that yourself, in a terminal, outside Gimbal. The guardrail is meant to stop agents doing it.)
