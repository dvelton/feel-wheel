# Contributing

Feel Wheel welcomes corrections, accessibility improvements, new vocabulary, and better examples.

## Before proposing a term

A useful term must be distinguishable from its neighbors. It should include:

- A short plain-English meaning
- A recognizable overshoot and undershoot
- Search keywords, including words people may use imprecisely
- One concrete direction for writing, interfaces, code, and images
- Calibration values that fit the existing five axes

Terms that differ only cosmetically should be combined. A contributor should be able to show the same short sample rendered in both terms and explain the observable difference.

## Local checks

No package installation is required. Install Node.js and Chrome or Chromium, then run:

```bash
make test
```

To inspect the site locally:

```bash
make serve
```

Open `http://127.0.0.1:4173`.

## Pull requests

- Keep changes focused.
- Add or update tests for behavioral changes.
- Do not add runtime dependencies, remote fonts, analytics, trackers, or externally hosted assets.
- Preserve keyboard operation and readable focus states.
- Explain why a new term is not already covered by an existing one.

By contributing, you agree that your contribution is licensed under the repository's MIT License.

