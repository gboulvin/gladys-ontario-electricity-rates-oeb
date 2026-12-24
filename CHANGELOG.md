# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-11-30

### Added

- First version of the Ontario electricity rates integration, created from the Gladys JavaScript template.
- Time-of-Use, Ultra-Low Overnight and Tiered OEB prices and periods, computed locally with the Ontario holiday calendar, published every minute on one device; the prices are editable in the configuration.
- Scene trigger `rate_period_changed`, scene action `get_current_rate` and the `rates_status` dashboard widget.
- Manifest texts and documentation in English, French, German and Spanish; cover image; `countries: ["CA"]`.

### Removed

- The template demo devices (weather station, plug, light, switch, motion sensor, camera), their actions, scene entries and widget.

[Unreleased]: https://github.com/gboulvin/gladys-ontario-electricity-rates-oeb/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-ontario-electricity-rates-oeb/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-ontario-electricity-rates-oeb/releases/tag/v1.1.0
