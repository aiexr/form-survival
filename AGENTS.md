# Form Survival

Read [the integration skill](skills/form-survival/SKILL.md) for usage. Edit TypeScript under src and add a focused regression test in test. Run `npm ci` then `npm test` with Node 22+. Commit the matching generated dist files after verifying `npm pack --ignore-scripts --dry-run`. Keep fixtures synthetic and offline. Publishing a version tag triggers GitHub Packages.
