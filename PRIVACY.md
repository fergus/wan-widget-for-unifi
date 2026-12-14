# Privacy policy

WAN Widget for UniFi is a desktop widget that reads statistics from your own UniFi
gateway. It has no accounts, no analytics and no telemetry, and the developer runs no
server that receives data from it.

This policy covers the Windows app. The Omarchy bar plugin is noted at the end.

## What the widget reads from your gateway

The widget calls your gateway's local API over HTTPS, at the address you enter in
Settings. It reads:

- WAN download and upload rates, and 24-hour and 7-day history
- data used in the current billing month
- WAN status, uptime, latency and availability
- the WAN IP address and the name of your internet provider

This data is shown in the widget and is not saved to disk or sent anywhere else.

## Your API key

You create the UniFi API key on your gateway and paste it into Settings. The widget:

- stores it in Windows Credential Manager (entry name `unifi-widget`), never in a file
- sends it only to the gateway address you entered, over HTTPS
- if you allow the gateway's self-signed certificate, pins it on first connection and
  refuses to connect, and tells you, if it later changes. Settings > Forget pinned
  certificate clears the pin.

## Network destinations

In normal running the widget connects to exactly three places:

| Destination | Why | What it receives | Can you turn it off? |
|---|---|---|---|
| Your UniFi gateway | Read the statistics above | Your API key, over HTTPS | No, it is the widget's purpose |
| `https://api.ipify.org` | Look up your public IP every 5 minutes | Your public IP address, as with any web request | Yes: untick Settings > "Look up my public IP", or set Lookup URL to another HTTPS service |
| `https://github.com/fergus/wan-widget-for-unifi` | Check for app updates | Your public IP address, as with any web request | No |

ipify and GitHub are third parties with their own privacy policies. The widget sends
them no identifier, key or statistics, only the request itself.

### Find gateway

When you click Settings > Find gateway, and once when Settings opens before an API key
is saved (first run), the widget also looks for a UniFi console on your local network.
It sends one HTTPS request (`GET /api/system`) to each of up to
three addresses: the `.1` address of your PC's own network, `192.168.1.1` and
`192.168.0.1`. These may be devices other than your gateway, such as another router.

The requests carry no API key or other data, accept any certificate since nothing
secret is exchanged, and give up after 3 seconds. Any console that answers is listed
for you to choose from; on first run a single answer is filled in as the gateway
address. Nothing is saved until you save Settings.

## What is stored on your computer

| What | Where | Contents |
|---|---|---|
| API key | Windows Credential Manager, `unifi-widget` | The key you entered |
| Settings | `%APPDATA%\io.github.fergus.unifi-widget\settings.json` | Gateway address, poll interval, billing day, time zone, IP lookup address |
| Window position | `...\window.json` | Size and position of the widget |
| Gateway certificate | `...\gateway-pin.json` | The gateway's TLS certificate fingerprint |
| Last public IP | `...\notify-state.json` | Your last public IP, so the widget can tell you when it changes |
| Log | `%LOCALAPPDATA%\io.github.fergus.unifi-widget\logs\` | Errors and connection events, kept to about 1 MB |

Nothing leaves your computer except the requests in the table above. The log is sent
only if you attach it to a bug report yourself.

## Removing your data

- **API key:** open Credential Manager > Windows Credentials, and remove `unifi-widget`.
  Entering a new key in Settings replaces the old one.
- **Everything else:** uninstall the widget and tick the option to delete app data, or
  delete the two `io.github.fergus.unifi-widget` folders above.

## Omarchy bar plugin

The Linux plugin reads the same gateway data and uses the same public IP lookup. It
stores the API key in `~/.config/wan-widget-for-unifi/api-key`, readable only by you.
Delete that file to remove it.

## Changes and contact

Changes to this policy are recorded in this file's history. Questions go to
[GitHub issues](https://github.com/fergus/wan-widget-for-unifi/issues).
