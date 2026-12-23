# RemoteStation Copilot Instructions

## Build and verification

- This is a PlatformIO firmware project for `board = leonardo` (`Arduino Leonardo`, ATmega32U4). The default environment is `leonardo`.
- Build: `pio run` or `make build`.
- Build one environment explicitly with `pio run -e leonardo`.
- Upload: `pio run --target upload` or `make upload`.
- Serial monitor: `pio device monitor -b 9600` or `make monitor`. Firmware serial output is fixed at 9600 baud.
- Upload and monitor: `make run`.
- Local static analysis: `make check` (runs `pio check`). CI runs `pio run` and governance-file checks, not static analysis.
- Clean build artifacts: `make clean`. Do not commit `.pio/`.
- Generate IDE/LSP compilation database: `make compiledb`.
- There is no test suite, test directory, or single-test runner. Hardware and serial behavior are verified by compiling and using a Leonardo with the VS1838B receiver.
- Serve the dependency-free web app locally: `make web`, then open `http://localhost:8080`. It uses the Web Serial API and is supported by Chrome, Edge, and Opera.

## Architecture

The runtime pipeline is:

`IR remote -> VS1838B/Pin 2 -> IRrecv -> 32-bit NEC code -> PlaystationControl -> IRtoHIDmapper -> Keyboard.press/delay/releaseAll`

- `src/main.cpp` initializes serial at 9600 baud, powers the receiver through `RECV_EN` on pin 3, starts `Keyboard`, enables IR decoding, and forwards each decoded code to `PlaystationControl`.
- `src/PlaystationControl.cpp` owns mode-switch state and repeat handling. `RADIO_TV` enters mode selection, the next numeric key selects a mode, and `0xFFFFFFFF` reuses `lastIR`. It clamps HID hold times to 2000 ms and must always call `Keyboard.releaseAll()`.
- `include/IRtoHIDmapper.h` defines `AppMode`, `IR2HID`, and the static mapping declaration. `src/IRtoHIDmapper.cpp` contains the mapping table and the active-mode lookup.
- `MODE_PS4` mappings apply in every mode. Other mappings apply only while `currentMode` matches. The firmware default is `MODE_YOUTUBE`; invalid mode-selection digits also fall back to YouTube.
- `include/RemoteHex.h` defines descriptive raw NEC constants. Values belong to the configured remote; never substitute a protocol example's values.
- `web/` is a plain static site with an interactive remote, serial monitor, and keymap viewer; it does not flash boards. `Decoder` in `web/app.js` mirrors `PlaystationControl::controlSignal`, while `web/firmware.hex` is the downloadable copy of the Leonardo firmware.

## Mapping and firmware conventions

- Mapping changes are duplicated and must stay synchronized:
  1. `include/RemoteHex.h`
  2. `src/IRtoHIDmapper.cpp`
  3. `README.md`
  4. `docs/mapping.md`
  5. `web/app.js` under `KEYMAP_DATA`
- Adding or removing an entry requires updating the table size in both `src/IRtoHIDmapper.cpp` and `include/IRtoHIDmapper.h`. The arrays are deliberately `static const`; the target has 2.5 KB SRAM and 28 KB flash.
- Keep `IRremote` v4 APIs (`IRrecv`, `decode_results`, `enableIRIn`/`resume`). PlatformIO must retain `DECODE_NEC` and `NO_LED_FEEDBACK_CODE`; do not introduce v2/v3 examples.
- Capture unknown codes over the 9600-baud serial monitor before mapping them. Preserve raw 32-bit hex values and HID hold durations.
- Keep `sendHID` safe: no zero HID dispatches, clamp hold time, and always release all keys.
- The README and `docs/` are user-facing sources of truth for wiring and mappings. Update `docs/mapping.md` profile tables and `web/index.html` when adding an application mode.
- After a firmware change intended for web distribution, rebuild and copy the binary:
  `cp .pio/build/leonardo/firmware.hex web/firmware.hex`

## Repository conventions

- Use `.editorconfig`: 2-space indentation and LF for source/text files; INI files use 4-space indentation.
- Use Conventional Commits. Relevant scopes include firmware, mapper, mappings, docs, hardware, build, and CI. `chore` commits are hidden by release-please.
- Follow the existing pull request template and include the verification commands and physical-hardware checks actually performed.
- CI is compilation-only. A firmware change is not complete until `pio run` passes; validate serial output and HID behavior on hardware when the change affects decoding, timing, modes, or mappings.
