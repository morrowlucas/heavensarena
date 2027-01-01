## Production deployment

Every push to `main`, including a merged pull request, automatically deploys to [hxh.addisonserver.com](https://hxh.addisonserver.com/). Verify changes on a feature branch and check CI before merging. After deployment, check the version, fighter artwork and audio requests in production. Tagged GitHub Releases and their checksums are separate from live deployment.

## Heaven’s Arena · v0.9.0-rc.2

This prerelease focuses on combat timing, placement and returning players.

- Basic strikes reach full extension at contact. Killua uses a kick for airborne basic strikes without changing damage or reach.
- From floor 100, defensive rivals can delay a guarded counter after repeated strikes. When WAIT appears, dodge on DODGE NOW or move out of range.
- Placement explains the controls and shows your earned floor after a win.
- Switching apps clears held controls and stops crowd playback. Arena artwork caching is bounded.

### Play locally

Download `heavensarena-v0.9.0-rc.2.zip` and `SHA256SUMS` into the same folder. On macOS, run `shasum -a 256 -c SHA256SUMS` there and check for OK. Extract the ZIP. In the extracted folder run `python3 -m http.server 4173 --bind 127.0.0.1`, then open [localhost:4173](http://localhost:4173/). Opening the HTML file directly can prevent audio playback.

For an existing career, close older game tabs and use the same browser profile, hostname and port as before. Substitute your previous port for 4173. For a fresh test, choose an unused port. The v1 save format is unchanged. Saves remain local to your browser.

### Verification

The game owner reported a UAT pass for M3d. Physical multitouch, native Safari audio, hardware performance, upgrade and rollback testing, and five first-time player sessions remain open before v1.0.0. Artwork credits are in ARTWORK.md.
