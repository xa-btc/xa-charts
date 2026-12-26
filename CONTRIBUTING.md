# Contributing to XA Charts

Start with the [Windows setup](README.md#build-from-source). Use a clean checkout and an empty workspace. Keep your installed copy and personal indicators separate.

## Report a problem

Search the [issues](https://github.com/xa-btc/xa-charts/issues) for the same symptom. Include the version, distribution type, Windows version, exchange, pair, interval and the shortest steps that reproduce it. For a candle or alert discrepancy, include the timestamp with its time zone. Share a small synthetic example when possible.

Remove account details, webhook URLs, tokens and private scripts from screenshots and logs. Report suspected vulnerabilities through the [security policy](SECURITY.md).

## Submit a change

1. Branch from `prerelease` and keep each change focused. Describe the user-visible problem, what changed and how to test it.
2. Add a regression test for a bug fix. Run `npm ci`, `npm test` and, for desktop changes, `cargo test --locked --manifest-path src/desktop/Cargo.toml`. List any checks you could not run.
3. Check `git status` and the complete diff before opening a pull request against `prerelease`. This repository uses an explicit file list in `.gitignore`. Include only the exact new source or test paths you intend to share.
4. For a UI change, show the result at narrow and wide widths and check a right-to-left language. For imported indicators, test a clean library, refresh and restart.

Submit only material you can contribute under the [project license](LICENSE). Preserve third-party notices. Leave application data, generated packages, build outputs and personal collections out of pull requests.
