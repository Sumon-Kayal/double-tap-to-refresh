# License notice

[Documentation index](README.md) · [Project home](../README.md)

## License

I release Double Tap to Refresh as free software under the GNU General Public License, version 3 only (`GPL-3.0-only`).
The full text is in [`LICENSE.md`](../LICENSE.md). Every package includes it as `LICENSE.txt`, linked from the short notice on the options page and readable offline. The production JavaScript, HTML and CSS files under `src/` carry the `GPL-3.0-only` SPDX header. Test files are covered by the repository license but do not all carry individual SPDX headers.

Local builds can recover a missing license over HTTPS from GNU only after verifying its SHA-256 against the original. Failed recovery or an empty license aborts the build; GitHub Actions requires the committed license. See [BUILDING.md](BUILDING.md) for recovery instructions and [package integrity](RELEASES.md#package-integrity-and-reproducibility) for verification.

```text
Copyright (C) 2026 Sumon Kayal

This program is free software: you can redistribute it and/or modify it under the
terms of the GNU General Public License as published by the Free Software
Foundation, version 3 of the License.

This program is distributed in the hope that it will be useful, but WITHOUT ANY
WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this
program. If not, see <https://www.gnu.org/licenses/>.
```
