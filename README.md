# UCP Validate Action

[![GitHub release](https://img.shields.io/github/v/release/Nolpak14/ucp-validate-action)](https://github.com/Nolpak14/ucp-validate-action/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Tests](https://img.shields.io/badge/tests-32%20passed-brightgreen)]()

GitHub Action to validate [UCP (Universal Commerce Protocol)](https://developers.google.com/commerce/universal-commerce-protocol) profiles and check AI readiness scores in your CI/CD pipeline. Catch UCP compliance issues before deployment.

Powered by [UCP.tools](https://ucptools.dev) - the open-source UCP validator with 4-level validation, AI agent simulation, and readiness scoring.

## Quick Start

```yaml
name: UCP Validation
on: [push, pull_request]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: ucptools/validate-action@v1
        with:
          domain: 'mystore.com'
```

## Inputs

| Input | Required | Default | Description |
|-------|----------|---------|-------------|
| `domain` | Yes | - | Domain to validate (e.g., `mystore.com`) |
| `fail-on-grade` | No | `''` | Fail if grade is this value or worse (`A`/`B`/`C`/`D`/`F`) |
| `fail-on-score` | No | `''` | Fail if AI readiness score is below this number (0-100) |
| `comment` | No | `'true'` | Post results as a PR comment |
| `api-key` | No | `''` | API key for authenticated requests |
| `api-url` | No | `'https://api.ucptools.dev'` | API base URL (override for testing) |
| `token` | No | `github.token` | GitHub token for PR comments |

## Outputs

| Output | Description |
|--------|-------------|
| `score` | AI readiness score (0-100) |
| `grade` | AI readiness grade (`A`/`B`/`C`/`D`/`F`) |
| `ucp-found` | Whether a UCP profile was found (`true`/`false`) |
| `passed` | Whether the validation passed all thresholds (`true`/`false`) |
| `result-json` | Full validation result as JSON string |

## Examples

### Fail on low grade

```yaml
- uses: ucptools/validate-action@v1
  with:
    domain: 'mystore.com'
    fail-on-grade: 'D'  # Fails on D or F
```

### Fail on low score

```yaml
- uses: ucptools/validate-action@v1
  with:
    domain: 'mystore.com'
    fail-on-score: '60'  # Fails if score < 60
```

### Combined thresholds

```yaml
- uses: ucptools/validate-action@v1
  with:
    domain: 'mystore.com'
    fail-on-grade: 'C'
    fail-on-score: '70'
```

### Use outputs in subsequent steps

```yaml
- uses: ucptools/validate-action@v1
  id: ucp
  with:
    domain: 'mystore.com'

- run: echo "UCP Score: ${{ steps.ucp.outputs.score }}"

- if: steps.ucp.outputs.ucp-found == 'false'
  run: echo "No UCP profile found!"
```

### Validate staging before deploy

```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: ucptools/validate-action@v1
        with:
          domain: 'staging.mystore.com'
          fail-on-grade: 'C'
          fail-on-score: '60'

  deploy:
    needs: validate
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploying..."
```

### Informational only (no failure)

```yaml
- uses: ucptools/validate-action@v1
  with:
    domain: 'mystore.com'
    # No fail-on-grade or fail-on-score = never fails
```

## Grading Scale

| Grade | Score Range | Meaning |
|-------|-----------|---------|
| A | 90-100 | AI Commerce Ready |
| B | 75-89 | AI Optimized |
| C | 60-74 | AI Discoverable |
| D | 40-59 | Needs Work |
| F | 0-39 | Not Ready |

## PR Comments

When running on a pull request, the action posts a comment with:

- AI readiness score and grade
- Score breakdown (UCP, Schema.org, Performance)
- Validation issues with error codes
- Pass/fail status against configured thresholds

The comment is automatically updated on subsequent pushes (no duplicates).

Set `comment: 'false'` to disable PR comments.

## License

MIT
