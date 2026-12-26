# Reporting security issues

Please avoid posting sensitive details in issues or pull requests. Use [GitHub private vulnerability reporting](https://github.com/xa-btc/xa-charts/security/advisories/new) when available. If the private form is unavailable, open a public issue titled “Private reporting channel requested” with no technical details and wait for a maintainer to arrange a private channel.

Include the affected version and build ID, operating system, impact and a minimal reproduction with synthetic data. Omit live credentials, account information, private scripts and workspace databases. Remove any secrets from screenshots and rotate exposed credentials promptly.

## Runtime updates

Install a current, patched Node.js LTS release when building from source. Node.js 26 requires 26.15.1 or later because of a [critical JSON parsing issue](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability). The Windows packages include their own runtime. Updating a system installation of Node.js alone leaves that copy unchanged.

## Safe operation

Download releases from [xa-btc/xa-charts](https://github.com/xa-btc/xa-charts/releases). Compare SHA-256 hashes with the release checksums. The Windows binaries are unsigned. Only import scripts you trust, review data-source and notification settings, and keep the local service on loopback.
