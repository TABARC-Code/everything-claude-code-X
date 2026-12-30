# Root cause debugging

By TABARC-Code.

I've "fixed" the same bug three times before now. Each time it came back wearing a different hat, because I'd patched where it fell over and not where it started.

So this skill makes you do it properly. Get it failing on purpose. Read the error, all of it. Make one guess you can prove wrong, test it, and only then touch the code. It isn't glamorous.

Use `/debug what's broken`, or just mention that something's failing.

It takes failures from `verification-loop` and hands a reproducing test to `tdd-workflow`. If it lets you down, fix the skill and add a check, so it can't let you down the same way twice.
