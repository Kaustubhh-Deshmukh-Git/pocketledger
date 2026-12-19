# 08 - Using Code0 (assessment rules)

The assessment scores: AI tool usage 15%, independent understanding 5%, and states that code you cannot explain will not count.

## Modes
- **Normal**: default for most chunks. You approve each edit and command with its diff.
- **Planned**: use for bigger chunks (B5, B8, F4, F6). Approve the plan, then review every diff.
- **Auto/Coffee**: do not use. Coffee mode commits and pushes on its own.

## Per chunk routine
1. New chat. Paste the kickoff line, then the chunk prompt.
2. Read every diff before approving. Reject anything outside the chunk.
3. Run the chunk's Verify commands yourself.
4. Answer the Explain-back questions in your own words (write 1-2 lines in your notes). If you cannot, ask Code0 to explain, then re-read the code until you can.
5. Commit yourself.

## What to log (CODE0_LOG.md)
Log honestly every chunk marked LOG, and any other time Code0 clearly helped or got something wrong.
Fields: **Task - Prompt - What Code0 produced - What I verified myself - What I changed - Outcome**.
Pick 3-5 of the best entries for the README. Include at least one where you corrected or rejected Code0's output.

## Specialist agents to showcase
- Test Writer (B10), PR Reviewer (B12), Bug Hunter (Q1), Security Reviewer (Q2).

## Do not
- Paste `.env`, database URIs, JWT secrets or API keys into any prompt.
- Describe in the README anything you did not do.
- Leave code in the repo that you cannot explain line by line.
