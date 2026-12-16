# ORBITECH-TV WORLD — merged build

This build keeps the **binainu4** dashboard, layout, player, package/trial flow, movie library, and ORBITECH-TV WORLD branding as the active application.

The world catalog integration loads the public iptv-org `channels.json`, `streams.json`, and (when available) `logos.json` datasets. Each valid public HTTPS stream is retained as a catalog entry; channel logo metadata and stream quality/labels are included when available. Country/category navigation is built from loaded catalog records.

## Run
Serve this folder using a local web server or deploy it as a static site. The catalog needs an internet connection on first load; browser cache is used when available. Public stream availability and geographic restrictions are controlled by each stream provider and may change.

## Merge notes
- Active dashboard files are from the first archive.
- The second archive's source app is preserved under `merge-source/` for reference; it is not loaded as a second dashboard, so it cannot replace the first dashboard UI.
- Existing active files/features were retained; catalog integration was enhanced to include the second build's logo/quality metadata.
