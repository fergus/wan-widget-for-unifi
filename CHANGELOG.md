# Changelog

All notable changes to WAN Widget for UniFi. Versions follow
[semantic versioning](https://semver.org/).

## 0.4.2 - 2026-12-28

- Fixed the 1h and 24h graphs sometimes starting with no history, or "History
  unavailable: state not managed", for the first 5 minutes after the widget starts.
- When the gateway's history cannot be read, the widget tries again after about a
  minute rather than 5.

## 0.4.1 - 2026-12-26

- Fixed on UniFi Network 11: the 24h and 7d graphs were empty and the month's usage
  showed 0, because Network 11 moved this history to a new place. Network 10 works as
  before. On Network 11 the API key must belong to an admin with full access to Network.
- When the gateway has no history, the month shows "-" rather than 0 or an earlier total.
  The Omarchy popup now says why a graph is empty.
- The 1h graph is full straight after a restart or sleep: the gateway's 5-minute averages
  fill the parts the widget was not running for.
- Omarchy: switching between 24h and 7d while one was loading could show the wrong data.

### Also included: 0.4.0 (2026-12-18, not published)

- Omarchy: a bar plugin for Linux (Omarchy / Quickshell) with the same figures and
  graph in the Omarchy theme: live rates in the bar, and a popup with the 5m, 1h, 24h
  and 7d graph, month usage, uptime, IP and per-target latency. Paste the API key into
  the popup. See "Omarchy bar plugin" in the README.
- Security: the widget no longer follows redirects from the gateway, so the API key
  cannot be forwarded to another address. The pinned gateway certificate is saved in
  a way that a crash cannot corrupt. Updated TLS certificate checks (rustls-webpki,
  webpki-roots) and serde_json, url and other crates for published advisories, and
  replaced yanked serde and pin-project-lite releases.
- Security (Omarchy): the plugin refuses a gateway address that is not https, and the
  public IP lookup only uses https.
- Omarchy: the pinned certificate is kept per gateway address, so changing the address
  no longer reports "Gateway certificate changed". An existing pin still applies until
  a gateway matches it; run `wan-fetch forget` if you moved to a new gateway.

## 0.3.0 - 2026-10-22

- Windows notifications when the internet goes down and comes back, when your public IP
  changes, when the gateway stops answering for over a minute, and when a new version
  is available. Each can be turned off in Settings > Notifications.
- Accessibility: screen readers hear "Download" and "Upload" rather than arrows, get a
  text summary of the graph and the detail behind each figure, and can read the graph
  with the arrow keys. Visible focus outlines, Windows contrast themes for the graph,
  and Settings announces results and errors.
- Richer graph: switch between the last 5 minutes, hour, 24 hours and 7 days with the
  buttons over the graph. 24 hours and 7 days come from the gateway's own 5-minute and
  hourly averages, so they are there straight after a restart. Hover the graph to read
  the time and both rates at that point. The scale tops out at a multiple of 10
  (for example 130 Mbit/s), with a labelled line at 50%.
- **Find gateway** in Settings looks for UniFi consoles on your network, and runs by
  itself the first time. It tries your PC's own network and the common UniFi addresses,
  without sending your API key.
- The **Site** field lists the sites your API key can see.
- UniFi OS Server (self-hosted UniFi OS, usually on port 11443) is supported and
  documented. Test connection explains when an address is the legacy self-hosted
  UniFi Network Server, which has no API keys and cannot be used.
- Dual-WAN gateways: the second WAN's latency and availability show in the latency
  tooltip when the gateway reports them. Not yet confirmed on dual-WAN hardware.
- Windows now lists the publisher as "fergus" under Installed apps (it said "github").
- Fixed a run of spaces in the middle of Test connection's timezone warning.

## 0.2.0 - 2026-10-20

- Latency (gateway to internet, as measured by the gateway) and how long the WAN link
  has been up since its last disconnect. Hover them for detail: latency per monitor
  target (Microsoft, Google, Cloudflare), the recent range and 24-hour availability;
  uptime with your ISP, when the link came up and when the gateway last booted.
- Away mode: when the PC leaves the gateway's network, the widget says "Away", dims the
  last values and stops polling entirely, including the IP lookup. It resumes when the
  PC's network address changes, when you click the banner or choose **Check gateway
  now** in the tray, or when you save settings. A gateway that is down while the PC is
  still on the home network keeps the existing retry-with-backoff behaviour.

## 0.1.1 - 2026-10-20

- The log now records the result of each update check, so update problems can be
  diagnosed from the log file.
- First release delivered through auto-update. If you have 0.1.0, the tray and
  Settings offer it within a day of starting the widget.

## 0.1.0 - 2026-10-20

First public release.

- Live WAN download and upload graph from the gateway's local API, sharp at any
  display scaling.
- Data used in the current billing month, with a configurable billing day. The month
  starts at midnight in the gateway's own timezone unless you override it.
- Public IP address, with a CGNAT badge when the gateway's WAN address differs.
- Tray menu: show or hide, click-through, pin to desktop, Start with Windows, updates.
- API key in Windows Credential Manager; the gateway's self-signed certificate is
  pinned per host on first use.
- Plain-English errors, and a log file for bug reports (Settings > Open log folder).
- Signed auto-update from GitHub releases. Nothing installs until you choose it.
