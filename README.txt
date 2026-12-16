BTECH-TV WORLD PRO MAX — ADDITIONAL FEATURE-FILM LIBRARY

Dashboard design and existing player/access flow are preserved.

What changed:
- Added js/archive-library.js, which searches Internet Archive public/open movie collections.
- It checks each item's metadata and adds a film only when a runtime of at least 60 minutes is declared and a direct video file (MP4/M4V/WebM/OGV) is available.
- Each discovered film shows its runtime and links back to its archive item.
- The loader targets 3,000 additional eligible films, but the exact number depends on the archive's current catalog, metadata quality, network access, and playable files. It does not fabricate titles or claim that short films are 60 minutes.
- Existing four openly licensed Blender films remain in the initial catalog.

Important:
- The 3,000 count is a target, not a guarantee that 3,000 qualifying playable films will be found.
- The Internet Archive catalog is queried at runtime, so an internet connection is required. Some items may later become unavailable or have rights/region restrictions. Check each item's rights before public/commercial redistribution.
- The default free package channel limit and all existing dashboard design/access controls remain unchanged.
- Internet Archive video files may take time to load; browser autoplay policies can require the viewer to press Play.


ORBITECH WORLD CATALOG MERGE
- Integrated the ORBITECH global public stream catalog into this BTECH-TV Movies dashboard format. Existing CSS/layout and dashboard structure are retained.
- Added global stream loading from the public IPTV-org API, with 12-hour local catalog caching, countries, category filtering, search, and the existing player.
- Added Technology, Space, and World TV category choices dynamically where matching catalog entries are available.
- Stream availability is not guaranteed. The public catalog is not itself a blanket commercial license; verify each channel's rights and regional availability before distribution.
- The catalog requires internet access. Browser autoplay rules and provider CORS/stream restrictions may affect playback.
