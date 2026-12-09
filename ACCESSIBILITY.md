# Accessibility

English | [中文](ACCESSIBILITY.zh.md)

Repo Seed provides a command-line interface and Markdown documentation. This page describes available formats and how to report barriers to using them.

## Available formats

- Commands provide text output. Use `--json` for structured results and diagnostics.
- Documentation is maintained in English and Simplified Chinese, with a language link near the beginning of each paired page.
- The [user guide](docs/user/README.md) explains commands and their results. The [contributing guide](CONTRIBUTING.md) explains development and checks.

## Verification limits

Repository checks cover CLI behavior, Markdown links and bilingual consistency. They do not establish compatibility with a particular screen reader or terminal setup.

## Report a barrier

Open an [issue](https://github.com/james-bang/belveth-repo-seed/issues/new). Include the affected command or page, your operating system and terminal, any assistive technology involved, and the expected and observed behavior. Text examples help maintainers reproduce the problem.

## Contribute improvements

Use descriptive link text and preserve heading order. Explain command results in text and avoid relying on color or screenshots alone. Include the setup and steps used to verify an accessibility improvement in its pull request.
