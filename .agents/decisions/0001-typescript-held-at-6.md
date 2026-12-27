# TypeScript held at 6

`@astrojs/check` 0.9.12 accepts TypeScript `^5.0.0 || ^6.0.0`, so the project uses `^6.0.3` although 7.1.2 is
available. Dependabot ignores major TypeScript updates for the same reason.

When `@astrojs/check` is updated, check its `peerDependencies`. Once the range admits TypeScript 7, update
TypeScript and remove both this decision and the `ignore` entry in `.github/dependabot.yml`.
