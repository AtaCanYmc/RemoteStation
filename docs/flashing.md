# Flashing

[Documentation index](README.md) | [Project README](../README.md)

Flash the Leonardo from a computer, then move it to the PS4. The website can download the firmware and show serial output, but it can't write to the board.

---

## Build from source

Install [PlatformIO Core](https://docs.platformio.org/en/latest/core/installation/index.html), then run:

```bash
git clone https://github.com/AtaCanYmc/RemoteStation.git
cd RemoteStation
pio run --target upload
```

PlatformIO finds the port and resets the board into its bootloader. If it picks the wrong port, name it:

```bash
pio run --target upload --upload-port /dev/ttyACM0
```

## Flash a prebuilt file

1. Install [avrdude](https://github.com/avrdudes/avrdude).
2. Download `firmware.hex` from the [latest release](https://github.com/AtaCanYmc/RemoteStation/releases/latest).
3. Find the board's port:

   | System | Command | Typical port |
   | :--- | :--- | :--- |
   | Linux | `ls /dev/ttyACM*` | `/dev/ttyACM0` |
   | macOS | `ls /dev/cu.usbmodem*` | `/dev/cu.usbmodem1101` |
   | Windows | Device Manager, under Ports | `COM5` |

4. Press the reset button on the board. The bootloader runs for about 8 seconds, and the port name can change while it does.
5. Within that time, run this with your port:

   ```bash
   avrdude -p atmega32u4 -c avr109 -P /dev/ttyACM0 -U flash:w:firmware.hex:i
   ```

The website's download is the same Leonardo build, saved as `RemoteStation_Leonardo.hex`.

## Check the result

Open a serial monitor at 9600 baud and press a button on the remote:

```bash
pio device monitor -b 9600
```

You can also use the [browser monitor](https://atacanymc.github.io/RemoteStation/#monitor) in Chrome, Edge or Opera. Close other serial monitors first, because only one program can use the port at a time.

If nothing appears, see [Troubleshooting](troubleshooting.md).
