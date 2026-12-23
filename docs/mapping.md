# Protocol and key mapping

[Documentation index](README.md) | [Project README](../README.md)

How RemoteStation decodes a button press, chooses a key, and how to add your own.

---

## Infrared Protocol (NEC 32-bit Format)

RemoteStation decodes the standard **NEC transmission protocol**:

1. **Leading Pulse**: 9 ms leading pulse followed by a 4.5 ms space.
2. **Address Field**: 8-bit address followed by its 8-bit logical inverse.
3. **Command Field**: 8-bit command followed by its 8-bit logical inverse.
4. **Repeat Frame**: When a button is held down, the remote emits a 9 ms pulse followed by a 2.25 ms space and a single end bit (`0xFFFFFFFF`).

In `RemoteStation`, repeat frames (`HOLD`) inherit the last valid decoded command (`lastIR`), ensuring responsive scrolling in menus. Holding a button with no mapping in the active profile sends nothing.

---

## State Machine Profiles

The firmware separates button assignments into system-wide keys and profile-specific hotkeys:

```mermaid
stateDiagram-v2
    [*] --> YouTube : Default Mode
    
    state "Profile Selection State" as ModeSelect
    
    YouTube --> ModeSelect : Press RADIO_TV
    DisneyPlus --> ModeSelect : Press RADIO_TV
    Browser --> ModeSelect : Press RADIO_TV
    Netflix --> ModeSelect : Press RADIO_TV
    
    ModeSelect --> YouTube : Press NUM_1
    ModeSelect --> DisneyPlus : Press NUM_2
    ModeSelect --> Browser : Press NUM_3
    ModeSelect --> Netflix : Press NUM_4
    ModeSelect --> YouTube : Invalid / Other Key
```

| Profile Identifier | Target Scope | Active Keys |
| :--- | :--- | :--- |
| `MODE_PS4` | System Wide | D-Pad (`UP`, `DOWN`, `LEFT`, `RIGHT`), `OK`, `EXIT`, `LANG`, `MENU`, `ON_OFF`, `FAV`, `OPT`, Numpad (`0`-`9`) |
| `MODE_YOUTUBE` | YouTube App | `PLAY` (Space), `REWIND` ('J'), `FAST_FORWARD` ('L'), `MUTE` ('M'), `PREV` (F4), `NEXT` (F5), `INFO` ('S') |
| `MODE_DISNEY` | Disney+ App | `MUTE` ('M'), `REWIND` ('O'), `FAST_FORWARD` ('P') |
| `MODE_BROWSER` | PS4 Browser | `INFO` (F1 Search), `SUBT` (F2 Fullscreen) |
| `MODE_NETFLIX` | Netflix App | `PLAY` (Space), `MUTE` ('M'), `REWIND` (Left Arrow), `FAST_FORWARD` (Right Arrow), `INFO` ('S') |

---

## Universal System Mappings (`MODE_PS4`)

Universal mappings are evaluated across all modes.

| Key | Hex Code | HID Value | PlayStation 4 Function |
| :--- | :--- | :--- | :--- |
| `UP` | `0x80BF53AC` | `KEY_UP_ARROW` | Directional Pad Up |
| `DOWN` | `0x80BF4BB4` | `KEY_DOWN_ARROW` | Directional Pad Down |
| `LEFT` | `0x80BF9966` | `KEY_LEFT_ARROW` | Directional Pad Left |
| `RIGHT` | `0x80BF837C` | `KEY_RIGHT_ARROW` | Directional Pad Right |
| `OK` | `0x80BF738C` | `KEY_KP_ENTER` | Cross (Select / Confirm) |
| `EXIT` | `0x80BFA35C` | `0x08` (Backspace) | Circle (Back / Cancel) |
| `LANG` | `0x80BF609F` | `KEY_ESC` | Circle (Alternative Back) |
| `MENU` | `0x80BFA956` | `KEY_PAUSE` | PlayStation Button (Quick Tap) |
| `ON_OFF` | `0x80BF3BC4` | `KEY_PAUSE` (1000ms) | PlayStation Button (Hold to open Power Menu) |
| `FAV` | `0x80BF916E` | `KEY_PRINT_SCREEN` | Share Button |
| `OPT` | `0x80BF6996` | `KEY_F3` | Options Button |
| `NUM_0` - `NUM_9` | `0x80BFE11E` - `0x80BF23DC` | `'0'` - `'9'` | Alphanumeric input |

## Profile Mappings

These apply only while their profile is active.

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

Letter keys are defined as capitals, so the board sends them with Shift held.

---

## Adding Custom Mappings

To adapt RemoteStation for a different remote control:

1. Open a serial monitor at 9600 baud (`make monitor`), or use the [browser monitor](https://atacanymc.github.io/RemoteStation/#monitor).
2. Press the target remote button and read the printed 32-bit hex code.
3. Define the code in `include/RemoteHex.h`.
4. Register the binding in `src/IRtoHIDmapper.cpp` within the `buttons` array:
   ```cpp
   {MY_BUTTON_HEX, KEY_TARGET, 50, MODE_PS4, true}
   ```
   The fields are the infrared code, the key, the hold time in milliseconds (2000 at most), the profile, and a flag that is always `true`. `MODE_PS4` makes the key work in every profile.
5. If you added a row, raise the table size from `38` in both `src/IRtoHIDmapper.cpp` and `include/IRtoHIDmapper.h`.
6. Run `pio run --target upload` and test the button.

To contribute the mapping, also update the tables in this file and `README.md`, and `KEYMAP_DATA` in `web/app.js`.
