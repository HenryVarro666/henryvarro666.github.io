---
title: "How to get a public IP address on home internet in North America"
date: 2026-12-28
description: "Check for CGNAT and decide when a static IP is worth paying for. Compare AT&T Fiber and Spectrum in Arlington, Texas, and draft a message to your provider."
topics: [web]
toc: true
minimalFooter: true
homeNote: true
draft: false
---

**Yes, some providers offer public IP addresses to residential customers.** Start with the company on your internet bill. For access from your own devices, try a private network first. If others need to connect directly over IPv4, ask for a dynamic public IPv4 address of your own. Asking only about a static IP can steer the conversation straight to a business plan.

You might already be paying for what you need. In the US, [WOW!](https://help.wowway.com/articles/can-i-get-a-public-ip-address-with-wow) starts new customers on a private address and will switch them to a public one on request at no extra charge. It makes no promise that the address will stay the same. [United Fiber](https://unitedfiber.com/what-is-a-static-ip-and-how-do-i-get-one/) explicitly leases static public IPv4 addresses to residential customers for a monthly fee.

## Which end starts the connection? {#use}

Opening [a Synology media library at home](/notes/synology-media-library/#network) from a phone on the road and signing in to a company system from home send traffic in opposite directions. One calls for a way back into the house. The other may depend only on the source address the company sees.

| Goal | What to try first |
| --- | --- |
| Reach network-attached storage (NAS) from your own devices | Join both devices to a [private Tailscale network](https://tailscale.com/docs/integrations/synology) and limit access. You can usually leave inbound ports closed. |
| Browse through your home connection while traveling | Set up a [Tailscale exit node](https://tailscale.com/docs/features/exit-nodes/use) on an always-on device at home. Websites will see your current home exit address, which may change or be shared. |
| Let friends connect directly to a game server with their regular client | Check that your plan allows hosting. For IPv4-only players, ask about inbound connections and port forwarding for the game. A dynamic public IPv4 address can be enough. |
| Sign in from a fixed IPv4 address on a company allowlist | Check for an approved company virtual private network (VPN) first. If the source must be your home line, ask for a dedicated static **outbound** IPv4 address. This requires no inbound ports. |

**Public** describes whether an address is routable on the internet. **Static** describes whether the provider commits to keeping it the same. Reachability is a separate question. The provider, router and device firewall all have a say in which connections get through.

A home router typically uses network address translation (NAT) so multiple devices share one outgoing address. With carrier-grade NAT (CGNAT), multiple homes share a public IPv4 address. An IP lookup shows that shared address. When someone starts a new connection to it, the provider normally has no rule to send it to your home. A port forward on your own router controls only your end of the path.

![One home has its own public IPv4 address at the top. Two homes share one address through the provider’s CGNAT below.](paths.svg "A website sees a public address in both cases. Check the internet-facing gateway to find out where that address sits.")

## Compare two IPv4 addresses at home {#check}

1. Join your home Wi-Fi. In the router dashboard or provider app, find **Internet / WAN IPv4**, the address on the wide area network side. If your own router sits behind the provider’s gateway, check both. Skip the phone’s Wi-Fi address, the default gateway on your computer and the router login address.
2. On the same connection, use a device that routes directly through your home line, free of VPNs, proxies or privacy relays. Run `curl -4 https://api.ipify.org` in a terminal or open [the IPv4 lookup page](https://api.ipify.org/). [The third-party service](https://www.ipify.org/) sees the source of your request. Keep the result to yourself.
3. Compare the result with the gateway closest to the provider, on the same connection and at about the same time. Compare IPv4 with IPv4. If you see only IPv6 or cannot see the WAN details, ask support how the line is provisioned.

| What you see on the gateway | What you can conclude |
| --- | --- |
| `100.64.0.0` through `100.127.255.255` | This is the [RFC 6598 shared range](https://www.rfc-editor.org/rfc/rfc6598.html), a strong clue for CGNAT. Addresses elsewhere in `100.*` fall outside this range. |
| `10.*`, `172.16.*` through `172.31.*` or `192.168.*` | These are [private ranges](https://www.iana.org/assignments/iana-ipv4-special-registry/). Check for another router at home or a building-wide gateway before asking the provider. |
| A globally routable address that matches the lookup | You likely already have public IPv4. A single match cannot establish whether the address is static or a given port is reachable. |
| A public-looking address that differs from the lookup | Check the route and timing again. Multiple internet connections, proxies, upstream translation or a separately routed block can explain the difference. |

Suppose your own router shows `192.168.1.20` while the provider gateway shows the same public address as the lookup. If both devices translate addresses, you have [double NAT at home](https://www.tp-link.com/us/support/faq/1379/). Ask about bridge mode or IP passthrough on the gateway, or using your router as a Wi-Fi access point. Paying for a static IP leaves this extra layer in place.

Now consider `100.72.8.9`. In a [Tailscale device list](https://tailscale.com/docs/concepts/tailscale-ip-addresses), that address is ordinary and tells you nothing about the home line. In the WAN field of the provider’s gateway, the same number is a reason to ask about CGNAT.

## What to ask support {#ask}

For a single address in the US or Canada, ask residential support to check your service address and current plan. The [American Registry for Internet Numbers (ARIN)](https://www.arin.net/resources/guide/ipv4/request/) handles requests from end-user organizations in blocks starting at `/24`, or 256 addresses. Manually assigning a fixed local address to a device only fixes its address inside your home.

Pick a goal and a comparison result to draft a message. You can also select AT&T Fiber or Spectrum as in the [Texas example](#texas). The tool runs in your browser without looking up or collecting your IP.

{{< home-ip-check >}}

If you need direct inbound access and the first offer is an upgrade, ask specifically about a **CGNAT opt-out** or a **dynamic public IPv4 address**. Get the monthly difference, setup fee, contract term and router replacement policy in writing. Ask whether the gateway picks up the address automatically or needs configuration. Request a quote before authorizing changes.

## AT&T and Spectrum in Arlington, Texas {#texas}

Suppose both providers serve your apartment in Arlington, between Dallas and Fort Worth. You want to stream movies from your Synology while traveling and sign in from home to a company system that accepts only a fixed IPv4 address. **Try a private network for the movies. The company’s source address requirement is what could change your internet bill.**

Check availability with the apartment number. [AT&T Fiber’s Arlington page](https://www.att.com/local/fiber/texas/arlington) lists partial coverage. Check whether the [address lookup](https://www.att.com/internet/availability/) offers Fiber or the wireless Internet Air service. [Spectrum’s Arlington page](https://www.spectrum.com/locations/internet-wifi-service/arlington-tx-i436) also takes an address. Its Fiber-Powered description includes a fiber network with coaxial cable to the premises.

For a cross-check, select Fixed on the [FCC National Broadband Map](https://broadbandmap.fcc.gov/). [The map shows](https://help.bdc.fcc.gov/hc/en-us/articles/10467446103579-How-to-Use-the-FCC-s-National-Broadband-Map) the technology and maximum advertised speeds reported by each provider. Ask the provider separately whether your unit has its own public IPv4 address.

### Can you add a static block to AT&T Fiber? {#att-fiber}

Ask [AT&T residential support](https://www.att.com/support/internet/) at 800-288-2020 whether your line already has its own public IPv4 address. For a company allowlist, ask whether your current residential plan qualifies for the smallest static IPv4 block. [Section 6.2.1.3 of the consumer agreement](https://www.att.com/legal/terms.consumerServiceAgreement.html) makes eligibility dependent on the service and tier.

- **Reading the quote.** In [AT&T’s example](https://www.att.com/support/article/internet/KM1002300/), a `/29` block has eight addresses, five usable. A dynamic WAN address can still act as the gateway for the static block. Ask how traffic from your work computer will leave through one of the fixed addresses.
- **Reading the settings.** On the [BGW210 and BGW320](https://www.att.com/support/article/internet/KM1322413/), `IP Passthrough → DHCPS-fixed` uses a hardware address to select one device, such as your own router. The choice of device is fixed. [The WAN address it receives can change](https://www.att.com/support/smallbusiness/article/internet/KM1188700/). The selected device loses the gateway’s firewall protection. Keep the NAS out of passthrough mode. You can request a static address without enabling passthrough.

For remote file access, [AT&T’s network practices](https://about.att.com/sites/broadband/network) list TCP port 445 as blocked in both directions. Keep file sharing on a private network even after getting a public address.

### What does Spectrum’s IP Reservation fix? {#spectrum}

[Spectrum’s residential policy](https://www.spectrum.com/policies/internet-use-policy) requires a dynamic WAN address assigned through the Dynamic Host Configuration Protocol (DHCP). Leave the WAN on automatic assignment. Ask [Spectrum](https://www.spectrum.com/contact-spectrum) whether your unit has an individual line or building-managed service and whether it can receive inbound connections. Call 855-860-9068 for new service or 833-949-0036 for an existing account or billing question.

[A Spectrum employee explained](https://community.spectrum.net/discussion/172101/how-do-i-request-a-public-ip-address) that residential public addresses are assigned and renewed automatically. In a [separate apartment case](https://community.spectrum.net/discussion/172901/opt-out-of-carrier-grade-nat-cg-nat), support said a CGNAT opt-out was unavailable. Neither answer establishes the setup in your unit.

If Advanced Settings is available in your market and your Spectrum router supports it, open the [My Spectrum App](https://www.spectrum.net/support/manage-account/my-spectrum-app-manage-my-services) and go to `Services → Your Spectrum Network → Advanced WiFi Settings`. [IP Reservation](https://www.spectrum.net/support/internet/advanced-wifi-advanced-settings) can keep the NAS at a local address such as `192.168.1.50`. Port Forwarding controls which connections go to that device. Neither setting fixes the source address seen by your company.

### Comparing the two quotes {#texas-quotes}

Select “Use a fixed IP for work” in the [message builder](#ask) and try each provider. Choose “Unknown” for the WAN address when asking about a new line so you don’t report observations from the other provider.

Ask AT&T for the cost of adding a block to your residential plan. Ask [Spectrum Business](https://www.spectrum.com/business/small-business/internet/static-ip) if it can serve your home with one static IPv4 address. Request installation, equipment and post-promotion charges from both.

Neither the [AT&T residential fee schedule](https://www.att.com/legal/terms.ATTInternetConsumerFeeSchedule.html) nor Spectrum’s business product page gives a universal static IP price for Arlington homes. Add up the first year’s monthly charges and one-time costs, then compare the regular monthly bills for year two. If your employer offers an approved VPN with a fixed exit address, you may be able to skip the static IP purchase entirely.

## Residential options in the United States {#us}

The examples below reflect provider guidance checked on December 28, 2026. Availability depends on the service address and plan. Some providers advertise a static IP without specifying the IP version. Others explicitly offer public IPv4.

| Provider | What to ask for |
| --- | --- |
| [WOW!](https://help.wowway.com/articles/can-i-get-a-public-ip-address-with-wow) | After installation, use chat or call 866-496-9669 for a free switch to a public address. Check the IP version and inbound restrictions. |
| [DayStarr](https://daystarr.net/help_resources/log-into-your-router/) | Most homes start behind CGNAT. Ask for separate prices for a typically dynamic public address and a static one. Both cost extra. |
| [United Fiber](https://unitedfiber.com/what-is-a-static-ip-and-how-do-i-get-one/) | Call 800-585-6454 for a residential static public IPv4 quote. The monthly charge applies per address or range. |
| [Starry](https://support.starry.com/hc/en-us/articles/34896612345495-Static-IP-Add-On) | The static IP add-on costs USD 10 a month at signup or through My Account. It follows your router’s hardware (MAC) address, so replacing the router changes the IP. Confirm IPv4 before ordering. |
| [AT&T](https://www.att.com/legal/terms.consumerServiceAgreement.html) | Section 6.2.1.3 covers dynamic and static addresses, static blocks and CGNAT. Only some tiers support static IPs. Ask about your specific Fiber address. |
| [Xfinity](https://forums.xfinity.com/conversations/your-home-network/static-ip-information/6a5cff36b3ed1847a073f683) and [Spectrum](https://community.spectrum.net/discussion/175001/change-my-spectrum-ip-address) | Staff on both official forums describe static IPs as a business option. Ask separately whether your residential line already has dynamic public addressing. |
| [Verizon Fios](https://www.verizon.com/support/residential/internet/home-network/wifi-settings) | The residential FAQ documents dynamic dual-stack IPv4 and IPv6. Check separately if you need fixed IPv4. |
| [T-Mobile 5G Home Internet](https://www.t-mobile.com/support/home-internet/connect) | Addresses are dynamic with no static option. The supplied gateway offers neither configurable port forwarding nor bridge mode. |
| [Starlink Residential](https://starlink.com/support/article/bb372afe-7dd4-ae54-a2af-29cf63d24ddf) | Default IPv4 uses CGNAT and blocks new inbound connections. Native IPv6 is available, but the supplied router lacks custom firewall rules. Even the [public IPv4 option](https://starlink.com/support/article/1192f3ef-2a17-31d9-261a-a59d215629f4) on eligible plans can change. |

> **Check the residential terms before hosting.** [Xfinity](https://www.xfinity.com/policies/residential-acceptable-use-policy) restricts public servers, proxies and gateways. [Verizon Fios](https://www.verizon.com/support/fios-customer-agreement/) has broader restrictions on hosting servers. The same terms apply when you use a tunnel.

## Examples in Canada and Mexico {#neighbors}

In Provost, Alberta, compare [Shadow Internet’s fiber rates](https://shadowinternet.ca/) with its [address policy](https://shadowinternet.ca/ip-addresses). Prices are in Canadian dollars before goods and services tax (GST).

| Fiber plan | Monthly total | IPv4 service |
| --- | --- | --- |
| Internet 200 | CAD 90 | Shared via CGNAT |
| Internet 200 with a static IP | CAD 95 | Static public IPv4 assigned directly to the router |
| Internet 500 | CAD 105 | Dedicated public IPv4 that may stay the same for a long time without a guarantee |

If 200 Mbps is enough, adding the CAD 5 option saves CAD 10 a month, or CAD 120 a year, over upgrading just for public IPv4. The faster plan buys more bandwidth.

On some of this provider’s wireless towers, the same CAD 5 buys one-to-one NAT. The router still shows a shared address, and the provider forwards both Transmission Control Protocol (TCP) and User Datagram Protocol (UDP) traffic for a dedicated public address. **Inbound connections can work even when the addresses differ.**

Elsewhere in Canada, [TekSavvy](https://help.teksavvy.com/knowledge-base/how-to-request-a-ptr-record-or-reverse-dns/) offers residential static IPs on digital subscriber line (DSL) and fiber only, excluding residential cable. [oxio](https://aide.oxio.ca/en/article/does-oxio-offer-static-public-ip-addresses-19wjtn1/) uses dynamic public addresses. [TELUS](https://www.telus.com/en/business/support/article/add-a-static-ip-address) reserves static addresses for business customers.

In Mexico, [Conekta’s residential terms (PDF)](https://conektamexico.com/assets/docs/2494980.pdf) illustrate a time-limited offer. It runs from April 1 through December 31, 2026, only in Ciudad Fernández and Rioverde, San Luis Potosí. New Titán or Universe customers who commit to at least 12 months pay a one-time MXN 650 installation fee and get the fixed public IP fee waived for 12 months from installation. The add-on then stops automatically. Continuing requires a new agreement and costs MXN 400 a month. The terms leave the IP version open. Here is a question for support.

> ¿Pueden asignarme una IPv4 pública sin CGNAT en mi plan residencial? ¿Permiten conexiones entrantes? ¿Cuánto cuesta al mes?

## Test the connection you actually need {#verify}

- **Private access.** Turn off Wi-Fi on your phone, join your private network over cellular and open a file or play a video. If that works, you can stop there. Keep your router settings, NAS administration page and [SMB file sharing on port 445](https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-secure-traffic) off the public internet.
- **Browsing through home.** On cellular, select your home exit node. Compare the phone’s IPv4 lookup with one made at home at the same time. Disconnect the exit node and check again. If the results surprise you, check which apps are routing through the tunnel.
- **Direct inbound access.** Verify the service locally. Allow only the required ports and protocols for a permitted service, keeping authentication and the firewall on. Test from another network with the actual client. A TCP port test tells you little about joining a game over UDP. [Dynamic DNS (DDNS)](https://developers.cloudflare.com/dns/manage-dns-records/how-to/managing-dynamic-ip-addresses/) can keep a hostname pointed at a changing address. It cannot create an inbound route.
- **Fixed outbound access.** Use the device and connection you normally use for work. Ask the administrator to verify the source IPv4 in the logs. A company VPN, split routing or a routed address block can give a different result from a web lookup. Check again after replacing the router.

If you cannot get public IPv4 and both ends support IPv6, check that the target device has a globally routable IPv6 address and review [inbound filtering](https://www.rfc-editor.org/rfc/rfc6092.html) on the home gateway and device. An IPv4-only client cannot connect directly to an IPv6-only service.

If your plan allows it and a few people need a web app, [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) lets a connector at home initiate an outbound connection. Set up [access rules and authentication](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/) before publishing the route. This gives visitors a web address while leaving your home IPv4 allocation unchanged.
