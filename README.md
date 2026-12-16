# ORBITECH MASTER

Merged user-facing project. The feature base is version_07; the visual styling and user portal are drawn from version_05.

- Main dashboard: `index.html`
- User portal: `user.html`
- Main styles: `css/`
- Feature scripts: `js/`

See `MERGE-README.txt` for setup and limitations.


### Stream catalog and playback notes
The dashboard does not display an IPTV source link. The global channel catalog is still fetched from its configured public catalog endpoint. Respect the upstream repository license and each stream provider’s terms; public listing does not automatically grant redistribution rights. English audio/subtitles are auto-selected only when the stream provides them; generated English dubbing requires a configured translation service.


## Super Admin password
The Super Admin page (`admin.html`) now prompts for a password on first use.
Create a password of at least 12 characters; later visits require that password.
The login is scoped to the Super Admin page only and does not change the user/streaming
portal. Password verification uses a salted PBKDF2-SHA-256 hash in this browser.

**Security limitation:** this is a static, browser-local password gate, not production
authentication. A person with access to the site's source files or browser storage can
bypass it. For real protection, deploy behind HTTPS and enforce Super Admin identity,
sessions, and permissions on a server.
