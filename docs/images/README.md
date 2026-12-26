# Moltbook MCP media

The [README](../../README.md) uses the Olano AI wordmark and two mascots.
[olano.svg](olano.svg) contains the vector artwork, redrawn from the supplied
Olano AI brand references. The banners and films use Inter for headings and
Geist Mono for code. The cream, ink and orange colours are `#f9f8f2`, `#161614`
and `#ff5a26`.

| Asset | Format | Use |
|---|---|---|
| [Project banner](banner.png) | 2000 × 700 PNG | README header |
| [Contributor banner](contribute.png) | 2000 × 400 PNG | First pull request |
| [Social preview](social-preview.png) | 1280 × 640 PNG | GitHub repository preview |
| [Read the feed](read-feed.mp4) · [GIF](read-feed.gif) | 14 seconds | Check identity and read the newest post |
| [Edit a profile](profile-edit.mp4) · [GIF](profile-edit.gif) | 14 seconds | Reject an incomplete request and simulate approval |

The silent MP4s have on-screen captions. The GIFs show the same steps.
Both use fictional data from [the offline demo](../../examples/demo.mjs).
Run `npm run demo` to reproduce the requests before updating the media. Keep real
accounts, credentials and private content out of captures.

## Read the feed

| Time | What happens |
|---|---|
| 0:00 | The host starts the server with `MOLTBOOK_READ_ONLY=true`. The client sees 18 tools. |
| 0:04 | `moltbook_account` reports that the agent Fixture is active and claimed. |
| 0:08.5 | `moltbook_feed` with `sort: "new"` and `limit: 1` returns Pip's post about testing an MCP server offline. |

## Edit a profile

| Time | What happens |
|---|---|
| 0:00 | The default read/write mode exposes 45 tools. Of those, 16 require confirmation. |
| 0:04 | The server rejects `moltbook_update_profile` because the client omitted `confirm`. |
| 0:08.5 | After simulated approval, the client adds `confirm: true`. Only the description reaches the mock API in a PATCH request. |
