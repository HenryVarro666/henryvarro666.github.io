---
title: "用群晖 NAS 搭建远程媒体库，在外看剧听歌"
date: 2026-12-25
description: "从电脑能连 SSH、手机却打不开共享文件夹说起。用 Tailscale 和 Jellyfin 把家里的影音库带到 iPhone，再接入 Infuse 和 Finamp。附只读挂载示例和排错步骤。"
topics: [web]
toc: true
minimalFooter: true
homeNote: true
---

第一次在外面试着看家里的电视剧，电脑已经能用 SSH 登录群晖，iPhone 上的 Infuse 却只报了一句连接失败。那次我漏掉了两个变量。换了设备，也换了服务。电脑能打开终端，只能说明电脑到 SSH 这条路通了。手机能不能到达 NAS、SMB 有没有开启、账号能不能读那个共享目录，都还要单独验证。

后来我给自己定了一个更有用的测试。**关掉手机的 Wi-Fi，用蜂窝网络打开一集剧，拖到中间，退出后再继续播放。** 只想看剧的话，做到这一步就可以停了。音乐离线和照片备份可以慢慢加。

![电影、剧集和音乐由群晖上的 Jellyfin 读取，手机经 Tailscale 用 Infuse 看剧、用 Finamp 听歌。照片可单独用 Synology Photos。](library.zh.svg "原文件留在群晖。视频和音乐共用一个媒体库服务，照片另走一条路。")

## 先用一集剧和一首歌试跑 {#files}

我原来的电影和剧集混放在几个目录里。为了不搬动原件，我给已有目录做了只读挂载，再用一个小脚本按类型建立链接。这样多了一件维护工作。老目录里加一集，通常重新扫描就够了。新加一整块片源目录，还得让容器看得到它，更新分类链接，再扫描。这个脚本是我自己加的。

从头搭就简单多了。在支持 Container Manager 的群晖上，先用 DSM 的 File Station 在一个共享文件夹里建好下面的目录。文件名是示例，试跑时用手边自己可以使用的文件。

```text
media-box/
├── compose.yaml
├── .env
├── config/
├── cache/
└── media/
    ├── movies/Harbor (2025)/Harbor (2025).mkv
    ├── shows/Signal/Season 01/Signal S01E01.mkv
    └── music/Artist/Album/01 - Track.flac
```

[剧集命名里的 S01E01](https://jellyfin.org/docs/general/server/media/shows/) 告诉 Jellyfin 这是第一季第一集。音乐要多看一眼文件内部的[艺术家、专辑和曲序标签](https://jellyfin.org/docs/general/server/media/music/)。专辑被拆散时，我会先检查同一张唱片的「专辑艺术家」是否一致。

## 在群晖上启动 Jellyfin {#container}

[下载 Compose 示例](/notes/synology-media-library/compose.yaml)，保存到 `media-box`。这是根据搭建过程重新写的最小示例，只包含 Jellyfin，默认把端口绑定在 NAS 本机。已有正常运行的 Jellyfin 可以直接跳到[手机连接](#phone)。

1. 在 DSM 新建一个普通服务账号，下面用 `mediareader` 代称。给它读取媒体文件和进入各级目录的权限，允许读写 `config` 和 `cache`。上传新片用另一个有写权限的账号。
2. 在 NAS 终端分别运行 `id -u mediareader` 和 `id -g mediareader`。在配置文件旁新建纯文本文件 `.env`，用得到的两个数字依次替换下面的占位文字。不要填 DSM 密码。
3. 打开 [Container Manager → 项目 → 新增](https://kb.synology.com/en-global/DSM/help/ContainerManager/docker_project)，选中项目目录并使用已有配置。若界面要求上传 `docker-compose.yml`，把示例另存为这个文件名后上传。确认项目能读到[环境变量](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)后再启动。缺少任一数字时，示例会停止并提示补填。

```dotenv
JELLYFIN_UID=填入第一条命令的数字
JELLYFIN_GID=填入第二条命令的数字
```

最值得看懂的一行是 `./media/shows:/media/shows:ro`。左边是群晖上的目录，中间是 Jellyfin 看到的目录，`ro` 表示只读。已有片库可以把左边换成实际的绝对路径，保留右边。海报和播放进度等数据由 [Jellyfin 容器](https://jellyfin.org/docs/general/installation/container/)单独写进配置目录。

等容器完成启动，在 NAS 终端执行 `curl -i http://127.0.0.1:8096/health`。确认[健康检查](https://jellyfin.org/docs/general/networking/monitoring/)返回 `200 OK` 再继续。[这里的回环地址](https://docs.docker.com/engine/network/port-publishing/)只用于主机本地检查，填进手机就会指向手机自己。

## 让手机从外面连回来 {#network}

我用 Tailscale 把手机和群晖接入同一个私人网络。在群晖套件中心安装 [Tailscale](https://tailscale.com/docs/integrations/synology)，打开套件完成登录。iPhone 也装好并连接，确认设备列表中能看到 NAS。用访问规则限定哪些设备能连接媒体服务，首次初始化时只放行自己的管理设备。路由器上无需转发 DSM、SMB 或 Jellyfin 端口。

上面的示例还差一步。Jellyfin 只监听本机端口，手机需要一个能从私人网络访问的入口。下面给出一种用 [Tailscale Serve](https://tailscale.com/docs/reference/tailscale-cli/serve) 做 TCP 转发的搭法。先在 NAS 上运行第一行检查现有规则。确认端口空闲、客户端支持此命令后再运行第二行。已有可用入口就跳过这一步。

```sh
sudo tailscale serve status
sudo tailscale serve --bg --tcp=8096 tcp://127.0.0.1:8096
```

在已连接 Tailscale 的管理设备上打开 `http://NAS_ADDRESS:8096`，把 `NAS_ADDRESS` 换成设备列表里 NAS 的 Tailscale 地址。这个例子的 HTTP 流量经过私人隧道，不要把入口发布到公网。先在浏览器完成 Jellyfin 初始化，设好独立的管理员密码，再按下表建库。

| 媒体库类型 | 在 Jellyfin 中选择 | 首次检查 |
| --- | --- | --- |
| 电影 | `/media/movies` | 片名和年份 |
| 电视节目 | `/media/shows` | 季和集数 |
| 音乐 | `/media/music` | 专辑和曲序 |

扫描完成后，另外创建一个[日常播放用户](https://jellyfin.org/docs/general/server/users/adding-managing-users/)，只开放需要的库，关闭删除权限。换这个用户在手机浏览器里播放一次，再配客户端。这样可以先排除管理员看得见、普通用户看不见的问题。

## 在 iPhone 上看剧、听歌和看照片 {#phone}

**看剧用 Infuse。** 在[设置 → 添加文件 → 添加媒体服务器](https://support.firecore.com/hc/en-us/articles/360006462093-Streaming-from-Plex-Emby-and-Jellyfin)里选 Jellyfin，手动填写刚刚验证过的地址和播放账号。若有单独的端口栏，就把端口填在那里。SMB 适合直接翻文件夹。连到 Jellyfin 后，我可以按季找剧，也能换设备接着看。客户端若显示 [Jellyfin Quick Connect](https://jellyfin.org/docs/general/server/quick-connect/)，那是给已登录设备确认的配对码，和群晖的 QuickConnect 分属两套系统。

**听歌用 [Finamp](https://github.com/finamp-app/finamp)。** 填同一个 Jellyfin 地址，选择音乐库。先在线播一首，再下载一张专辑到手机。等下载完成，开启飞行模式并关闭 Wi-Fi，从离线列表播放另一首，才能确认出门没信号也能听。

**照片可以单独用 [Synology Photos](https://kb.synology.com/en-in/DSM/help/SynologyPhotos/iPhone)。** 这是可选路线。在 DSM 安装套件，给相应用户开放个人空间或指定的共享相册。手机端通过已配置的群晖入口登录，先验证能看到哪些相册。要开自动备份，先试传一张照片，在群晖上确认日期、原图和目标目录。

## 新歌怎样进入手机里的歌单 {#music}

日常加歌，我用 File Station 上传一张专辑到 `media/music`，在 Jellyfin 管理面板扫描音乐库，再打开 Finamp 刷新。这个流程跑通后，我才给自己加了一个手机网页，用来整理听到的新歌。这个网页独立运行，基础搭建不依赖它。

我把一首歌分成三个状态。**已收藏**只代表记下了曲名和版本。**已入库**表示 NAS 上已有完整文件，Jellyfin 能读到。**已离线**才表示这部手机里也有一份。如果只显示一个勾，很难判断歌到底存在哪里。

1. 从搜索或歌单记下歌名和歌手，结合专辑、时长区分原版、现场和翻唱。优先标出能确认的原唱，拿不准就保留版本信息。可以用 [Apple Music 官方试听](https://artists.apple.com/support/1117-apple-music-marketing-tools)核对版本。试听不会把歌曲存入 NAS。
2. 对有权保存的音频，手动确认版本和音质。先放到媒体库外的临时目录，检查文件完整、标签正确，再移入音乐目录并触发扫描。
3. 用扫描得到的曲目更新 Jellyfin 歌单。我的网页只把匹配成功的条目同步过去。从歌单移除一项只改变列表，保留原文件和其他歌单里的引用。

如果按整张专辑整理，还可以让 Prowlarr 管理索引，qBittorrent 把获准下载的内容写进临时目录，[Lidarr](https://wiki.servarr.com/en/lidarr/quick-start-guide) 完成识别和导入。下载器和 Lidarr 要能看到同一份完成文件。导入完成后再通知 Jellyfin 扫描，避免播放列表里出现半个文件。

## 连接失败时，从哪一步查起 {#checks}

| 现象 | 下一步只查一件事 |
| --- | --- |
| 电脑能连 SSH，手机打不开网页 | 关闭 Wi-Fi，在手机确认 Tailscale 在线并能访问指定端口。 |
| NAS 本机健康检查成功，手机仍超时 | 检查 Serve 转发目标和该设备的访问规则。 |
| 网页可以播放，Infuse 连不上 | 确认添加的是 Jellyfin，核对协议和端口是否重复填写。 |
| 文件在群晖，媒体库却是空的 | 核对容器内路径和读取权限，再扫描对应的库。 |
| 能播但频繁缓冲 | 在Jellyfin 控制台查看[直放或转码状态](https://jellyfin.org/docs/general/clients/codec-support/)，分别检查家庭上行带宽和服务器负载。 |
| 歌单有曲名，飞行模式下播不了 | 先确认 Jellyfin 能播放，再看这台手机的离线下载是否完成。 |

最后我会保留两份独立的备份。一份是媒体原件，另一份是能恢复用户、播放记录和歌单的 [Jellyfin 配置与数据库](https://jellyfin.org/docs/general/administration/backup-and-restore/)。直接复制配置目录前先停止容器。示例用 `latest` 方便试跑，长期运行建议固定验证过的版本。换机恢复后，重新做一遍蜂窝网络续播和飞行模式听歌这两个测试。
