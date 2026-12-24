# WAN Widget for UniFi

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/widget-dark.png">
  <img src="docs/images/widget-light.png" width="360" alt="The widget: download 8.0 Mbit/s and upload 2.1 Mbit/s above the last 5 minutes of throughput, with the scale lines at 10 and 5 Mbit/s and buttons for 5m, 1h, 24h and 7d; below, 463.0 GB used this month, 1d 5h uptime, a public IP with a CGNAT badge and 11 ms latency">
</picture>

**[Website and live demo](https://fergus.github.io/wan-widget-for-unifi/)** · [Download for Windows](https://github.com/fergus/wan-widget-for-unifi/releases/latest) · [Omarchy bar plugin](#omarchy-bar-plugin)

A small Windows 11 desktop widget that shows, from your UniFi gateway's local API:

- a graph of WAN download and upload throughput: live for the last 5 minutes or hour,
  or the last 24 hours and 7 days from the gateway's history. Hover it to read values
- data used so far in your billing month
- your public IP address, with a CGNAT badge when the gateway's WAN address differs
- uptime: how long the WAN link has been up since its last disconnect
- internet latency, as measured by the gateway
- an "Away" state that pauses everything when you take the PC off your home network

It sits on top of other windows or pins to the desktop, lives in the tray, and can
start with Windows.

On Linux with [Omarchy](https://omarchy.org/), the same figures are available as a
[bar plugin](#omarchy-bar-plugin) instead.

> Not affiliated with or endorsed by Ubiquiti Inc. UniFi is a trademark of Ubiquiti Inc.

> Built with the help of an AI coding assistant (Claude Code), with the author's review and testing.

## Requirements

- Windows 11 (WebView2 is built in)
- A UniFi API key, from either:
  - a UniFi OS console with the Network application (Cloud Gateway, Dream Machine, Dream
    Router, Cloud Key and so on). Tested on a UCG Ultra with Network 10.6.
    On Network 11 the 24h and 7d graphs and the month's usage need a key from an admin
    with full access to Network.
  - UniFi OS Server, the self-hosted version of UniFi OS (usually `https://host:11443`).

The older self-hosted **UniFi Network Server** (the one on port 8443) is not supported:
it has no API keys, only username and password login. Test connection tells you if
that is what it found.

Reports from other consoles, versions and dual-WAN setups are welcome. A dual-WAN
gateway's second WAN shows in the latency tooltip; that part is not yet confirmed on
real dual-WAN hardware, so please
[open an issue](https://github.com/fergus/wan-widget-for-unifi/issues/new?template=bug_report.yml)
if it looks wrong.

## Install

With [winget](https://learn.microsoft.com/windows/package-manager/winget/):

```
winget install fergus.WANWidgetForUniFi
```

Or download the `-setup.exe` installer from the
[latest release](https://github.com/fergus/wan-widget-for-unifi/releases/latest).
Either way, the widget updates itself from the tray menu (**Check for updates**).

## Setup

1. In the UniFi Network app, open **Settings > Control Plane > Integrations** and
   create an API key.
2. Start the widget. On first run it opens Settings and looks for UniFi consoles on
   your network. If it finds yours, the address is filled in; otherwise press **Find
   gateway** or type the address shown in the UniFi app. Paste the API key and press
   **Test connection**. If your key can see more than one site, pick one from the
   **Site** list.
3. Set your billing day so the monthly figure resets when your ISP's month does. The
   month starts at midnight in the gateway's timezone, which the widget reads from the
   gateway. Set a timezone only to override it.
4. Press **Save**. The widget starts showing live numbers within a few seconds. Turn on
   **Start with Windows** if you want it every time you sign in.

The gateway uses a self-signed certificate. The widget trusts the certificate it sees
on the first connection and refuses a different one later, until you press
**Forget pinned certificate** in Settings.

## Using the widget

Hover a figure for detail:

| Field | Tooltip |
|---|---|
| Month | The download and upload split for the billing month |
| Uptime | Your ISP, how long the WAN link has been up and when it came up, and how long the gateway itself has been running and when it booted |
| IP | Your public IP and the gateway's WAN address |
| Latency | Latency to each target the gateway monitors (Microsoft, Google and Cloudflare, as in the UniFi app), the average, lowest and highest over the last few minutes, and WAN availability over the last 24 hours |

Latency and uptime are measured by the gateway, so they describe your internet
connection rather than your Wi-Fi. Per-target latency and availability need a gateway
that reports `uptime_stats`; without it you still get the overall latency.

### Reading the graph

The buttons over the graph pick how far back it looks. The windows measure throughput
in different ways, so the same burst of traffic peaks at a different height in each:

| Window | Each point on the line | Peaks |
|---|---|---|
| 5m | The gateway's current rate, read every 2 seconds while the widget runs | Highest. Short bursts show at close to their real speed |
| 1h | The same live rate. Where the widget was not running, the gateway's 5-minute averages | Highest where live, lower where averaged |
| 24h | The average over 5 minutes, from the gateway's own history | Lower. A burst is spread over its 5 minutes |
| 7d | The average over an hour, from the gateway's own history | Lowest. A burst is spread over its hour |

For example, a 30-second download at 120 Mbit/s, with the connection idle otherwise,
shows at about 120 Mbit/s on 5m and 1h, about 12 Mbit/s on 24h (30 of 300 seconds),
and about 1 Mbit/s on 7d (30 of 3,600 seconds). Nothing is missing: the gateway only
keeps averages for the longer periods. On a real day the gap is smaller but still clear:
on a UCG Ultra, the busiest 5 minutes averaged 124 Mbit/s and the busiest hour 63 Mbit/s.

The scale fits each window's own highest point, so read the labels rather than
comparing line heights between windows. The month's data total is unaffected: it counts every byte, whichever
window you look at.

The tray menu (left-click the icon to show or hide the widget) has Click-through, Pin
to desktop, Check gateway now, Settings, Start with Windows and Check for updates.

### Notifications

The widget can show a Windows notification when:

- your internet connection goes down, and when it is back (with how long it was out).
  This is the gateway's own view of its WAN, checked once a minute. On a dual-WAN
  gateway each connection is reported separately.
- your public IP address changes, including a change while the PC was off.
- the gateway stops answering for over a minute while the PC is still on your home
  network. Leaving home is Away, not an outage, so it sends nothing.
- a new version is available: once per version each time the widget starts.

All four are on by default; turn any of them off under **Settings > Notifications**.
Windows' own notification and Focus settings still apply.

### Accessibility

- The rates read as "Download" and "Upload" to screen readers, and each figure at the
  bottom is followed by the same detail its tooltip shows, so nothing is mouse-only.
- The graph has a text summary (the window, and the highest and latest rates), kept up
  to date. Tab to the graph and use the left and right arrow keys to read values along
  it (Shift for bigger steps, Home and End for the ends, Escape to stop); the readout is
  announced as it changes.
- Everything you can Tab to has a visible focus outline.
- In a Windows contrast theme the graph and badges use the theme's colours.
- Settings announces Test connection results, errors, Find gateway and update status.

### Away from home

<picture>
  <img src="docs/images/widget-away.png" width="360" alt="The widget dimmed, with Away in place of the rates and a banner reading Away from your home network. Paused. Click to check again">
</picture>

The widget talks only to your gateway, so away from home it has nothing to show. After
three polls in a row get no answer and the PC's network address has changed since the
last good reading, it says Away, dims the last values and stops polling. Nothing is
sent to the gateway or the IP lookup until it resumes, which happens when:

- the PC's network address changes (you join another network, or come home),
- you click the banner or choose **Check gateway now** in the tray, or
- you save settings.

If the gateway is down while the PC is still on your home network, the widget does not
go Away. It keeps retrying, backing off to once a minute, and recovers by itself.

### If something looks wrong

| You see | Likely cause |
|---|---|
| "The gateway rejected the API key" | The key is wrong or was deleted. Create a new one and paste it in Settings |
| "The gateway has no site with that name" | The site in Settings is not `default`. Use the site's name as shown in the UniFi Network app |
| "Can't reach the gateway" | Wrong address, or this PC is not on the gateway's network. Away mode takes over after about 30 seconds if you have left it |
| "No answer from the gateway within 8 seconds" | The gateway is busy or restarting, or the address answers but slowly. The widget retries and backs off on its own |
| "This is a legacy self-hosted UniFi Network Server" | Shown by Test connection. That server has no API keys, so the widget cannot use it (see Requirements) |
| "The gateway's certificate has changed" | The gateway regenerated its certificate. If you expected that, press **Forget pinned certificate** in Settings |
| "No recent data" | The widget has not heard from the gateway for 15 seconds. It dims and recovers on its own |
| "History unavailable" on 24h or 7d | The gateway could not be asked for its history, for example while Away. The 5m and 1h windows keep working |
| "The API key is not allowed to read it" on 24h or 7d, or the month shows `-` | Network 11 only gives history to admins with full access to Network. Create the key from such an account |
| Uptime or Latency shows `-` | The gateway did not report it. Older Network versions may not; check for an update |

Settings has **Test connection** and **Open log folder**; attach the log when reporting
a problem.

### Privacy

The widget talks to your gateway and, for the public IP, to `https://api.ipify.org`
every 5 minutes. You can change the lookup address or turn it off in Settings. It also
checks GitHub for app updates. Nothing else leaves your network. See
[PRIVACY.md](PRIVACY.md) for what is stored and how to remove it.

## Omarchy bar plugin

On [Omarchy](https://omarchy.org/) (Linux) the same figures are available as a bar
plugin that takes its colours and font from your theme. It is separate from the Windows
app and shares only the gateway API notes in [docs/DESIGN.md](docs/DESIGN.md).

<p align="center">
  <img src="docs/images/omarchy-popup.png" width="365" alt="The Omarchy bar with the pill reading down 4.9M and up 1.1M, and its popup below: download 4.9 Mbit/s and upload 1.1 Mbit/s over the last 5 minutes, with buttons for 5m, 1h, 24h and 7d; 338.6 GB used this month, 1d 5h uptime with the gateway up 37 days, IP 203.0.113.7 from ExampleISP, and 11 ms latency with Microsoft, Google and Cloudflare at 10, 12 and 7 ms and 99.72% up">
</p>

- **Bar pill:** live download and upload, e.g. `↓8.0M ↑2.1M`. It dims when the gateway
  has not answered for 15 seconds, and shows an icon only on a vertical bar. Middle-click
  refreshes.
- **Popup (click the pill):** the 5m, 1h, 24h and 7d graph with a hover readout, month
  usage, uptime, public IP with a CGNAT note, and latency per target with 24-hour
  availability. Esc closes it.

### Install

```bash
omarchy plugin add https://github.com/fergus/wan-widget-for-unifi.git --enable
```

Needs `curl` and `openssl`. Click the pill and paste your UniFi API key into the box
(create one under **Settings > Control Plane > Integrations**, as in [Setup](#setup)).
**Change API key** at the bottom of the popup replaces it later. The key is saved to
`~/.config/wan-widget-for-unifi/api-key`, readable only by you, and is never in
`shell.json`.

### Settings

Set these on the widget's entry in `~/.config/omarchy/shell.json` (or in Omarchy's
plugin settings); they apply on save.

| Key | Default | |
|---|---|---|
| `gatewayUrl` | `https://192.168.1.1` | `https://host`, or `https://host:11443` for UniFi OS Server |
| `site` | `default` | The site id from the UniFi API |
| `billingDay` | `1` | Day your ISP's month starts. Uses this PC's timezone, not the gateway's |
| `pollSeconds` | `3` | How often live rates are fetched |
| `ipLookupUrl` | `https://api.ipify.org` | Shows your real public IP behind CGNAT. Empty turns the lookup off |

### Certificate and troubleshooting

Like the Windows app, the plugin pins each gateway's certificate on first connection
(one file per address in `~/.local/state/wan-widget-for-unifi/pins/`) and refuses a
different one later. Changing the gateway address pins the new gateway. If you replace
the certificate, forget the pins:

```bash
~/.config/omarchy/plugins/io.github.fergus.wan-widget-for-unifi/omarchy/wan-fetch forget
```

The popup's status line says what is wrong: no key saved, certificate unreadable or
changed, wrong site or key, or gateway unreachable. The Omarchy shell log
(`qs log`) shows QML errors. The plugin has no notifications or "Away" state.

## Configuration files

Settings live in `%APPDATA%\io.github.fergus.unifi-widget\settings.json` (see
`crates/widget-core/src/settings.rs` for fields and defaults). The API key is stored
in Windows Credential Manager (service `unifi-widget`), never in that file.

Other files in the same folder, all written by the app:

- `window.json`: window position and the Pin to desktop choice.
- `gateway-pin.json`: SHA-256 of the gateway's certificate, pinned on first connection.

Errors go to a log file in `%LOCALAPPDATA%\io.github.fergus.unifi-widget\logs`
(Settings > Open log folder). Attach it to bug reports; it never contains the API key.

The installer installs per user to `%LOCALAPPDATA%\WAN Widget for UniFi`. Start with
Windows writes an HKCU Run entry that points at the exe it was enabled from, so turn it
off and on again after moving the app.

## Building from source

| Path | What | Builds on |
|---|---|---|
| `crates/widget-core` | Parsing, billing-cycle maths, CGNAT detection, settings validation (no I/O) | Linux and Windows |
| `ui/` | Static HTML/JS front end; opens in a plain browser with synthetic data | Anywhere (Node 22 for tests) |
| `src-tauri/` | Tauri 2 shell: window, poller, tray, settings file, Credential Manager | Windows |
| `omarchy/` | Omarchy bar plugin (QML, `Model.js`, `wan-fetch`); manifest at the repo root | Linux with Omarchy |

Tests:

```
cargo test            # widget-core
cd ui && npm test     # graph helpers and formatters
cd omarchy && node --test   # Omarchy plugin parsing and formatting
```

The Windows app needs Rust, Node, WebView2 and the Visual Studio C++ build tools:

```
cargo install tauri-cli --version "^2"
cd src-tauri
cargo tauri dev                        # run from source
cargo tauri build                      # NSIS installer in target\release\bundle\nsis
```

Releases are prepared with `scripts/prepare-release.ps1` and published by pushing a
`v*` tag, which builds the installer and opens a draft GitHub release. The steps are in
[docs/RELEASING.md](docs/RELEASING.md).

Design notes, API findings and open risks are in [docs/DESIGN.md](docs/DESIGN.md).

## License

Licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or
[MIT license](LICENSE-MIT), at your option.

Unless you explicitly state otherwise, any contribution intentionally submitted for
inclusion in this project by you, as defined in the Apache-2.0 license, shall be dual
licensed as above, without any additional terms or conditions.
