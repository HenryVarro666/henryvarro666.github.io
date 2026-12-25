---
title: "Streaming from a Synology NAS with Tailscale and Jellyfin"
date: 2026-12-25
description: "My laptop could reach the NAS over SSH, but Infuse on my phone couldn’t open a share. Here’s how I set up remote video, music and offline listening, with a starter Compose file and a troubleshooting guide."
topics: [web]
toc: true
minimalFooter: true
homeNote: true
---

The first time I tried to watch a show away from home, I could log in to my Synology NAS over SSH from a laptop. Infuse on my iPhone just said the connection failed. I’d changed two things at once. The device and the service were both different. The laptop test told me nothing about whether the phone could reach the NAS, whether SMB was running, or whether my account could read that folder.

I settled on a better test. **Turn off Wi-Fi on the phone, start an episode over cellular, seek halfway through, close the player and resume.** If all you want is video, you can stop there. Offline music and photo backup can wait.

![Jellyfin reads movies, shows and music on the NAS. The phone connects over Tailscale using Infuse for video and Finamp for music. Synology Photos is optional.](library.svg "The originals stay on the NAS. Video and music share a server. Photos have a separate path.")

## Start with one episode and one song {#files}

My movies and shows were mixed across several folders. I mounted the existing directories read-only and used a small script to create links grouped by media type. That saved moving the originals, at the cost of one maintenance step. Another episode in an existing series usually needs only a scan. For a new source directory, I first make it visible to the container and rebuild the links. That linking step is custom to my setup.

A fresh library is simpler. On a Synology that supports Container Manager, use File Station in DiskStation Manager (DSM) to create the following directories inside a shared folder. The names are examples. Try a few files you have permission to use.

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

The [S01E01 in an episode filename](https://jellyfin.org/docs/general/server/media/shows/) identifies season one, episode one. Music also depends on [artist, album and track tags](https://jellyfin.org/docs/general/server/media/music/) inside the file. If one record shows up as several albums, I check that the album artist matches across every track.

## Run Jellyfin on the NAS {#container}

[Save this starter Compose file](/notes/synology-media-library/compose.yaml) in `media-box`. I wrote this smaller example for the guide. It runs Jellyfin alone and binds its port to the NAS loopback address. If you already have a working Jellyfin endpoint, skip to the [phone setup](#phone).

1. Create a regular DSM service account. I’ll call it `mediareader`. Give it permission to traverse the directories and read the media, plus write access to `config` and `cache`. Use a separate account with write access for uploads.
2. In a terminal on the NAS, run `id -u mediareader` and `id -g mediareader`. Put the two numbers, in that order, in a file named `.env` next to the Compose file. Replace the words below. No DSM password goes in this file.
3. Open [Container Manager → Project → Create](https://kb.synology.com/en-global/DSM/help/ContainerManager/docker_project). Choose the project directory and use the existing file. If the interface prompts for an upload, save the file as `docker-compose.yml` and upload it. Check that the project reads the [environment variables](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/) and start it. The example stops with a prompt if either value is missing.

```dotenv
JELLYFIN_UID=replace_with_first_number
JELLYFIN_GID=replace_with_second_number
```

The line worth understanding is `./media/shows:/media/shows:ro`. The first path is on the NAS, the second is what Jellyfin sees, and `ro` makes the mount read-only. For an existing collection, replace the first path with its absolute path on the NAS and keep the second. The [Jellyfin container](https://jellyfin.org/docs/general/installation/container/) stores its own data, including artwork and playback history, under its writable configuration directory.

Once startup finishes, run `curl -i http://127.0.0.1:8096/health` on the NAS. Look for a `200 OK` response from the [health check](https://jellyfin.org/docs/general/networking/monitoring/). This [loopback address](https://docs.docker.com/engine/network/port-publishing/) is for a local check. On an iPhone it would point back to the phone itself.

## Reach the server away from home {#network}

I use Tailscale to put the phone and NAS on the same private network. Install [Tailscale on Synology](https://tailscale.com/docs/integrations/synology) from Package Center and open the package to sign in. Connect Tailscale on the iPhone and check that the NAS appears in the device list. Restrict access to the media service to trusted devices, starting with just your management device during setup. Leave DSM, SMB and Jellyfin out of the router’s port-forwarding rules.

The starter file needs one more step. Its port is local to the NAS, so the phone needs a way in over the private network. One option is TCP forwarding with [Tailscale Serve](https://tailscale.com/docs/reference/tailscale-cli/serve). Run the first line on the NAS to inspect existing rules. Only run the second if the port is free and your client supports the command. Skip this step if you already have a working private endpoint.

```sh
sudo tailscale serve status
sudo tailscale serve --bg --tcp=8096 tcp://127.0.0.1:8096
```

On your connected management device, open `http://NAS_ADDRESS:8096`, replacing `NAS_ADDRESS` with the NAS address shown in Tailscale. This example carries HTTP inside the private tunnel. Keep the endpoint off the public internet. Finish the Jellyfin setup wizard in a browser, set a unique administrator password and create the libraries below.

| Library type | Path inside Jellyfin | First check |
| --- | --- | --- |
| Movies | `/media/movies` | Title and year |
| Shows | `/media/shows` | Season and episode |
| Music | `/media/music` | Album and track order |

After the scan, create a [separate playback user](https://jellyfin.org/docs/general/server/users/adding-managing-users/). Limit it to the libraries it needs and disable deletion. Play something in the phone browser as that user before adding any apps. This catches permissions that work only for the administrator.

## Watch, listen and browse photos on iPhone {#phone}

**Infuse for video.** Under [Settings → Add Files → Add Media Server](https://support.firecore.com/hc/en-us/articles/360006462093-Streaming-from-Plex-Emby-and-Jellyfin), choose Jellyfin. Enter the address you just tested and sign in as the playback user. If there’s a separate port field, put the port there once. SMB works well for browsing folders. Through Jellyfin I can browse by season and resume on another device. If the client offers [Jellyfin Quick Connect](https://jellyfin.org/docs/general/server/quick-connect/), approve the pairing code from a signed-in device. Synology QuickConnect is a separate service.

**[Finamp](https://github.com/finamp-app/finamp) for music.** Enter the same Jellyfin address and select the music library. Stream a track, then download an album to the phone. When the download finishes, switch to airplane mode with Wi-Fi off and play a different track from the offline list.

**[Synology Photos](https://kb.synology.com/en-in/DSM/help/SynologyPhotos/iPhone) for photos, optionally.** Install the package in DSM and grant the user access to their personal space or selected shared albums. Sign in on the phone through your configured Synology endpoint. Check which albums appear. Before enabling bulk backup, upload one photo and verify its date, the original image and the destination folder on the NAS.

## How a new song reaches a playlist {#music}

The simplest routine is to upload an album to `media/music` with File Station, scan the music library from the Jellyfin dashboard and refresh Finamp. Once that worked, I built a small mobile web page to organize new discoveries. It runs separately. The basic setup above works without it.

I track three states for a song. **Saved** means I’ve noted the title and version. **In the library** means the NAS has the complete file and Jellyfin can read it. **Offline** means this phone has a copy too. A single checkmark leaves the location ambiguous.

1. Start with a title and artist from a search or playlist. Compare album and duration to distinguish studio recordings, live performances and covers. Highlight a confirmed original and keep the version labels when unsure. An [official Apple Music preview](https://artists.apple.com/support/1117-apple-music-marketing-tools) can help identify a recording. Listening to it leaves no song file on the NAS.
2. For audio I have permission to save, I select the recording and quality myself. I check the finished file and tags in a staging folder outside the library, then move it into the music directory and trigger a scan.
3. Update the Jellyfin playlist with the tracks found by the scan. My page syncs only matched entries. Removing one entry leaves the file and its appearances on other playlists intact.

For whole albums, an optional setup uses Prowlarr to manage indexers, qBittorrent to stage authorized downloads and [Lidarr](https://wiki.servarr.com/en/lidarr/quick-start-guide) to identify and import them. The downloader and Lidarr need access to the same completed files. Notify Jellyfin after import so it never indexes a partial download.

## Where to look when playback fails {#checks}

| Symptom | First check |
| --- | --- |
| SSH works on a laptop, but the phone can’t open the page | Turn off Wi-Fi and check Tailscale connectivity to the service port from the phone. |
| The local health check works, but the phone times out | Check the Serve target and the device’s access rules. |
| Browser playback works, but Infuse fails | Check the server type, protocol and whether the port appears twice. |
| Files exist, but the library is empty | Check the path and read permissions inside the container, then rescan that library. |
| Playback keeps buffering | Check [direct play or transcoding](https://jellyfin.org/docs/general/clients/codec-support/) in the dashboard, then home upload speed and server load. |
| A saved track won’t play in airplane mode | Check that Jellyfin can play it and that this phone finished downloading it. |

I keep two separate backups. One holds the originals. The other holds the [Jellyfin configuration and database](https://jellyfin.org/docs/general/administration/backup-and-restore/) needed to recover users, playback history and playlists. Stop the container before copying the configuration directory directly. The starter uses `latest` for a first run. Pin a tested version for ongoing use. After a restore, I run both travel tests again. Can I resume an episode over cellular and play an album in airplane mode?
