# AGENTS.md

Firmware for an Arduino Leonardo (ATmega32U4): decodes 38 kHz NEC infrared via `IRremote` v4 and emits USB HID keyboard keys through `Keyboard`. `web/` is a dependency-free static site with an interactive remote, serial monitor and firmware download.

## Build and verify

- Toolchain is PlatformIO Core (`pio`); default env is `leonardo` from `platformio.ini`.
- The only automated verification is compilation: `pio run` (or `make build`). CI (`.github/workflows/ci.yml`) runs only `pio run` plus a check that governance files exist. There is no test suite, no lint gate, and no `test/` directory.
- `make check` runs `pio check` locally; CI does not.
- `make compiledb` regenerates `compile_commands.json` for clangd/CLion.
- Flash/monitor: `make upload`, `make monitor` (9600 baud), `make run` (upload then monitor).
- Serial output is fixed at 9600 in `src/main.cpp`; the monitor must match.

## Firmware layout

- `src/main.cpp`: pins `RECV_PIN=2`, `RECV_EN=3`; prints each decoded code as hex, then forwards it to `PlaystationControl`.
- `include/RemoteHex.h`: raw 32-bit NEC codes. `include/IRtoHIDmapper.h`: `AppMode` enum and `IR2HID` struct.
- `src/IRtoHIDmapper.cpp`: static `buttons` table; `src/PlaystationControl.cpp`: mode state machine and HID dispatch.
- Adding/removing a mapping requires updating the table size in **both** `src/IRtoHIDmapper.cpp` (`buttons[38]`) and `include/IRtoHIDmapper.h` (`static const IR2HID buttons[38]`). A mismatch silently drops or misreads entries.
- `MODE_PS4` rows match in every mode; all other rows match only the active `currentMode` (see `searchIR`).
- The default `currentMode` is `MODE_YOUTUBE`, and an unrecognized digit after `RADIO_TV` falls back to `MODE_YOUTUBE`.
- `0xFFFFFFFF` (`HOLD`) is the NEC repeat frame; it re-dispatches `lastIR`. `sendHID` clamps hold time to 2000 ms and must always call `Keyboard.releaseAll()`.
- Keep the mapping table static (`const`): the target has 2.5 KB SRAM / 28 KB flash.
- `IRremote` is v4 (`IRrecv`, `decode_results`, `enableIRIn`); do not paste v2/v3 examples. `platformio.ini` sets `DECODE_NEC` and `NO_LED_FEEDBACK_CODE` — keep `DECODE_NEC`.

## Mapping changes are duplicated

A key mapping lives in five places. Update all of them or the firmware and web UI drift:

- `include/RemoteHex.h`
- `src/IRtoHIDmapper.cpp`
- `README.md` key tables
- `docs/mapping.md`
- `web/app.js` (`KEYMAP_DATA`)

Also update `docs/mapping.md` profile tables and `web/index.html` when adding a mode.

## Web app

- `web/` is plain HTML/CSS/JS with no build step. `make web` serves it at http://localhost:8080.
- `web/firmware.hex` is a committed copy of `.pio/build/leonardo/firmware.hex` (the only `.hex` not gitignored). After a firmware change meant for the web download, rebuild and copy it:
  `cp .pio/build/leonardo/firmware.hex web/firmware.hex`
- `Decoder` in `web/app.js` mirrors `PlaystationControl::controlSignal` and drives both the on-page remote and the serial monitor. Change them together. The site does not flash boards.
- Web Serial requires Chrome, Edge, or Opera. `web/llm.txt` and `web/llms.txt` are duplicates.

## Conventions

- Conventional Commits are required; release-please on `main` derives versions and `CHANGELOG.md`. `chore` commits are hidden from the changelog.
- The release workflow compiles and uploads `.pio/build/leonardo/firmware.hex` and `firmware.elf` to the GitHub release.
- `.editorconfig`: 2-space indent and LF; `.ini` files use 4 spaces. Never commit `.pio/`.
- `README.md` and `docs/` are the user-facing source of truth for wiring and mappings; keep them in sync with code.
