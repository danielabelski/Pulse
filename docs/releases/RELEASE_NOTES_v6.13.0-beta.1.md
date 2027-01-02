# Pulse v6.13.0-beta.1 Release Notes

This beta opens the `v6.13.0` candidate line after stable `v6.12.0`, which remains the rollback target.

Pulse v6.13.0 adds a Proxmox option to turn off guest agent reads, replication and Kubernetes node alerts, a single expandable Alerts table with guided notification setup and full Fahrenheit support. It fixes Proxmox, PBS, Mail Gateway, Docker, Kubernetes and Pro report readings, shrinks Pro Linux downloads, upgrades Map and keyboard access and hardens security and agent reliability.

## Highlights

- Proxmox adds Turn off guest agent readings in Collection scope, alerts on failing replication and fixes Ceph, ZFS, PBS and PMG readings.
- Alerts switches to one expandable table, adds guided notification setup and catches SMTP, webhook and watchdog mistakes before saving.
- Pulse Pro reports fix multi-day peaks, period alerts and time zones, and Pro Linux downloads shrink to a fifth for 1 GB containers.

## What's improved

- **Alerts switches to one expandable list with cleaner settings.** Open alerts sit in one ruled table with Acknowledge in view and row details on click, while Notifications and Schedule group controls cleanly.
- **Fahrenheit applies across charts, drawers, Map and threshold edits.** Switching temperature units converts Machines popovers, drawers, charts, Map tiles and alert temperature threshold sliders consistently.
- **Keyboard, screen reader, zoom and reduced motion support improve.** Dialogs and tables restore focus after saves or deletes, Escape closes drawers, low-contrast text is clearer and animations honour reduced motion.
- **Phones get cleaner Infrastructure, Alert History and status layouts.** Settings → Infrastructure stacks cleanly on small screens, Alert History opens actions per row and tap targets grow without shifting layouts.
- **Search, Settings lookup and sorting stay predictable.** Navigation search opens the exact target, Settings matches control labels, tables sort numbered names naturally and German and Spanish restore accents.
- **Inline help folds cleanly and open views keep your place.** Platform notices and Settings help stay to one line until opened, expanded rows hold position during refreshes and Back stops scrolling the next tab.

## Alerts and notifications

- **Guided setup walks through adding and enabling notifications.** Three steps on Alerts let you pick a destination, send a test and save with delivery on so new installs do not miss problems.
- **Setup catches SMTP, webhook and watchdog mistakes before saving.** Inline checks catch bad SMTP ports or logins, mismatched Discord, Slack, Telegram, Gotify and ntfy URLs and malformed watchdog ping URLs.
- **Webhooks fit provider caps, obey rate limits and curb duplicates.** Payloads fix Pushover, PagerDuty, Discord, Slack and ConnectWise rejections, honour HTTP 429 retry hints and skip resending confirmed posts.
- **Email delivery handles partial refusals and cleaner recoveries.** Pulse delivers to valid addresses when one recipient is refused, limits recoveries to alerted recipients and keeps one Message-ID across retries.
- **Thresholds, delays and history stay accurate across edits and restarts.** Partial API updates keep omitted thresholds, raising a limit clears open alerts, returns to critical fire at once and snoozes persist.
- **Table threshold colours and previews match active rules.** Disk, storage, Ceph, PBS, TrueNAS and Docker bars follow active overrides, backup toggles preview new alert counts and webhooks test mentions.

## Disks and storage

- **SSD wear and SMART error counts stop raising false alerts.** Updated agents match counters by drive database name for OCZ, Crucial and Micron SSDs, skip false 1% Kingston A400 warnings and read SAS wear on smartctl 7.4+.
- **Worn Proxmox SSDs alert even when Proxmox disk polling is off.** Nodes running a Pulse agent raise wear alerts consistently, older NAS SATA error counts read cleanly and disk lists show warning reasons directly.
- **ZFS pools count reserved VM space and flag damaged files.** Proxmox ZFS pools include reserved space, hold damaged-file alerts until recovery is reported, list datasets and match SAS disks and UUIDs to their pool.
- **Linux RAID separates routine checks and resyncs from rebuilds.** Machines labels checks and resyncs distinctly from rebuilds, stops hiding `md0` and `md1` outside Synology and QNAP and fixes mdstat attribution.
- **Disk lists drop duplicate drives, phantom mounts and swapped temps.** Updated agents deduplicate dual-port NVMe disks, skip FreeBSD `nullfs`, jail `proc` and macOS network or eMMC boot mounts and map NVMe temps accurately.

## Proxmox, PBS and backups

- **Proxmox connections can turn off QEMU guest agent readings.** Enable Turn off guest agent readings in Collection scope to stop guest-agent probes from monitoring and Diagnostics while keeping Pulse Agent readings.
- **Proxmox replication jobs alert when failures repeat.** Two consecutive failures raise a warning on the guest with failure count, last good sync and error text, clearing after a good sync and showing on phones.
- **Proxmox VE, Ceph and Mail Gateway readings match real values.** Pulse shows node swap without an agent, flags lost quorum as degraded, alerts on full Ceph pools, shows tag colours and fixes Mail Gateway hourly stats.
- **PBS adds remote sync access, flags bad verifications and uses less RAM.** Setup grants `RemoteAudit` for remote syncs, failed verifications stop counting as good, Coverage marks Verification Optional and matching uses less RAM.
- **Cluster polls and guest readings stay up through partial outages.** A stuck member or hung SSH jump host no longer freezes its cluster, sessions re-authenticate after drops and ignored nodes skip backup queries.
- **Recovery activity and backup history stay accurate across time zones.** Today's backups appear in local time, older backups stay visible while stored, failed backups count as problems and PBS polls recover promptly.

## TrueNAS, vSphere and Docker

- **TrueNAS survives session drops, huge snapshot counts and partial errors.** Pulse signs in again after session timeouts, reads CORE hosts with thousands of snapshots, keeps apps on partial errors and drops bad clock temps.
- **TrueNAS separates namesake hosts and clarifies faults.** Readings stay isolated from same-named hosts, Linux agents report TrueNAS SCALE instead of Debian, replication errors show details and HTTP connections warn to use HTTPS.
- **vSphere logs out cleanly and keeps inventory and Activity current.** Polls close sessions each cycle, continue when one host hangs, keep alarms on partial errors, refresh Activity live and drop stray VM backup warnings.
- **Docker fixes host traffic, Podman, Swarm and dead-host removal.** Updated agents count container traffic once, keep Podman containers without cgroups, stop flagging busy volumes unused and remove dead hosts from offline alerts.
- **Docker updates recover cleanly and respect container constraints.** Updated agents restart containers stopped during cut-off updates, avoid duplicate MACs, keep emulated platforms and proxies and skip unsafe linked updates.

## Install, updates and agents

- **Pulse Pro Linux and LXC downloads shrink to a fifth of their size.** Pro platform archives ship only the server's own agent so 1 GB containers update in-app, using GitHub or the complete archive for other platforms.
- **Server updates protect local data and respect prior reverts.** Update plans block unsafe Docker container replacements when data lives inside, keep backups across failures, skip reverted versions and obey `PULSE_DISABLE_AUTO_UPDATE`.
- **Upgrades from Pulse 4 and 5 preserve more settings and data links.** Upgrades keep `BACKEND_HOST`, v5 OIDC limits and per-disk or machine alert rules, start on symlinked data folders and preserve v4 sensor proxy masks.
- **Windows agents honour saved command flags and restart after faults.** Updated services apply `-EnableCommands` and local disk settings, restart on crashes, fix swap, load and disk I/O times and read LibreHardwareMonitor temps.
- **Agents stay connected across drops, proxies and large payloads.** Agents reconnect silently dropped command links, flag dead hosts in 90 seconds, relay Proxmox on the agent port, update via proxies and survive oversized reports.
- **Agent Doctor and installers catch clones and avoid broken setups.** Pulse warns when cloned machines share an ID, Agent Doctor flags missing Docker reports and skips TrueNAS migrations and installers keep your usual URL.

## Pulse Pro, AI and hosted

- **Pulse Pro reports fix multi-day peaks, alerts and time zones.** Multi-day reports show true min and max spikes, list all period alerts, fix past availability, print accented PDFs and retry missed schedules in local time.
- **Patrol stays quieter, catches more faults and checks recoveries.** Patrol closes alerts only on live recovery, flags degraded RAID and full guest disks, names pre-update backups on failures and checks Pi-hole and media apps.
- **Ollama and AI gateways run steadier with larger context and serial checks.** Patrol gives Ollama room to read infrastructure, runs checks one at a time, honours stream timeouts and tests gateways without a model list.
- **Assistant keeps partial answers, remembers notes and sees full data.** Assistant preserves streamed text on errors, fixes tool compaction and empty-arg calls, lists all Mail Gateways and failed backups and shows guest baselines.
- **AI budgets, Pro licences and checkouts behave reliably.** Budget warnings use a rolling 30-day window with updated Gemini pricing, intermittent hosts renew licences, Pro enables auto-updates and checkouts return to Plans.
- **Hosted MSP setups improve backups, team sync and org controls.** MSP backups run safely on live clients and restore restarted runtimes, invited teammates sync cleanly and only service admins can suspend or lift suspensions.

## Monitoring and service health

- **Map links Proxmox VMs to storage, traces links and scales cleanly.** VMs link to their Proxmox storage, pinning traces connected clients, same-named PBS datastores stay separate, host alerts split from workloads and large maps stay fast.
- **Kubernetes alerts on NotReady nodes and restores backups and sidecars.** Nodes stuck NotReady for five minutes raise a warning, VolumeSnapshots and Velero backups show in Recovery, failing sidecars flag pods and large clusters stay smooth.
- **Charts, live updates and server saves run lighter on large estates.** Packing older samples halves recent chart memory again and cuts recording CPU, live updates halve browser freezes and overlapping saves stop losing data.
- **Hardware readings fix LXC ZFS memory, CPU sensors and traffic spikes.** LXC agents on ZFS nodes report true memory, AMD and `lm-sensors` temps stay off mainboard sensors, Windows, macOS and FreeBSD report swap and link spikes stop.
- **Monitoring and Availability survive clock jumps, DNS blips and remote checks.** Setting the clock back keeps charts, Patrol and TrueNAS polling alive, brief DNS errors keep servers online and remote agents run DNS availability checks.

## Security

- **Role rules, auditor access and SAML certificates tighten administration.** Deny rules with `*` block every action, the auditor role opens the audit log, new roles stop overwriting existing ones and SAML refreshes changed certificates live.
- **OIDC sign-out, SSH host keys and revoked sessions close access gaps.** OIDC checks sign-out URLs before redirecting, sensor SSH blocks changed host key types, revoked sessions stop live streams and only admins split merged resources.
- **Agent tokens, commands and Ollama cloud requests add guardrails.** Docker and Kubernetes agents stay bound to their token across restarts, AI asks approval for more commands and cloud or public Ollama requests strip secrets.
- **Organizations enforce address limits and hosted controls tighten access.** Org Proxmox and email connections follow org address limits without a proxy, hosted links are single use, expiring tokens cannot edit roles and users must sign in to delete orgs.
- **Dependencies and SAML libraries ship with recent security patches.** Pulse upgrades `crewjam/saml` to v0.6.5, Kubernetes client libraries to v0.37.4 and `gopsutil` to v4.26.12, and clears frontend development advisories.

## Known issues

- **Guest freezes and unexpected Windows guest restarts remain unresolved.** If you stopped monitoring after either happened, leave it stopped and do not restart monitoring solely to test this release or a beta.
- **Stop Pulse before freeze-enabled backups on affected installs.** Confirm polling stopped (monitoring pauses) and resume only after verifying thaw, fresh writes on every backed-up filesystem and normal workloads, even after an OK backup.
- **Restore only what was active before the backup.** Resume only previously active services and timers, avoid hooks that ignore failed stops or inconclusive thaw checks, and prevent replacement Kubernetes pods while keeping Pulse storage.
- **Guests can freeze without a VM lock.** Replication, live cloning and disk imports can freeze guests, so avoid manual guest-agent probes during these operations, backups, freezes and thaws.
- **Some Windows guests still lack Proxmox disk readings.** Use Machines or check inside Windows directly, keeping existing agents in place and avoiding guest or agent restarts or forced probes solely to recover a reading.
- **Elevated memory use and out-of-memory stops remain unresolved.** Stage upgrades on affected installs and compare LXC memory and swap at similar uptime, workload and limits, keeping samples separate across restarts.
- **Use existing logs after memory stops or host lockups.** Preserve host kernel and Pulse logs privately, leave paused agents or Patrol off, and avoid restarts, heap dumps or GPU load changes solely to reproduce the problem.
- **LXC updates can still stall during extraction.** Upgrades from older versions still use their own updater, so save output, check free disk space and RAM-backed `/tmp`, and back up and prepare the manual update before stopping Pulse.
- **Windows agent updates can still fail with an access error.** For a `.tmp` or `.exe` launch denial, use Agent Doctor with a Pulse HTTPS address Windows trusts and keep endpoint protection enabled.
- **Some agents still need manual maintenance.** Use the installer to update an outdated privileged helper, and manually install the ARMv6 build if an older ARMv6 agent offers ARMv7, preserving its ID and enrollment.
- **TrueNAS may still have missing readings.** Check TrueNAS Storage or Reporting if CORE lacks pool capacity or host Disk I/O, or if SCALE 25.04 or 27 still leaves Disk I/O or Thermals blank.
- **The dashboard can stall while the server still responds.** If readings stop advancing, use Troubleshooting to verify fresh polls, agent readings and alert evaluations before relying on the dashboard again.

## Before you upgrade

- Prerelease Windows Unified Agent binaries are not Authenticode-signed and may show an Unknown Publisher warning. Verify downloads with the published checksums and detached signatures.
- Pulse Mobile is being retired on 31 March 2027. It keeps working until then. For alerts on your phone afterwards, add an ntfy, Gotify, or Pushover destination, and open Pulse in your phone's browser. Relay is no longer sold, and existing Relay subscribers now have Pro features at their current price. This candidate does not require a companion mobile release.
- The rollback target is stable `v6.12.0`. On systemd and Proxmox LXC installs, use this command only when `/bin/update` was installed by the Pulse server installer: `sudo /bin/update --version v6.12.0` to return to the previous stable release. For Docker Compose, pin `rcourtman/pulse:6.12.0` and recreate the container.
