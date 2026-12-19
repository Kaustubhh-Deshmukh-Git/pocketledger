# 07 - Git workflow

Trunk-based. Solo repo. Every chunk ends with one commit pushed to `main`.

## Commit format (Conventional Commits)
`type(scope): subject` - types: feat, fix, docs, test, refactor, chore. Subject in lowercase, imperative, no full stop.

## After every chunk
```bash
git pull --rebase origin main
git status                      # only the expected files changed
git add <paths of the chunk> CONTEXT.md
git commit -m "<message given in the chunk>"
git push origin main
```
Rules: never `git add .` blindly, never `--force`, never commit `.env`, `node_modules`, `dist`. A fix to an earlier chunk is its own `fix(scope): ...` commit.

## Tags
- `v0.1.0` after backend tests pass (end of B12)
- `v0.2.0` after frontend tests pass (end of F9)
- `v1.0.0` after the final checks (Q4)

```bash
git tag v0.1.0 && git push origin v0.1.0
```

## Code0 and git
Code0 can auto-commit when it runs a plan. Do **not** let it commit. Use Normal or Planned mode, tell it "do not run git commit or git push", and commit yourself so each commit is one reviewed chunk.
