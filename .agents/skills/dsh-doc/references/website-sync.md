# Website publication

## Summary

Apply this method only when the target project already has a documentation website. Canonical repository Markdown owns content; a generated website is a projection, not a second editable copy. Read the actual source mapping, renderer, build commands, and publication policy before changing anything. This reference supplies no website implementation or deployment command.

## Ownership and change scope

Locate the project’s canonical documents, published-page selection, route and navigation definitions, generated outputs, and build configuration. Do not infer them from conventional filenames. Keep generated files disposable; edit their source or generator. Maintain bilingual sibling files according to the [pairing contract](../../../../docs/i18n/README.md), even if published locales use different route trees.

- Editing a published page changes its canonical source; change mapping only when route or navigation changes.
- Adding a page requires an explicit publication decision and the project’s mapping entry. Being present under `docs/` does not authorize publication of internal instructions or records.
- Moving, renaming, or deleting a page updates canonical files, mapping, inbound links, and required public redirects atomically.
- Publishing generated reference content changes its source or generator and verifies freshness before projection.
- Changing navigation reuses existing sections and ordering where they express the intended structure. Change the site configuration only when that model is insufficient.

Read current mapping types before filling source, route, label, locale, section, ordering, or alias fields; these are concepts to check, not a required schema. Distinguish source aliases from public redirects and intentional language fallback from a complete bilingual pair.

## Preserve link behavior

Keep repository-relative links in canonical Markdown. Verify how the actual projector handles published targets, existing unpublished targets, missing files, images, external URLs, fragment-only links, and directory aliases. An unpublished target must remain reachable under the chosen access policy or be reported as unavailable; do not silently break it or expose private content. Images must come from approved sources and remain available in the built site. A missing local target should fail validation.

Check anchors in both renderers and both languages. Where a renderer changes a canonical heading id, use the project’s supported explicit anchor or generator alias. Do not rewrite repository sources to site routes merely to satisfy a build.

## Preview and validation

Run the target project’s registered preview and build checks. Verify navigation, selected public pages, counterpart routes, images, and cross-page fragments in the rendered output. If source changes are watched but mapping changes are not, restart the preview before judging the result. Run documentation checks as well: a source-link pass does not prove projected links work, and a successful build does not prove publication.

Report the canonical files, mapping entries, public routes, actual commands, results, and any missing environment or access. Use the project’s required review and pre-push checks.

## Deployment boundary

Content synchronization and a local build do not publish a site. Deployment, hosting permissions, domains, and public exposure require user authorization and the target project’s publication policy. Do not introduce them as a side effect of editing documentation.

## Dev Note

None.
