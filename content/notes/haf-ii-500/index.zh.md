---
title: "HAF II 500 风扇接线与 BIOS 调速"
date: 2026-12-30
description: "对照原装 Hub 实拍图找前扇测速口，按微星 B850M 迫击炮的两种接法设置 BIOS 风扇曲线。"
topics: [hardware]
homeNote: true
draft: false
---

**微星 MAG B850M MORTAR WIFI（迫击炮）每个 SYS_FAN 可供 1 A / 12 W。** 原装三把风扇可以各接一个口。想少走一根主板线，直接看 [方案 B 的双前扇接法](#hub)。

换线前关机、关闭电源开关并拔掉电源线。两种方案都把处理器散热器留在 **CPU_FAN1**。表格按 BIOS 从上到下排列，选中一路后照着一列填百分比。

## A · 三把风扇独立直连 {#curve}

把机箱风扇从集线器（Hub）上拔下。如果两把前扇已串接，先解开原厂串接线。前上进风接 **SYS_FAN1**，前下进风接 **SYS_FAN2**，后排出风接 **SYS_FAN3**。这样能分别调速、查看三把风扇的转速。

{{< haf-500-curve "direct" >}}

前下扇通过导流罩给显卡送风，在处理器温度较低时也让它稍快一点。

## B · 双前扇走 Hub，后扇直连 {#hub}

**前扇的线插黄框内的连续 4 针 PWM 口。** 打开背线侧板，找到顶部的长条 Hub。从右侧大排线往左看，依次是 2 针灯光开关、缺一针的 3 针 ARGB 灯光口，接下来就是目标风扇口。

{{< haf-500-hub >}}

1. **前扇**若已用原厂线串接，保留串接，把这组线的 4 针母头插到黄框口。若两把前扇各有一根独立线，把想监测的那把插到黄框口，另一把接任一空闲 PWM 口。
2. **供电**用电源的 SATA 供电线接 Hub。两把前扇合计最大 12 W。Hub 标注的 54 W 是总容量，另配分线器时需核对单口和线材额定值。
3. **前扇调速**把 Hub 的 PWM 线接主板 **SYS_FAN1**。两把前扇同步调速，只需填一列。
4. **后扇**从 Hub 拔下，直接接主板 **SYS_FAN3**，单独调速和测速。以下曲线只用这两路。

{{< haf-500-curve "hub" >}}

### BIOS 能看到哪把风扇的转速？ {#rpm}

**SYS_FAN1 最多显示一把前扇的转速（RPM），SYS_FAN3 显示后扇转速。** 前扇读数来自其中一把。另一把即使停转，读数也可能正常，开机时要目视确认两把都在转。

[同款机箱的装机实测](https://quasarzone.com/bbs/qf_case/views/374067?device=pc&page=1)中，用户把前扇接到靠近灯光开关的第一个 PWM 口后，读到满速约 1000 RPM。黄框位置依据这次实测和实物图标注。酷冷的公开规格未指定测速口。

**若 SYS_FAN1 显示 N/A 或 0 RPM**，在 BIOS 里临时把该路从 40% 调到 70%，观察两把前扇是否一起加速，然后恢复曲线。

- **能调速、没读数**，关机断电后，先用一把前扇的 4 针母头直接插黄框口，排除串接线的影响。主板第 3 针负责测速，第 4 针负责调速。
- **两把都不响应**，检查 Hub 的 SATA 供电、通往 SYS_FAN1 的控制线和 BIOS 的 PWM 模式。想分别监测两把前扇时，按 [方案 A](#curve) 接线。

## 两种方案的 BIOS 设置 {#bios}

开机按 **Del → F5** 进入硬件监控（Hardware Monitor）。逐个选择接了线的系统风扇，打开 **Smart Fan**，选择脉宽调制（PWM），温度源选 **CPU Core**。

- **Fan Type Auto Detect** 关闭，手动指定 PWM。**Group** 选 None。若有 Fan Stop，先关闭。
- **Step Up Time** 选 0.3 秒，**Step Down Time** 选 0.7 秒或 1 秒。没有对应值就选最接近的一档。
- 如果可以加第五个点，可设 **90°C → 100%**。退出监控界面，按 **F10** 保存并重启。

## 单口供电怎么算 {#power}

主板右上是 SYS_FAN1，右下是 SYS_FAN2 和 SYS_FAN3。后扇若更靠近底边偏左的 **SYS_FAN4**，可以改用它，给第 4 路填后排那一列。

- **前扇**为 220 mm 的 Mighty40 F220，每把最大 0.5 A / 6 W，占单口额度的 50%。
- **后扇**为 180 mm 的 Mighty40 V180，最大 0.3 A / 3.6 W，占单口额度的 30%。

即使平时只设 50%，也要按满载核算。两把前扇若用无源一分二线直连主板同一口，最大电流刚好 1 A，没有余量。三把共用一个主板口会达到 **1.3 A / 15.6 W**，超过单口上限。

## 开机后怎么微调 {#check}

这两套曲线适用于三把原装扇搭配前进后出的塔式风冷，可按实际噪音和温度调整。

1. **冷启动**后确认三把都能起转，再看直连风扇的 RPM。如果某把低速停转，把该路最低档提高 5 个百分点后再试。
2. **游戏运行 30 分钟**，观察显卡温度和噪音。安静游戏时可参考前扇每把约 600 RPM、后扇约 700 RPM。不同主板的读数会有差异。
3. **显卡热、处理器不热**时，先把前下扇（方案 B 为双前扇）的 55°C 和 70°C 两点各提高 5 个百分点，用同一场景复测。若温度和噪音没有改善就恢复。

## 规格与实测 {#sources}

- [TweakTown 原厂串接实拍](https://www.tweaktown.com/reviews/11575/cooler-master-haf-ii-500-mid-tower-chassis/index.html) · [单路测速原理](https://www.noctua.at/en/support/faqs/my-y-cable-is-missing-a-pin-at-one-of-the-two-connectors-is-it-faulty)
- [微星主板手册第 48 页](https://download.msi.com/archive/mnu_exe/mb/MAGB850MMORTARWIFI_English.pdf#page=48) · [BIOS 手册第 18–19 页](https://download-2.msi.com/archive/mnu_exe/mb/AMDAM5800BIOS_English.pdf#page=18)
- [酷冷至尊风扇规格](https://www.coolermaster.com/en-global/products/HAFII-500.html) · [PC Gamer 原装 Hub 接线](https://www.pcgamer.com/hardware/pc-cases/cooler-master-haf-ii-500-review/)
- [ComputerBase 游戏测试](https://www.computerbase.de/artikel/gehaeuse/cooler-master-haf-ii-500-test.100004/seite-2) · [Cybenetics 转速与噪音曲线](https://www.cybenetics.com/evaluations/cases/170/)
