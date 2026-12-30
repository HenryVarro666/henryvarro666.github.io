---
title: "HAF II 500 fan wiring and BIOS settings"
date: 2026-12-30
description: "Two sets of fan curves for the MSI MAG B850M MORTAR WIFI. Wire each fan separately or put both intakes on the stock hub and control the exhaust independently."
topics: [hardware]
homeNote: true
draft: false
---

**Each SYS_FAN header on the MSI MAG B850M MORTAR WIFI supplies up to 1 A / 12 W.** All three fans can use separate headers. For one fewer motherboard lead, jump to [option B with both intakes on the hub](#hub).

Shut down, switch off the power supply and unplug it before rewiring. Leave the processor cooler on **CPU_FAN1** in both setups. Pick a header in the BIOS and read its column from top to bottom. Enter the percentages in that order.

## A · Three independent fans {#curve}

Move all three 4-pin case fan leads from the hub to the motherboard. Connect the upper intake to **SYS_FAN1**, the lower intake to **SYS_FAN2** and the rear exhaust to **SYS_FAN3**. Each fan has its own speed reading and curve.

{{< haf-500-curve "direct" >}}

The lower intake feeds the graphics card through an air guide, so it runs a little faster even when the processor is cool.

## B · Two intakes on the hub, rear on the board {#hub}

1. **Front fans.** Plug each intake into a separate 4-pin PWM fan port on the stock hub. If all three fans are still wired as shipped, unplug only the rear fan.
2. **Power.** Connect a SATA power lead from the power supply to the hub. The hub supplies up to 12 W in total to these two intakes at full load.
3. **Control.** Connect the single PWM control lead from the hub to **SYS_FAN1**. Both intakes share one curve without a Y-splitter.
4. **Rear fan.** Connect the exhaust directly to **SYS_FAN3** for independent control. Leave SYS_FAN2 unused for this setup.

{{< haf-500-curve "hub" >}}

**To combine both front fans on a single hub port**, first verify that the port and splitter can each handle 1 A / 12 W. Cooler Master lists 54 W for the entire hub. With no individual port rating, use two ports. The hub still needs just one control lead to the motherboard.

The BIOS cannot show two independent intake speeds through one control lead. If it reads N/A, temporarily change SYS_FAN1 from 40% to 70%. Watch for both intakes to speed up, then restore the curve. If neither responds, check SATA power, the control lead and PWM mode.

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

1. **Start from cold.** Check that all three fans spin and the BIOS reports revolutions per minute (RPM) for each directly connected fan. If a fan stalls, raise its lowest point by 5 percentage points and retry.
2. **Play for 30 minutes.** Check graphics card temperature and noise. For quiet gaming, try around 600 RPM per intake and 700 RPM at the rear. Actual speeds vary by board.
3. **If the graphics card is hot while the processor is cool**, raise the lower intake (both intakes in option B) by 5 percentage points at 55°C and 70°C. Repeat the same scene and revert if neither temperatures nor noise improves.

## Specifications and tests {#sources}

- [MSI motherboard manual, p. 48](https://download.msi.com/archive/mnu_exe/mb/MAGB850MMORTARWIFI_English.pdf#page=48) · [BIOS manual, pp. 18–19](https://download-2.msi.com/archive/mnu_exe/mb/AMDAM5800BIOS_English.pdf#page=18)
- [Cooler Master fan ratings](https://www.coolermaster.com/en-global/products/HAFII-500.html) · [PC Gamer hub wiring](https://www.pcgamer.com/hardware/pc-cases/cooler-master-haf-ii-500-review/)
- [ComputerBase gaming test](https://www.computerbase.de/artikel/gehaeuse/cooler-master-haf-ii-500-test.100004/seite-2) · [Cybenetics fan speeds and noise](https://www.cybenetics.com/evaluations/cases/170/)
