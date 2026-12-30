---
title: "HAF II 500 fan wiring and BIOS settings"
date: 2026-12-30
description: "Locate the intake RPM port in annotated photos of the stock hub and set BIOS curves for two wiring options on the MSI MAG B850M MORTAR WIFI."
topics: [hardware]
homeNote: true
draft: false
---

**Each SYS_FAN header on the MSI MAG B850M MORTAR WIFI supplies up to 1 A / 12 W.** All three fans can use separate headers. For one fewer motherboard lead, jump to [option B with both intakes on the hub](#hub).

Shut down, switch off the power supply and unplug it before rewiring. Leave the processor cooler on **CPU_FAN1** in both setups. Pick a header in the BIOS and read its column from top to bottom. Enter the percentages in that order.

## A · Three independent fans {#curve}

Unplug the case fans from the hub. Disconnect the factory daisy chain between the two intakes if present. Connect the upper intake to **SYS_FAN1**, the lower intake to **SYS_FAN2** and the rear exhaust to **SYS_FAN3**. Each fan has its own speed reading and curve.

{{< haf-500-curve "direct" >}}

The lower intake feeds the graphics card through an air guide, so it runs a little faster even when the processor is cool.

## B · Two intakes on the hub, rear on the board {#hub}

**Plug the intake lead into the four consecutive PWM pins in yellow.** Open the cable side of the case and find the long hub at the top. Starting at the wide cable on the right, move left past the 2-pin light switch and the 3-pin ARGB header with a gap. The next header is the fan port to use.

{{< haf-500-hub >}}

1. **Intakes.** If the factory daisy chain is in place, keep it and plug its 4-pin female end into the highlighted port. For two separate leads, put the fan you want to monitor on that port and the other on any free PWM port.
2. **Power.** Connect a SATA power lead from the power supply to the hub. Both intakes together draw up to 12 W. The 54 W rating covers the entire hub. Check the port and cable ratings before adding a separate splitter.
3. **Intake control.** Connect the hub’s PWM lead to **SYS_FAN1** on the board. Both intakes share one curve.
4. **Rear fan.** Move the exhaust lead from the hub to **SYS_FAN3** for independent control and speed readings. Only these two headers need curves.

{{< haf-500-curve "hub" >}}

### Which fan speeds appear in the BIOS? {#rpm}

**SYS_FAN1 can show one intake speed in revolutions per minute (RPM). SYS_FAN3 shows the exhaust speed.** The intake reading comes from a single fan. It can look normal even if the other fan stops, so check that both spin at startup.

[One HAF II 500 owner](https://quasarzone.com/bbs/qf_case/views/374067?device=pc&page=1) reported about 1,000 RPM at full speed after using the first PWM port near the light switch. The yellow marker follows this account and the photos. Cooler Master’s published specifications do not identify the tachometer port.

**If SYS_FAN1 shows N/A or 0 RPM**, temporarily change its duty from 40% to 70% in the BIOS. Watch for both intakes to speed up and then restore the curve.

- **Fans respond but RPM is missing.** Power down and unplug the PC. Test one intake directly on the highlighted hub port to rule out the daisy chain. Pin 3 on the motherboard senses speed and pin 4 controls it.
- **Neither fan responds.** Check SATA power, the lead to SYS_FAN1 and PWM mode in the BIOS. For two separate intake readings, use [option A](#curve).

## BIOS settings for both options {#bios}

Press **Del** at startup, then **F5** to open Hardware Monitor. Select each connected system header in turn. Enable **Smart Fan**, select pulse-width modulation (PWM) and choose **CPU Core** as the temperature source.

- Turn **Fan Type Auto Detect** off to select PWM manually. Set **Group** to None. Leave Fan Stop off if available.
- Set **Step Up Time** to 0.3 s and **Step Down Time** to 0.7 or 1 s. Pick the nearest available values.
- If a fifth point is available, consider **100% at 90°C**. Exit Hardware Monitor and press **F10** to save and restart.

## Power per header {#power}

SYS_FAN1 is on the upper right. SYS_FAN2 and SYS_FAN3 sit near the lower right corner. If the rear lead reaches **SYS_FAN4** more easily, use that header on the bottom edge, left of center. Apply the rear column to fan 4 in the BIOS.

- **Front.** Each 220 mm Mighty40 F220 draws up to 0.5 A / 6 W, or 50% of a system header’s capacity.
- **Rear.** The 180 mm Mighty40 V180 draws up to 0.3 A / 3.6 W, or 30% of a system header’s capacity.

Size each connection for full load even if the usual setting is 50%. Both intakes on one passive Y-splitter would draw up to 1 A from a single motherboard header, leaving no margin. All three on a passive splitter would draw up to **1.3 A / 15.6 W**, exceeding the header rating.

## Check and fine-tune {#check}

Both sets of curves assume three stock fans and a tower cooler blowing toward the rear. Adjust for temperatures and noise in the actual build.

1. **Start from cold.** Check that all three fans spin and the BIOS reports RPM for each directly connected fan. If a fan stalls, raise its lowest point by 5 percentage points and retry.
2. **Play for 30 minutes.** Check graphics card temperature and noise. For quiet gaming, try around 600 RPM per intake and 700 RPM at the rear. Actual speeds vary by board.
3. **If the graphics card is hot while the processor is cool**, raise the lower intake (both intakes in option B) by 5 percentage points at 55°C and 70°C. Repeat the same scene and revert if neither temperatures nor noise improves.

## Specifications and tests {#sources}

- [TweakTown factory wiring](https://www.tweaktown.com/reviews/11575/cooler-master-haf-ii-500-mid-tower-chassis/index.html) · [Why a header reads one speed](https://www.noctua.at/en/support/faqs/my-y-cable-is-missing-a-pin-at-one-of-the-two-connectors-is-it-faulty)
- [MSI motherboard manual, p. 48](https://download.msi.com/archive/mnu_exe/mb/MAGB850MMORTARWIFI_English.pdf#page=48) · [BIOS manual, pp. 18–19](https://download-2.msi.com/archive/mnu_exe/mb/AMDAM5800BIOS_English.pdf#page=18)
- [Cooler Master fan ratings](https://www.coolermaster.com/en-global/products/HAFII-500.html) · [PC Gamer hub wiring](https://www.pcgamer.com/hardware/pc-cases/cooler-master-haf-ii-500-review/)
- [ComputerBase gaming test](https://www.computerbase.de/artikel/gehaeuse/cooler-master-haf-ii-500-test.100004/seite-2) · [Cybenetics fan speeds and noise](https://www.cybenetics.com/evaluations/cases/170/)
