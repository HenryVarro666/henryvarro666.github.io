---
title: "在北美，家用宽带怎么申请公网 IP？"
date: 2026-12-28
description: "先比对家里网关和外网看到的 IPv4，再决定要不要退出 CGNAT、加购静态地址，或用私网远程访问。附美加墨运营商实例和可复制的英文客服问法。"
topics: [web]
toc: true
minimalFooter: true
homeNote: true
draft: false
---

**可以。请运营商按你家的安装地址和住宅套餐查询。** 如果只是自己在外面访问家里的设备，通常可以先用私网。要让别人通过 IPv4 直接连进来，先问能不能分配独享的动态公网 IPv4。只问「能买静态 IP 吗」，客服可能直接给你报商务套餐的价格。

有的住宅用户不用多付钱。美国 [WOW!](https://help.wowway.com/articles/can-i-get-a-public-ip-address-with-wow) 新装默认分配私网地址，装好后可以找在线客服免费改成公网地址。它没承诺地址固定。[United Fiber](https://unitedfiber.com/what-is-a-static-ip-and-how-do-i-get-one/) 则明确允许住宅用户按月租用静态公网 IPv4。

## 谁要连谁？ {#use}

在外面用手机打开[家里的群晖媒体库](/zh/notes/synology-media-library/#network)，和在家用电脑登录公司系统，流量方向正好相反。前者关心手机怎么连回来，后者可能只关心公司看到的来源地址。

| 想做的事 | 优先考虑 |
| --- | --- |
| 只有自己的手机、电脑要访问家里的网络存储（NAS） | 先试 [Tailscale 私网](https://tailscale.com/docs/integrations/synology)。两端加入同一网络，限制访问权限，通常不用开放公网端口。 |
| 出差时让自己的设备从家里上网 | 在家中常开设备上设置 [Tailscale 出口节点](https://tailscale.com/docs/features/exit-nodes/use)。网站看到的是家里当时的出口，它仍可能变化或与别人共用。 |
| 朋友用普通客户端直连家里的游戏服 | 先确认套餐允许托管。若对方只能用 IPv4，就问能否接收入站连接、能否转发游戏所用端口。动态公网 IPv4 通常够用。 |
| 公司只接受白名单里的固定 IPv4 | 先问公司有没有指定的虚拟专用网络（VPN）出口。如果要求从家里固定出站，向运营商确认独享的静态**出口** IPv4。无需为此开放入站端口。 |

**公网**说的是地址能否在互联网上路由，**静态**说的是运营商是否承诺地址保持不变。外面发起的连接能不能通过运营商、路由器和设备防火墙，还要单独检查。

家用路由器通常会做网络地址转换（NAT），让家里的多台设备共用一个出口。运营商级网络地址转换（CGNAT）让多户共用一个公网 IPv4。查 IP 的网站能看到这个出口。外面有人主动连到这个地址时，运营商那一层通常没有规则把连接送到你家，单改家里的端口转发就不够了。

![上图是一户使用一个公网 IPv4，下图是多户经过运营商 CGNAT 共享一个公网 IPv4。](paths.svg "两种情况下都能查到公网出口。要判断地址分到了哪一层，看最外侧网关连接运营商一侧的地址。")

## 在家比对两个 IPv4 {#check}

1. 连上家中 Wi-Fi。打开路由器管理页或运营商应用，找 **Internet / WAN IPv4**，即广域网一侧的地址。若运营商网关后面还有自己的路由器，两台都看。不要抄手机的 Wi-Fi 地址、默认网关地址或路由器登录网址。
2. 在同一条宽带上，用不经过 VPN、代理或隐私中继的设备查询出口。可以在终端运行 `curl -4 https://api.ipify.org`，也可以在浏览器打开 [ipify 的 IPv4 查询页](https://api.ipify.org/)。[这个第三方服务](https://www.ipify.org/)会看到查询来源，结果留在自己手里即可。
3. 趁网络没切换，对比出口和最靠近运营商的那台网关。只比较 IPv4。只有 IPv6 或看不到 WAN 信息时，直接请客服核实接入方式。

| 网关上读到的值 | 能判断到哪一步 |
| --- | --- |
| `100.64.0.0` 到 `100.127.255.255` | 落在 [RFC 6598 共享地址段](https://www.rfc-editor.org/rfc/rfc6598.html)，很可能有 CGNAT。只有这段属于该范围，不能把所有 `100.*` 都算进去。 |
| `10.*`、`172.16.*` 到 `172.31.*`、`192.168.*` | 属于[私网地址](https://www.iana.org/assignments/iana-ipv4-special-registry/)。先看看家里是否有第二台路由器，或公寓是否有统一网关。 |
| 可公网路由的地址，与查询结果一致 | 很可能已经有公网 IPv4。一次比对无法证明地址固定，也不能证明某个端口可达。 |
| 看起来是公网地址，结果却不同 | 重新确认出口和查询时间。多条宽带、代理、上游转换或单独路由的地址段都值得查。 |

比如自己的路由器显示 `192.168.1.20`，运营商网关却显示与查询结果相同的公网地址。若两台都在做地址转换，这就是家里的[双重 NAT](https://www.tp-link.com/us/support/faq/1379/)。先问网关能否桥接、透传，或让自己的路由器只做无线接入点。买静态 IP 也不会自动消掉这一层。

再看另一个例子。`100.72.8.9` 出现在 [Tailscale 设备列表](https://tailscale.com/docs/concepts/tailscale-ip-addresses)里很正常，对家宽没有诊断意义。同一个数出现在运营商网关的 WAN 栏里，才值得追问 CGNAT。

## 给客服的英文怎么说？ {#ask}

在美国和加拿大，给自家宽带申请单个地址，直接联系账单上的住宅宽带客服。[美国互联网号码注册管理机构（ARIN）](https://www.arin.net/resources/guide/ipv4/request/)面向终端组织的常规 IPv4 申请以地址块为单位，最小的 `/24` 也有 256 个地址。给家里的设备手动设置固定内网地址，只会固定它在家中的地址。

选好用途和比对结果，就能生成一段可发给客服的英文。工具在浏览器里运行，不会自动检测或收集 IP。

{{< home-ip-check >}}

如果需要直连，客服却说只能升级，追问有没有 **CGNAT opt-out**（退出共享地址）或 **dynamic public IPv4**（动态公网 IPv4）选项。拿到报价时，记下每月差价、一次性费用、合约期、换设备后能否保留地址，以及需要自己配置还是由网关自动领取。先让对方书面报价，确认后再下单。

## 美国有哪些住宅选项？ {#us}

以下是 2026 年 12 月 28 日查到的官方说明。每行只代表对应产品，具体资格取决于安装地址和套餐。这里把「提供静态 IP」和「明确标注为公网 IPv4」分开记录。

| 运营商 | 住宅用户可以怎么问 |
| --- | --- |
| [WOW!](https://help.wowway.com/articles/can-i-get-a-public-ip-address-with-wow) | 安装后在线联系或拨 866-496-9669，申请免费改公网。再确认地址版本和入站限制。 |
| [DayStarr](https://daystarr.net/help_resources/log-into-your-router/) | 多数住宅默认 CGNAT。可按月加购通常会变化的公网地址，也有收费静态选项。分别询价。 |
| [United Fiber](https://unitedfiber.com/what-is-a-static-ip-and-how-do-i-get-one/) | 住宅可租静态公网 IPv4，按单个或地址段计月费。拨 800-585-6454 询价。 |
| [Starry](https://support.starry.com/hc/en-us/articles/34896612345495-Static-IP-Add-On) | 静态 IP 每月加 10 美元，开户时或在 My Account 加购。地址跟路由器的硬件地址（MAC）绑定，换路由器会变。下单前确认是否为 IPv4。 |
| [AT&T](https://www.att.com/legal/terms.consumerServiceAgreement.html) | 消费者协议第 6.2.1.3 条列有动态、静态、静态地址段和 CGNAT。并非每档都能订静态，Fiber 用户也要按地址查。 |
| [Xfinity](https://forums.xfinity.com/conversations/your-home-network/static-ip-information/6a5cff36b3ed1847a073f683) 和 [Spectrum](https://community.spectrum.net/discussion/175001/change-my-spectrum-ip-address) | 两家官方社区的工作人员都把静态 IP 列为商务选项。住宅客服说没有静态时，仍可问当前地址是否为动态公网。 |
| [Verizon Fios](https://www.verizon.com/support/residential/internet/home-network/wifi-settings) | 住宅帮助页说明支持动态 IPv4 和 IPv6 双栈。需要固定 IPv4 时另行确认。 |
| [T-Mobile 5G Home Internet](https://www.t-mobile.com/support/home-internet/connect) | 地址为动态，不能改静态。原配网关不支持设置端口转发或桥接。 |
| [Starlink 住宅套餐](https://starlink.com/support/article/bb372afe-7dd4-ae54-a2af-29cf63d24ddf) | 默认 IPv4 经 CGNAT，不能直接从外面连入。支持原生 IPv6，但原厂路由器不提供自定义防火墙规则。符合条件的[公网 IPv4 选项](https://starlink.com/support/article/1192f3ef-2a17-31d9-261a-a59d215629f4)也不保证静态。 |

如果客服按地址段报价，问清有几个地址能用。[AT&T 的配置示例](https://www.att.com/support/article/internet/KM1002300/)中，8 个地址有 5 个可用，由动态 WAN 地址负责转送。网关仍显示动态地址时，要看具体设备有没有用上分配的静态地址。

> **开服前先读住宅条款。** [Xfinity](https://www.xfinity.com/policies/residential-acceptable-use-policy) 限制运行面向公众的服务器、代理和网关。[Verizon Fios](https://www.verizon.com/support/fios-customer-agreement/) 的住宅协议对托管服务器有更广的限制。改用隧道也要遵守这些条款。

## 加拿大和墨西哥的例子 {#neighbors}

加拿大阿尔伯塔省 Provost 的 [Shadow Internet 光纤月费](https://shadowinternet.ca/)和[地址政策](https://shadowinternet.ca/ip-addresses)可以放在一起算。价格为加元，未含商品及服务税（GST）。

| 光纤方案 | 每月合计 | 拿到的 IPv4 |
| --- | --- | --- |
| Internet 200 | 90 加元 | CGNAT 共享出口 |
| Internet 200 加静态地址 | 95 加元 | 直接分配到路由器的静态公网 IPv4 |
| Internet 500 | 105 加元 | 独享公网 IPv4，地址可能长期不变，但无固定承诺 |

如果 200 Mbps 已经够用，每月加 5 加元比单为公网升档少花 10 加元，一年省 120 加元。两档的带宽不同。

在这家运营商的部分无线基站，同样加 5 加元买到的是一对一 NAT，WAN 仍是共享地址，运营商会把发往专属公网地址的两类流量（传输控制协议 TCP 和用户数据报协议 UDP）转给你。**两个地址不同，有时仍能入站。**

同在加拿大，[TekSavvy](https://help.teksavvy.com/knowledge-base/how-to-request-a-ptr-record-or-reverse-dns/) 只为住宅数字用户线（DSL）和光纤提供静态选项，住宅有线电视宽带不提供。[oxio](https://aide.oxio.ca/en/article/does-oxio-offer-static-public-ip-addresses-19wjtn1/) 的公网地址是动态的。[TELUS](https://www.telus.com/en/business/support/article/add-a-static-ip-address) 把静态地址限于商业客户。

墨西哥的 [Conekta 住宅条款（PDF）](https://conektamexico.com/assets/docs/2494980.pdf)提供了一个有期限的例子。仅限圣路易斯波托西州 Ciudad Fernández 和 Rioverde，活动期为 2026 年 4 月 1 日至 12 月 31 日。新客户办理 Titán 或 Universe 且至少签约 12 个月，自安装日起首年免固定公网 IP 附加费，另收 650 墨西哥比索安装费。期满自动停用，续用须另签约，每月 400 墨西哥比索。条款没写明地址版本，可以这样问。

> ¿Pueden asignarme una IPv4 pública sin CGNAT en mi plan residencial? ¿Permiten conexiones entrantes? ¿Cuánto cuesta al mes?

## 开通后怎么验证？ {#verify}

- **自己远程回家。** 手机关闭 Wi-Fi，走蜂窝网络登录私网，实际打开一份文件或播放一段视频。确认可用就可以停在这里。不必把路由器管理页、NAS 后台或 [SMB 文件共享端口 445](https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-secure-traffic) 暴露到公网。
- **在外通过家里上网。** 手机用蜂窝网络，选择家里的出口节点。用手机和家中设备同时查 IPv4，再断开出口节点复查。若结果不符合预期，先看当前应用的流量是否走了隧道。
- **需要外部直连。** 先在家里验证服务，再只为获准的服务放行必要的端口和协议，保留防火墙和身份验证。用另一条网络、对应的客户端测试。游戏用 UDP 时，TCP 端口检测无法代替实际加入游戏。动态公网地址可用[动态域名解析（DDNS）](https://developers.cloudflare.com/dns/manage-dns-records/how-to/managing-dynamic-ip-addresses/)更新域名指向，DDNS 本身不会建立入站通路。
- **需要固定出口。** 用真正访问公司系统的设备和连接方式，请管理员核对日志里的来源 IPv4。公司 VPN、分流规则或路由地址段都可能使它与普通网页查到的出口不同。换路由器后再核对一次。

如果办不到公网 IPv4，两端都支持 IPv6 时，可以确认目标设备有全球可路由的 IPv6，并检查[网关和主机的入站防火墙](https://www.rfc-editor.org/rfc/rfc6092.html)。只有 IPv4 的客户端无法直接连到纯 IPv6 服务。

若套餐允许，而你只想让几个人访问一个网页，也可以让家中应用通过 [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) 主动向外连接。先配好[访问策略和身份验证](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/)，再发布入口。访客有了网页入口，家里的 IPv4 分配方式保持不变。
