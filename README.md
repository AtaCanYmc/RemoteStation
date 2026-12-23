<div align="center">
  <img src="assets/logo.png" alt="RemoteStation logo" width="140" height="140" />
  <h1>RemoteStation</h1>
  <p><strong>Control a PlayStation 4 with a TV remote and an Arduino Leonardo.</strong></p>

  <p>
    <a href="https://github.com/AtaCanYmc/RemoteStation/actions/workflows/ci.yml"><img src="https://github.com/AtaCanYmc/RemoteStation/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
    <a href="https://github.com/AtaCanYmc/RemoteStation/releases/latest"><img src="https://img.shields.io/github/v/release/AtaCanYmc/RemoteStation" alt="Latest release" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/AtaCanYmc/RemoteStation" alt="MIT license" /></a>
  </p>

  <p>
    <a href="https://atacanymc.github.io/RemoteStation/">Try the interactive remote</a> |
    <a href="docs/README.md">Documentation</a> |
    <a href="https://github.com/AtaCanYmc/RemoteStation/releases/latest">Download firmware</a>
  </p>
</div>

[![RemoteStation website with an interactive remote showing the decoded infrared signal](assets/website.png)](https://atacanymc.github.io/RemoteStation/)

RemoteStation reads the infrared signal from a remote and types the matching key into the console over USB. The PS4 sees an ordinary keyboard, so it needs no driver or console modification.

- **Five sets of keys.** System navigation always works. YouTube, Disney+, Browser and Netflix each add their own shortcuts.
- **Two parts.** An Arduino Leonardo and a 38 kHz infrared receiver, powered by the console's USB port.
- **Adaptable.** Read the codes from another NEC remote with the [browser monitor](https://atacanymc.github.io/RemoteStation/#monitor) and map them yourself.

## Quick start

### 1. Wire the receiver

| Receiver | Leonardo | Firmware name | Purpose |
| :--- | :--- | :--- | :--- |
| OUT | Pin 2 | `RECV_PIN` | Decoded pulses |
| VCC | Pin 3 | `RECV_EN` | 5 V, switched on at boot |
| GND | GND | | Ground |

Pin order differs between receiver modules. Check yours in the [hardware guide](docs/hardware.md) before connecting power.

### 2. Flash the board

Install [PlatformIO Core](https://docs.platformio.org/en/latest/core/installation/index.html), connect the Leonardo to your computer, then run:

```bash
git clone https://github.com/AtaCanYmc/RemoteStation.git
cd RemoteStation
pio run --target upload
```

To flash a prebuilt file instead, see [Flashing](docs/flashing.md).

### 3. Check it, then plug it into the PS4

Open the serial monitor and press a few buttons. Each press prints an infrared code.

```bash
pio device monitor -b 9600
```

The board is also a keyboard on your computer, so remote presses type into the focused window. When codes appear, move the cable to the PS4.

## Profiles

Press `RADIO_TV`, then a number:

| Press | Profile |
| :--- | :--- |
| `RADIO_TV`, `1` | YouTube (active at power-on) |
| `RADIO_TV`, `2` | Disney+ |
| `RADIO_TV`, `3` | PS4 Browser |
| `RADIO_TV`, `4` | Netflix |

Any other button after `RADIO_TV` selects YouTube. The profile resets to YouTube when the board loses power.

## Key map

These codes belong to one specific remote. For any other NEC remote, [replace them with your own](docs/mapping.md#adding-custom-mappings).

### System keys (work in every profile)

| Remote Function | Raw Hex Code | HID Output | PS4 action |
| :--- | :--- | :--- | :--- |
| `UP` | `0x80BF53AC` | `KEY_UP_ARROW` | D-Pad Up |
| `DOWN` | `0x80BF4BB4` | `KEY_DOWN_ARROW` | D-Pad Down |
| `LEFT` | `0x80BF9966` | `KEY_LEFT_ARROW` | D-Pad Left |
| `RIGHT` | `0x80BF837C` | `KEY_RIGHT_ARROW` | D-Pad Right |
| `OK` | `0x80BF738C` | `KEY_KP_ENTER` | Cross (Confirm / Select) |
| `EXIT` | `0x80BFA35C` | `0x08` (Backspace) | Circle (Back / Cancel) |
| `LANG` | `0x80BF609F` | `KEY_ESC` | Circle (Alternative Back) |
| `MENU` | `0x80BFA956` | `KEY_PAUSE` | PlayStation Button (Quick Tap) |
| `ON_OFF` | `0x80BF3BC4` | `KEY_PAUSE` (1000ms) | PlayStation Button (Hold / Power Menu) |
| `FAV` | `0x80BF916E` | `KEY_PRINT_SCREEN` | Share Menu |
| `OPT` | `0x80BF6996` | `KEY_F3` | Options Menu |
| `NUM_0` to `NUM_9` | `0x80BFE11E` - `0x80BF23DC` | `'0'` to `'9'` | Numpad Input |

### Profile keys

| Mode | Remote Key | Raw Hex Code | HID Keystroke | Function |
| :--- | :--- | :--- | :--- | :--- |
| `Youtube` | `PLAY` | `0x80BF708F` | `0x20` (Space) | Play / Pause |
| `Youtube` | `REWIND` | `0x80BFD02F` | `'J'` | Seek backward 10 seconds |
| `Youtube` | `FAST_FORWARD` | `0x80BF30CF` | `'L'` | Seek forward 10 seconds |
| `Youtube` | `MUTE` | `0x80BF39C6` | `'M'` | Toggle audio mute |
| `Youtube` | `PREV` | `0x80BFA05F` | `KEY_F4` | Previous track / video |
| `Youtube` | `NEXT` | `0x80BFE01F` | `KEY_F5` | Next track / video |
| `Youtube` | `INFO` | `0x80BF0BF4` | `'S'` | Focus search bar |
| `Disney+` | `MUTE` | `0x80BF39C6` | `'M'` | Toggle audio mute |
| `Disney+` | `REWIND` | `0x80BFD02F` | `'O'` | Seek backward |
| `Disney+` | `FAST_FORWARD` | `0x80BF30CF` | `'P'` | Seek forward |
| `Browser` | `INFO` | `0x80BF0BF4` | `KEY_F1` | Address bar focus |
| `Browser` | `SUBT` | `0x80BF31CE` | `KEY_F2` | Toggle full screen |
| `Netflix` | `PLAY` | `0x80BF708F` | `0x20` (Space) | Play / Pause |
| `Netflix` | `MUTE` | `0x80BF39C6` | `'M'` | Toggle audio mute |
| `Netflix` | `REWIND` | `0x80BFD02F` | `KEY_LEFT_ARROW` | Seek backward 10 seconds |
| `Netflix` | `FAST_FORWARD` | `0x80BF30CF` | `KEY_RIGHT_ARROW` | Seek forward 10 seconds |
| `Netflix` | `INFO` | `0x80BF0BF4` | `'S'` | Audio & subtitles / search |

## How it works

```mermaid
flowchart LR
    Remote["IR remote"] -->|"38 kHz NEC"| Receiver["IR receiver"]
    Receiver -->|"Pin 2"| Decoder["IRremote decoder"]
    Decoder -->|"32-bit code"| Control["PlaystationControl"]
    Control -->|"Active profile"| Mapper["IRtoHIDmapper"]
    Mapper -->|"Key and hold time"| Keyboard["USB keyboard"]
    Keyboard --> PS4["PS4"]
```

The firmware uses 8.8 KB of 28 KB flash and 2.2 KB of 2.5 KB SRAM.

## Documentation

| Guide | Use it to |
| :--- | :--- |
| [Hardware](docs/hardware.md) | Choose parts and wire the receiver |
| [Flashing](docs/flashing.md) | Build from source or flash a prebuilt file |
| [Key mapping](docs/mapping.md) | Understand profiles and add your own remote |
| [Troubleshooting](docs/troubleshooting.md) | Fix missing codes, stuck keys and detection problems |

## Development

| Command | Result |
| :--- | :--- |
| `make build` | Compile the firmware |
| `make upload` | Flash the connected board |
| `make monitor` | Open the serial monitor |
| `make check` | Run static analysis |
| `make web` | Serve the website at `http://localhost:8080` |

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). RemoteStation is not affiliated with Sony Interactive Entertainment.
