## 1. Working rules

- Talk to the user in the language they write in. Everything in the repository (code, comments,
  commits, docs) is in English; translations are separate files, such as `README.tr.md`.
- Commit after every change, with a short imperative message (`Add…`, `Fix…`, `Remove…`). The
  changelog is grouped by that first word.
- Push only when the user asks or has agreed to it. A push can publish a release.
- Run `git pull --rebase` before starting and before pushing: the changelog bot also commits.
- Never commit secrets, and never type them for the user. They live in `.env` (git-ignored) and
  in GitHub repository secrets. `.env.example` lists the names with placeholder values.
- Test before saying something works. Say plainly what was not tested.
- When behavior, commands or layout change, update every README language in the same commit.
