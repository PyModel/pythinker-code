# @pymodel/pythinker-desktop

## 3.0.0

### Major Changes

- [#425](https://github.com/PyModel/pythinker-code/pull/425) [`c620eb0`](https://github.com/PyModel/pythinker-code/commit/c620eb05f11f1aa204245c8760906bf2c582b8b0) Thanks [@elkaix](https://github.com/elkaix)! - Remove the session runtime switch route and the SDK runtime binding methods; sessions bind their environment at creation and restore it on resume.

### Minor Changes

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Add SSH, Docker, and custom-command execution environments for new sessions; define them under `[environments]` and pass `--environment <id>` (optionally `--environment-cwd <path>`) when you start a session.

### Patch Changes

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Queue ACP requests that arrive during startup instead of failing them.

- [#425](https://github.com/PyModel/pythinker-code/pull/425) [`c620eb0`](https://github.com/PyModel/pythinker-code/commit/c620eb05f11f1aa204245c8760906bf2c582b8b0) Thanks [@elkaix](https://github.com/elkaix)! - Apply `--agent` and `--agent-file` to the interactive session instead of ignoring them.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Keep archived sessions out of session lists right after they are archived.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Stop reporting model changes when a custom provider registry only reorders fields, and apply its maximum output size to models.

- [#425](https://github.com/PyModel/pythinker-code/pull/425) [`c620eb0`](https://github.com/PyModel/pythinker-code/commit/c620eb05f11f1aa204245c8760906bf2c582b8b0) Thanks [@elkaix](https://github.com/elkaix)! - Report a disconnected declared environment with its real type instead of `command`.

- [#425](https://github.com/PyModel/pythinker-code/pull/425) [`c620eb0`](https://github.com/PyModel/pythinker-code/commit/c620eb05f11f1aa204245c8760906bf2c582b8b0) Thanks [@elkaix](https://github.com/elkaix)! - Read a session's environment binding without creating its main agent, reflect a live main agent's rebind, and list only the environments that session can use.

- [#425](https://github.com/PyModel/pythinker-code/pull/425) [`c620eb0`](https://github.com/PyModel/pythinker-code/commit/c620eb05f11f1aa204245c8760906bf2c582b8b0) Thanks [@elkaix](https://github.com/elkaix)! - Apply the global search setting without restarting the server.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Stop building the global full-text search index by default, so session search reports the index as unavailable and past sessions are no longer scanned in the background; set `[database] global_search = true` or `PYTHINKER_CODE_GLOBAL_SEARCH=1` to turn it back on.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Offer files from saved workspace directories in @-mentions before the first message of a new session.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Load skills from every directory of a multi-directory project, with the primary directory winning on name conflicts.

- [#425](https://github.com/PyModel/pythinker-code/pull/425) [`c620eb0`](https://github.com/PyModel/pythinker-code/commit/c620eb05f11f1aa204245c8760906bf2c582b8b0) Thanks [@elkaix](https://github.com/elkaix)! - Fail remote command input when the remote process has already exited.

- [#425](https://github.com/PyModel/pythinker-code/pull/425) [`c620eb0`](https://github.com/PyModel/pythinker-code/commit/c620eb05f11f1aa204245c8760906bf2c582b8b0) Thanks [@elkaix](https://github.com/elkaix)! - Reconnect a remote session's workspace after its environment reconnects.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Rename the session runtime server routes to `/sessions/{id}/environment` and `/sessions/{id}/environments`; the old `/sessions/{id}/runtime` routes are no longer available.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Show background task notifications in the live transcript.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Make tools that become available mid-turn usable in the same turn.

- [#425](https://github.com/PyModel/pythinker-code/pull/425) [`c620eb0`](https://github.com/PyModel/pythinker-code/commit/c620eb05f11f1aa204245c8760906bf2c582b8b0) Thanks [@elkaix](https://github.com/elkaix)! - Keep thinking and tool activity collapsed by default in the web UI.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Set `[workspace] require_trust = false` to skip workspace trust prompts.

- [#420](https://github.com/PyModel/pythinker-code/pull/420) [`f11ae38`](https://github.com/PyModel/pythinker-code/commit/f11ae38d87144f1ab0b50f470579874a156c376a) Thanks [@elkaix](https://github.com/elkaix)! - Search every source folder of a multi-directory workspace, and use a folder listed twice only once.

## 2.0.3

### Patch Changes

- [#421](https://github.com/PyModel/pythinker-code/pull/421) [`2ece40a`](https://github.com/PyModel/pythinker-code/commit/2ece40a20664621e126a7953627bbf488784032d) Thanks [@elkaix](https://github.com/elkaix)! - Fix the web UI showing an empty conversation when you open a session.

## 2.0.2

### Patch Changes

- [#416](https://github.com/PyModel/pythinker-code/pull/416) [`1b71724`](https://github.com/PyModel/pythinker-code/commit/1b717241f12a81abe8baa78a7b7c03e6379ba576) Thanks [@elkaix](https://github.com/elkaix)! - Restore the macOS Intel download and the Homebrew formula update that 3.0.0 did not publish.

- [#416](https://github.com/PyModel/pythinker-code/pull/416) [`1b71724`](https://github.com/PyModel/pythinker-code/commit/1b717241f12a81abe8baa78a7b7c03e6379ba576) Thanks [@elkaix](https://github.com/elkaix)! - Windows: the installer is no longer code-signed. If you use Pythinker 1.7 or earlier on Windows, the in-app update fails for this version, so install it once by hand: download the `x64-Setup.exe` file from [the latest release](https://github.com/PyModel/pythinker-desktop-releases/releases/latest) and run it. Your settings and sessions stay. If Windows shows "Windows protected your PC", select **More info**, then **Run anyway**. After this, updates install in the app again.

- [#413](https://github.com/PyModel/pythinker-code/pull/413) [`cd4241b`](https://github.com/PyModel/pythinker-code/commit/cd4241bf15eed910e675bf157ee63835b5a68028) Thanks [@elkaix](https://github.com/elkaix)! - Fix the Windows desktop installer build.

## 2.0.1

### Patch Changes

- [#409](https://github.com/PyModel/pythinker-code/pull/409) [`b5c2241`](https://github.com/PyModel/pythinker-code/commit/b5c22414b8f82143fa83acb3fc49bf02da5bfd96) Thanks [@elkaix](https://github.com/elkaix)! - Fix the Windows desktop package so the terminal addon is included.

## 2.0.0

### Major Changes

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Remove the `pythinker web` terminal API (`/api/v1/sessions/{id}/terminals`); interactive PTY terminals are no longer available through the server.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Merge the `pythinker web` WebSocket session subscriptions into `subscribe_v2` and remove the old `subscribe`/`unsubscribe` frames and the `/sessions/{id}/snapshot` route; clients built for the old frames must move to `subscribe_v2`.

### Minor Changes

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Unload idle `pythinker web` sessions from memory after 30 minutes and resume them on next access; set `PYTHINKER_CODE_SESSION_IDLE_RECLAIM_MS` to change the delay.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Import Claude Code and Codex sessions into Pythinker Code. Run `/import-sessions` to pick one.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Let only you leave Plan mode: the agent submits every plan for your review instead of exiting Plan mode on its own.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Add `/provider refresh` to reload the model list of configured providers.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Offer to take over a session that a closed Pythinker Code process left locked.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Limit subagents to the models listed in `[secondary_model]`; the `force` key is no longer needed and is ignored with a warning, because a lone `default_model` already pins every subagent.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Track several source folders per workspace in `pythinker web`, and search across all of them.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Push pending approvals and questions to `pythinker web` clients as interaction frames when they subscribe.

### Patch Changes

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Recover session log writes after the disk was full instead of losing later events.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Show a Compacting spinner with tips while context compaction runs.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Keep the provider prompt cache across automatic context compaction.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Show symlinked directories in the `pythinker web` file tree.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Reconnect MCP servers automatically after a transient connection failure.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Allow expanding the thinking block while it is still streaming.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Return a stopped subagent's partial output to the parent agent.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Report working and waiting state to terminals that support program status (OSC 7501).

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Show the todo list as a card in the transcript instead of a fixed panel.

- [#402](https://github.com/PyModel/pythinker-code/pull/402) [`5fc3468`](https://github.com/PyModel/pythinker-code/commit/5fc34680bdfcbe4bce734b60c82a892aaa2a4dff) Thanks [@elkaix](https://github.com/elkaix)! - Scope verification to the files a change touched and stop re-running checks that already passed.

## 1.10.0

### Minor Changes

- [#390](https://github.com/PyModel/pythinker-code/pull/390) [`21e9d44`](https://github.com/PyModel/pythinker-code/commit/21e9d44fdaaca8c4f9214e5cc65f6a470cde9150) Thanks [@elkaix](https://github.com/elkaix)! - New chats started without a project folder now open in `~/PythinkerCode/Default`, which is created on first use; set `path` under `[default_workspace]` in config.toml to use a different folder.

- [#385](https://github.com/PyModel/pythinker-code/pull/385) [`a5a9cd3`](https://github.com/PyModel/pythinker-code/commit/a5a9cd3363135522f5bedc7bef1e90444f31242c) Thanks [@elkaix](https://github.com/elkaix)! - Remote Control now connects without a relay key: each machine creates its own secret, and only that machine can use its link address. `PYTHINKER_CODE_REMOTE_CONTROL_RELAY_KEY` is no longer read, and existing Remote Control links change once.

- [#390](https://github.com/PyModel/pythinker-code/pull/390) [`21e9d44`](https://github.com/PyModel/pythinker-code/commit/21e9d44fdaaca8c4f9214e5cc65f6a470cde9150) Thanks [@elkaix](https://github.com/elkaix)! - When the same session is open in more than one client, only one can write at a time: sending from a second client now shows a retry/cancel prompt, or reloads changes made elsewhere first and resends your message, and two clients can no longer write to one session at once. Set PYTHINKER_CODE_SESSION_LOCK=0 to allow concurrent writers again.

- [#385](https://github.com/PyModel/pythinker-code/pull/385) [`a5a9cd3`](https://github.com/PyModel/pythinker-code/commit/a5a9cd3363135522f5bedc7bef1e90444f31242c) Thanks [@elkaix](https://github.com/elkaix)! - Add a Remote Control tab to web Settings that turns Remote Control on or off and shows its link as a QR code.

### Patch Changes

- [#390](https://github.com/PyModel/pythinker-code/pull/390) [`21e9d44`](https://github.com/PyModel/pythinker-code/commit/21e9d44fdaaca8c4f9214e5cc65f6a470cde9150) Thanks [@elkaix](https://github.com/elkaix)! - Fix session events stopping after a session is archived and restored.

- [#385](https://github.com/PyModel/pythinker-code/pull/385) [`a5a9cd3`](https://github.com/PyModel/pythinker-code/commit/a5a9cd3363135522f5bedc7bef1e90444f31242c) Thanks [@elkaix](https://github.com/elkaix)! - Fix `pythinker login` reporting "Logged in" without signing in; it now explains that Pythinker sign-in is no longer available and points to provider login.

- [#385](https://github.com/PyModel/pythinker-code/pull/385) [`a5a9cd3`](https://github.com/PyModel/pythinker-code/commit/a5a9cd3363135522f5bedc7bef1e90444f31242c) Thanks [@elkaix](https://github.com/elkaix)! - Fix Remote Control refusing to start with a "requires a Pythinker login" error.

- [#385](https://github.com/PyModel/pythinker-code/pull/385) [`a5a9cd3`](https://github.com/PyModel/pythinker-code/commit/a5a9cd3363135522f5bedc7bef1e90444f31242c) Thanks [@elkaix](https://github.com/elkaix)! - The web app opened through a Remote Control link no longer saves settings, drafts or prompt history in the browser, so pages from other machines on the relay cannot read them; these now reset when the page reloads.

- [#385](https://github.com/PyModel/pythinker-code/pull/385) [`a5a9cd3`](https://github.com/PyModel/pythinker-code/commit/a5a9cd3363135522f5bedc7bef1e90444f31242c) Thanks [@elkaix](https://github.com/elkaix)! - Remote Control now links its QR code to a page in the web app instead of saving it as a PNG file.

- [#385](https://github.com/PyModel/pythinker-code/pull/385) [`a5a9cd3`](https://github.com/PyModel/pythinker-code/commit/a5a9cd3363135522f5bedc7bef1e90444f31242c) Thanks [@elkaix](https://github.com/elkaix)! - Fix the web app hanging on "Connecting" when opened through a Remote Control link.

- [#401](https://github.com/PyModel/pythinker-code/pull/401) [`a3c1a54`](https://github.com/PyModel/pythinker-code/commit/a3c1a54e30a6e0e0341cbf37521eb9f84f8268fa) Thanks [@elkaix](https://github.com/elkaix)! - Remove the hosted client-config features: the startup tips banner, prompt-cache hints, recommended thinking effort, and remotely tuned feedback-survey settings. They only ran when `CUSTOM_API_BASE_URL` pointed at a hosted service. The feedback survey now always uses its built-in defaults, the `cache_expiry_hint` setting is ignored, and there is no switch to bring the hosted features back; set thinking effort with `/effort` instead.

- [#387](https://github.com/PyModel/pythinker-code/pull/387) [`59e2383`](https://github.com/PyModel/pythinker-code/commit/59e2383c8663dd6bc987ee59b73b21bd35f7ac9f) Thanks [@elkaix](https://github.com/elkaix)! - Fix the subagent model settings in web Settings → Agent, which were hidden because the server no longer answered their requests.

- [#390](https://github.com/PyModel/pythinker-code/pull/390) [`21e9d44`](https://github.com/PyModel/pythinker-code/commit/21e9d44fdaaca8c4f9214e5cc65f6a470cde9150) Thanks [@elkaix](https://github.com/elkaix)! - Move the session rating opt-out from tui.toml to `disable_feedback_survey` in config.toml; an existing tui.toml setting is moved over on the next start.

- [#390](https://github.com/PyModel/pythinker-code/pull/390) [`21e9d44`](https://github.com/PyModel/pythinker-code/commit/21e9d44fdaaca8c4f9214e5cc65f6a470cde9150) Thanks [@elkaix](https://github.com/elkaix)! - Fix the conversation view freezing at an old point after restarting when a turn had been interrupted; interrupted turns are now marked as failed instead of shown as completed.

## 1.9.0

### Minor Changes

- [#383](https://github.com/PyModel/pythinker-code/pull/383) [`f54f86d`](https://github.com/PyModel/pythinker-code/commit/f54f86de70dfb8c0f8a6fde8402fd0e7cbaeab24) Thanks [@elkaix](https://github.com/elkaix)! - Tell the agent which AGENTS.md files, skills, subagent profiles, and subagent models changed, after `/reload` and whenever the file watcher sees them change; set `[watch] enabled = false` to stop the automatic reminders.

### Patch Changes

- [#383](https://github.com/PyModel/pythinker-code/pull/383) [`f54f86d`](https://github.com/PyModel/pythinker-code/commit/f54f86de70dfb8c0f8a6fde8402fd0e7cbaeab24) Thanks [@elkaix](https://github.com/elkaix)! - Stop collapsing tool output, shell output, and thinking blocks when only one line would be hidden.

- [#383](https://github.com/PyModel/pythinker-code/pull/383) [`f54f86d`](https://github.com/PyModel/pythinker-code/commit/f54f86de70dfb8c0f8a6fde8402fd0e7cbaeab24) Thanks [@elkaix](https://github.com/elkaix)! - Setting `dangerous_command_guard = false` now also turns off the confirmation prompts for sensitive files such as `.env` and for git control paths; set it to `true` to restore them.

- [#380](https://github.com/PyModel/pythinker-code/pull/380) [`bb2780d`](https://github.com/PyModel/pythinker-code/commit/bb2780d3d7dc98143c0447471328e9af4acd5cd5) Thanks [@elkaix](https://github.com/elkaix)! - Update the terminal UI library to upstream v1.3.0: in fullscreen mode, Ctrl+Home and Ctrl+End now scroll the transcript to the top and bottom, and Home and End move the cursor in the input box.

- [#379](https://github.com/PyModel/pythinker-code/pull/379) [`bde2ec7`](https://github.com/PyModel/pythinker-code/commit/bde2ec7656532bf3348463b885865fce752c61fc) Thanks [@elkaix](https://github.com/elkaix)! - Show the "Pythinker Code updated" notice inside the TUI after a background update, so fullscreen mode no longer hides it.

## 1.8.0

### Minor Changes

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - When a provider registry retires your default model, switch to the replacement it declares and show its migration notes.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Tower now merges and reviews missions through deterministic git checks, adds the TowerComplete and TowerRebase tools, and blocks destructive shell commands in the main checkout. Enable Tower with PYTHINKER_CODE_EXPERIMENTAL_TOWER=1.

### Patch Changes

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Stop discouraging short progress notes between tool calls, and count NotifyUser reminders per round of tool calls.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Cancel in-flight video uploads when a media read is interrupted.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Skip executables inside the workspace during command lookup instead of failing, including when the working directory is the filesystem root.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Stop the footer from waiting on git status; it now refreshes when the repository changes.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Keep forked subagent requests on the same prefix as the parent so they reuse the prompt cache.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Use thinking levels for Gemini 4 models, and send the lowest level when thinking is off.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Run agent hooks in the session's working directory in the web and desktop apps.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Show skills invoked in a prompt as highlighted tokens in the message, and let Ctrl+S steer a skill prompt into a running turn.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Add PYTHINKER_CODE_LLM_HEADERS_TIMEOUT_MS to set how long a request waits for LLM response headers, for slow non-streaming thinking.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Add `default_deferred` under `[mcp]` in config.toml to load the tools of every MCP server on demand; it requires the experimental tool-select feature.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Restore the image and video reading tools after resuming a session.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Give NotifyUser updates an optional one-line title in the Updates panel. Enable NotifyUser with PYTHINKER_CODE_EXPERIMENTAL_NOTIFY_USER=1.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Register plugin skills as `<plugin-id>:<skill-name>`; a bare skill name no longer runs a plugin skill and there is no setting to restore that, so use `/skill:<plugin-id>:<skill-name>`. Plugin names can now contain uppercase letters, dots, and an `@` suffix.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Keep the default model and provider when re-importing a provider registry.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Exit `pythinker web` when the Remote Control relay takes the device offline.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Remote Control now sends HTTP responses larger than 10 MiB in 5 MiB chunks, up to about 100 MiB, and cancels a transfer when the relay aborts it.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Remove the never-implemented `executor = "pyaos"` option (and its old `"kaos"` alias) from MCP stdio server configuration; configs that use it now fail validation at load time.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Explain why select_tools cannot load a tool, and report tools that are not available in the current session separately.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Show shutdown progress while shutdown hooks run, and exit at once when you press Ctrl+C again.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Describe only the tools a subagent can actually use.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Keep the previous answer visible when a background task notification turn ends, and show cancelled background agents as stopped.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Remind the agent to update its todo list when items stay open for several steps.

- [#377](https://github.com/PyModel/pythinker-code/pull/377) [`9e30eed`](https://github.com/PyModel/pythinker-code/commit/9e30eed970cdafb3c7dd4b2a44e87e8b10c708e7) Thanks [@elkaix](https://github.com/elkaix)! - Show Working… instead of Thinking… in the status spinner while the model thinks.

## 1.7.1

### Patch Changes

- [#376](https://github.com/PyModel/pythinker-code/pull/376) [`118d5ce`](https://github.com/PyModel/pythinker-code/commit/118d5ce0646599631aea27deaa607452cafac138) Thanks [@elkaix](https://github.com/elkaix)! - Show the cache-expiry hint only for OAuth providers on `CUSTOM_API_BASE_URL`.

- [#374](https://github.com/PyModel/pythinker-code/pull/374) [`3f49d9a`](https://github.com/PyModel/pythinker-code/commit/3f49d9ae009477494db9dcc2a8f1fcf2953bb2fa) Thanks [@elkaix](https://github.com/elkaix)! - Make no remote client configuration request unless `CUSTOM_API_BASE_URL` is set.

- [#376](https://github.com/PyModel/pythinker-code/pull/376) [`118d5ce`](https://github.com/PyModel/pythinker-code/commit/118d5ce0646599631aea27deaa607452cafac138) Thanks [@elkaix](https://github.com/elkaix)! - Open the plain verification URL when a device-code sign-in gives no complete URL.

- [#374](https://github.com/PyModel/pythinker-code/pull/374) [`3f49d9a`](https://github.com/PyModel/pythinker-code/commit/3f49d9ae009477494db9dcc2a8f1fcf2953bb2fa) Thanks [@elkaix](https://github.com/elkaix)! - Show the long-context feedback survey at most once per session, and make both survey kinds share one cooldown.

- [#374](https://github.com/PyModel/pythinker-code/pull/374) [`3f49d9a`](https://github.com/PyModel/pythinker-code/commit/3f49d9ae009477494db9dcc2a8f1fcf2953bb2fa) Thanks [@elkaix](https://github.com/elkaix)! - Glob filters on the server file endpoints now follow standard glob syntax: `**/` matches whole path segments (so `a/**/b` no longer matches `a/xxb`), and brace sets and character classes are expanded instead of matched literally.

- [#374](https://github.com/PyModel/pythinker-code/pull/374) [`3f49d9a`](https://github.com/PyModel/pythinker-code/commit/3f49d9ae009477494db9dcc2a8f1fcf2953bb2fa) Thanks [@elkaix](https://github.com/elkaix)! - Add `allow_ignored_globs` to the `fs:list` server endpoint to list named gitignored paths while the rest of gitignore still applies.

- [#376](https://github.com/PyModel/pythinker-code/pull/376) [`118d5ce`](https://github.com/PyModel/pythinker-code/commit/118d5ce0646599631aea27deaa607452cafac138) Thanks [@elkaix](https://github.com/elkaix)! - Load survey, cache-hint and recommended-effort settings with the sign-in token of the current provider when that provider is on `CUSTOM_API_BASE_URL`.

- [#374](https://github.com/PyModel/pythinker-code/pull/374) [`3f49d9a`](https://github.com/PyModel/pythinker-code/commit/3f49d9ae009477494db9dcc2a8f1fcf2953bb2fa) Thanks [@elkaix](https://github.com/elkaix)! - Strip terminal escape sequences from foreground Bash tool output so they no longer change the terminal state.

## 1.7.0

### Minor Changes

- [#369](https://github.com/PyModel/pythinker-code/pull/369) [`359f143`](https://github.com/PyModel/pythinker-code/commit/359f143d7c5820dbac24ca24b7c5cee76418e241) Thanks [@elkaix](https://github.com/elkaix)! - The TUI now opens in fullscreen by default with the prompt fixed at the bottom, drawn as two plain rules with the working spinner inside the top rule; set `tui_mode = "regular"` in `tui.toml` to keep the chat in native terminal scrollback (existing `tui.toml` files keep their saved mode).

- [#369](https://github.com/PyModel/pythinker-code/pull/369) [`359f143`](https://github.com/PyModel/pythinker-code/commit/359f143d7c5820dbac24ca24b7c5cee76418e241) Thanks [@elkaix](https://github.com/elkaix)! - Shift-Tab now cycles the current model's thinking effort (for example low, medium, high, xhigh, max) and the prompt frame takes that effort's color; Shift-Tab no longer toggles plan mode, so use `/plan` instead.

### Patch Changes

- [#373](https://github.com/PyModel/pythinker-code/pull/373) [`35379c6`](https://github.com/PyModel/pythinker-code/commit/35379c6f0cddc4095a94b2e680a6816024944426) Thanks [@elkaix](https://github.com/elkaix)! - Stop sending saved MCP OAuth tokens to an authorization server other than the one that issued them.

- [#369](https://github.com/PyModel/pythinker-code/pull/369) [`359f143`](https://github.com/PyModel/pythinker-code/commit/359f143d7c5820dbac24ca24b7c5cee76418e241) Thanks [@elkaix](https://github.com/elkaix)! - The TUI's main color (links, inline code, selections, focus, plan and shell mode) is now periwinkle instead of cyan in both the dark and light themes, and the xhigh effort color moves to a pinker violet so it stays distinct from plan mode.

- [#369](https://github.com/PyModel/pythinker-code/pull/369) [`359f143`](https://github.com/PyModel/pythinker-code/commit/359f143d7c5820dbac24ca24b7c5cee76418e241) Thanks [@elkaix](https://github.com/elkaix)! - Update the terminal UI library to upstream pi v1.0.1, which keeps WezTerm images while scrolling, converts non-PNG images for Kitty, and fixes ANSI color order when a styled line is cut.

- [#369](https://github.com/PyModel/pythinker-code/pull/369) [`359f143`](https://github.com/PyModel/pythinker-code/commit/359f143d7c5820dbac24ca24b7c5cee76418e241) Thanks [@elkaix](https://github.com/elkaix)! - The TUI now shows one "Loading MCP: …" line with a blinking dot and the names of the servers still connecting, and removes it once all have loaded, instead of one line per connected server; failures and servers that need OAuth still get their own line.

## 1.6.2

### Patch Changes

- [#364](https://github.com/PyModel/pythinker-code/pull/364) [`c431d50`](https://github.com/PyModel/pythinker-code/commit/c431d5097315866809bd3afc4ca46c31ddb025f4) Thanks [@elkaix](https://github.com/elkaix)! - A session whose model was deleted or lost its provider switches to the best available model at the next turn, with a warning, instead of failing the turn.

- [#365](https://github.com/PyModel/pythinker-code/pull/365) [`81f1070`](https://github.com/PyModel/pythinker-code/commit/81f10708255cd41095b79005c5b382dee60f6f2c) Thanks [@elkaix](https://github.com/elkaix)! - Clients that open a session while a tool approval is pending now show the agent's status instead of none.

## 1.6.1

### Patch Changes

- [#359](https://github.com/PyModel/pythinker-code/pull/359) [`b67e4ee`](https://github.com/PyModel/pythinker-code/commit/b67e4ee49fbcadbb106e4b67f5ca249de7c67882) Thanks [@elkaix](https://github.com/elkaix)! - Fix the VS Code sign-in plan-upgrade button opening a stale third-party page instead of the Pythinker plan page.

## 1.6.0

### Minor Changes

- [#356](https://github.com/PyModel/pythinker-code/pull/356) [`d1b4e58`](https://github.com/PyModel/pythinker-code/commit/d1b4e58eeccafad615c121dd56f5b45754818408) Thanks [@elkaix](https://github.com/elkaix)! - Homebrew now installs the native `pythinker` binary on macOS and Linux, without Node.js.

### Patch Changes

- [#355](https://github.com/PyModel/pythinker-code/pull/355) [`34b854a`](https://github.com/PyModel/pythinker-code/commit/34b854a4cae5ca91cd2d05a583aeca75f7924b15) Thanks [@elkaix](https://github.com/elkaix)! - Native `pythinker update` downloads the new binary from the GitHub release again; native installs on 2.2.0–2.4.1 need one reinstall to receive it (see [#354](https://github.com/PyModel/pythinker-code/issues/354)).

## 1.5.1

### Patch Changes

- [#352](https://github.com/PyModel/pythinker-code/pull/352) [`772e69a`](https://github.com/PyModel/pythinker-code/commit/772e69a77dbff1aca916c3281d59b2ac08eb315a) Thanks [@elkaix](https://github.com/elkaix)! - Run tool calls that some models (such as DeepSeek) write as DSML or <tool_call> text instead of showing them as plain text.

- [#352](https://github.com/PyModel/pythinker-code/pull/352) [`772e69a`](https://github.com/PyModel/pythinker-code/commit/772e69a77dbff1aca916c3281d59b2ac08eb315a) Thanks [@elkaix](https://github.com/elkaix)! - Report an insufficient-balance response from OpenAI-compatible providers as a billing error instead of an authentication error.

- [#349](https://github.com/PyModel/pythinker-code/pull/349) [`69cc714`](https://github.com/PyModel/pythinker-code/commit/69cc714fb23f302b1c6c7696f0ce896d1287bb45) Thanks [@elkaix](https://github.com/elkaix)! - Fix OpenCode Go requests failing with "Request is missing x-opencode-session".

- [#352](https://github.com/PyModel/pythinker-code/pull/352) [`772e69a`](https://github.com/PyModel/pythinker-code/commit/772e69a77dbff1aca916c3281d59b2ac08eb315a) Thanks [@elkaix](https://github.com/elkaix)! - Accept a vendor API key or base URL set in a provider's env table (for example ANTHROPIC_API_KEY or ANTHROPIC_BASE_URL) instead of ignoring it.

## 1.5.0

### Minor Changes

- [#339](https://github.com/PyModel/pythinker-code/pull/339) [`78fd037`](https://github.com/PyModel/pythinker-code/commit/78fd037a0bd3c24cde31f94213559e2a868aabe5) Thanks [@elkaix](https://github.com/elkaix)! - Let a new message interrupt a running tower wake turn and run as its own turn. Enable tower mode with `[experimental] tower = true`.

### Patch Changes

- [#339](https://github.com/PyModel/pythinker-code/pull/339) [`78fd037`](https://github.com/PyModel/pythinker-code/commit/78fd037a0bd3c24cde31f94213559e2a868aabe5) Thanks [@elkaix](https://github.com/elkaix)! - Fold hook output into your prompt message so one prompt always produces exactly one user message in the transcript.

- [#339](https://github.com/PyModel/pythinker-code/pull/339) [`78fd037`](https://github.com/PyModel/pythinker-code/commit/78fd037a0bd3c24cde31f94213559e2a868aabe5) Thanks [@elkaix](https://github.com/elkaix)! - Cap WaitFor at 90 seconds; sending a message with Enter ends the wait early and steers it into the turn.

- [#339](https://github.com/PyModel/pythinker-code/pull/339) [`78fd037`](https://github.com/PyModel/pythinker-code/commit/78fd037a0bd3c24cde31f94213559e2a868aabe5) Thanks [@elkaix](https://github.com/elkaix)! - Pin your latest message above the transcript in fullscreen mode and render user messages with a ❯ bullet.

- [#339](https://github.com/PyModel/pythinker-code/pull/339) [`78fd037`](https://github.com/PyModel/pythinker-code/commit/78fd037a0bd3c24cde31f94213559e2a868aabe5) Thanks [@elkaix](https://github.com/elkaix)! - Make tower teardown safer around live agents and persist tower state atomically.

## 1.4.0

### Minor Changes

- [#335](https://github.com/PyModel/pythinker-code/pull/335) [`b050d20`](https://github.com/PyModel/pythinker-code/commit/b050d20519dbbff8cd81abe4be2bd294f04d561b) Thanks [@elkaix](https://github.com/elkaix)! - The workspace trust prompt now lists the MCP servers, extra directories, and project instruction sources that trusting would activate.

- [#335](https://github.com/PyModel/pythinker-code/pull/335) [`b050d20`](https://github.com/PyModel/pythinker-code/commit/b050d20519dbbff8cd81abe4be2bd294f04d561b) Thanks [@elkaix](https://github.com/elkaix)! - Add PYTHINKER_CODE_TRUST_WORKSPACE=1 to trust the current workspace for headless runs without answering the trust prompt.

### Patch Changes

- [#335](https://github.com/PyModel/pythinker-code/pull/335) [`b050d20`](https://github.com/PyModel/pythinker-code/commit/b050d20519dbbff8cd81abe4be2bd294f04d561b) Thanks [@elkaix](https://github.com/elkaix)! - Stop sending a default completion token cap to models; set maxCompletionTokens in modelOverrides to cap output again.

- [#335](https://github.com/PyModel/pythinker-code/pull/335) [`b050d20`](https://github.com/PyModel/pythinker-code/commit/b050d20519dbbff8cd81abe4be2bd294f04d561b) Thanks [@elkaix](https://github.com/elkaix)! - Forked sessions no longer inherit the source session's scheduled tasks; the source keeps them and the fork notes the clearing.

- [#335](https://github.com/PyModel/pythinker-code/pull/335) [`b050d20`](https://github.com/PyModel/pythinker-code/commit/b050d20519dbbff8cd81abe4be2bd294f04d561b) Thanks [@elkaix](https://github.com/elkaix)! - Stop restricting file tools and background git through symlink-realpath gates and repo-config probes; project-local `local.toml` loads without the trust prompt again. Writes to paths that resolve to env files, credentials, or SSH keys are still blocked.

- [#335](https://github.com/PyModel/pythinker-code/pull/335) [`b050d20`](https://github.com/PyModel/pythinker-code/commit/b050d20519dbbff8cd81abe4be2bd294f04d561b) Thanks [@elkaix](https://github.com/elkaix)! - Publish permission mode changes on agent status updates, stop NotifyUser nudges in clients without an updates panel, and drop the interruption reminder when its turn is undone.

- [#335](https://github.com/PyModel/pythinker-code/pull/335) [`b050d20`](https://github.com/PyModel/pythinker-code/commit/b050d20519dbbff8cd81abe4be2bd294f04d561b) Thanks [@elkaix](https://github.com/elkaix)! - Watch config, skills, and AGENTS.md files for changes again by default; set `[watch] enabled = false` or PYTHINKER_CODE_WATCH=0 to keep them off.

## 1.3.1

### Patch Changes

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - Add `auto_session_title` so automatic session titles can be turned off.

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - The browser extension skill resends a failed command as a file and can move the local daemon off a busy port.

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - A forked session keeps the source title kind when you do not set a new title.

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - Fix a crash when opening a session with a very large transcript.

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - MCP sign-in requests offline access when the authorization server advertises it.

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - Set `PYTHINKER_CODE_REPEAT_BREAKER=0` to turn off the repeated-tool-call stop.

- [#331](https://github.com/PyModel/pythinker-code/pull/331) [`ea4bdd6`](https://github.com/PyModel/pythinker-code/commit/ea4bdd691caff92e9ff14c04810e7d0e19a3bbc7) Thanks [@elkaix](https://github.com/elkaix)! - Fix deleting a session from the sidebar.

- [#329](https://github.com/PyModel/pythinker-code/pull/329) [`98235bb`](https://github.com/PyModel/pythinker-code/commit/98235bbad6114629fc14a8b9c54e871900227032) Thanks [@elkaix](https://github.com/elkaix)! - Tower mode: mission titles must be printable ASCII, tower messages, findings, and reviews record the sender's token usage, and task cards show the mission id.

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - Click a transcript fold to open or close that block, and jump to the bottom when the transcript is scrolled up.

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - Choose a regular or fullscreen terminal layout with `tui_mode`.

- [#332](https://github.com/PyModel/pythinker-code/pull/332) [`031a7c2`](https://github.com/PyModel/pythinker-code/commit/031a7c2109015a2e9aadda698c1e4a248e0f9c65) Thanks [@elkaix](https://github.com/elkaix)! - File tools and git calls no longer follow a symlink out of the workspace, and project-local config waits for workspace trust.

## 1.3.0

### Minor Changes

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Delete sessions from the session picker: press Ctrl+X on a session, then y to confirm.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Drop the experimental flat entity message protocol and history API; session inspect returns to the transcript surface.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Add per-server deferred MCP tool disclosure so large tool lists stay hidden until selected.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Delete sessions with serialized cleanup so journal and live listeners finish before the session is removed, and broadcast a workspace-scoped deletion event.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Rebuild telemetry as a scope-bound layered context registry so session, agent, and turn fields flow into every event without a separate agent telemetry context service.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Add `-y, --yes` to `pythinker upgrade` (alias `pythinker update`) to skip the confirmation prompt and install the update directly.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Serve workspace @ file suggestions through the engine fs suggest API so the editor extension matches gateway search scoring.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Turn filesystem watch off by default. Set `[watch] enabled = true` or `PYTHINKER_CODE_WATCH=1` to attach watchers.

### Patch Changes

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Make the compaction attempt limit configurable with loop_control.compaction_max_attempts (default 5).

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Stop telling the model that the current working directory is always the project root.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Honor dynamically_loaded_tools from official model catalogs when building tool lists.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Preserve original MCP attachments that are omitted from model output, and let Read open those session attachment references.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Exclude time spent with the session closed from goal time budgets.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Rebaseline the terminal UI library native platform modules and mouse/search behavior.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Include the server token in the Remote Control Local UI link so it opens already signed in.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Remove the 24-hour limit on goal time budgets.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Skip the confirmation prompt for rm -rf commands that target only /tmp or /temp paths.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Track session-index freshness with a dirty journal so restarts reconcile only changed sessions instead of rescanning every mtime.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Deliver session approval and question events past agent filters, and stamp the requesting agent on the wire shape.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Session title generation no longer requires the experimental auto_session_title flag.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Allow steering messages to interrupt waits for background tasks.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Do not record a steer event when an unconsumed steer seeds the next turn after cancel.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Suppress background-task terminal notifications as soon as an agent starts closing, so teardown no longer wakes the model with late task settlements.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Tower mode (experimental, `PYTHINKER_CODE_EXPERIMENTAL_TOWER=1`): fix tower mode never starting when enabled through `[experimental] tower = true` in `config.toml` instead of the environment variable. When tower mode cannot be enabled, the error now names the actual blocker — the disabled experiment, a required restart, or the owning session. When another live session owns the workspace tower, the message also names the owning session's title alongside its id. /tower now also works in a directory that is not a git repository — it runs git init and commits what is there (an empty initial commit for empty directories).

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Tower mode reliability fixes across messaging, worktrees, and the review-to-merge gate.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Compress Remote Control tunnel responses with gzip.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Keep live turn ids above the wire-wide maximum and fold cold transcript rebuilds over the active branch chain.

- [#326](https://github.com/PyModel/pythinker-code/pull/326) [`68f861f`](https://github.com/PyModel/pythinker-code/commit/68f861fec73b635e4b566b5ada5440825ce7b21f) Thanks [@elkaix](https://github.com/elkaix)! - Warn at startup when a [models] entry in config.toml is missing the model field and cannot be used.

## 1.2.0

### Minor Changes

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Delete sessions from the session picker: press Ctrl+X on a session, then y to confirm.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Drop the experimental flat entity message protocol and history API; session inspect returns to the transcript surface.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Add per-server deferred MCP tool disclosure so large tool lists stay hidden until selected.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Delete sessions with serialized cleanup so journal and live listeners finish before the session is removed, and broadcast a workspace-scoped deletion event.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Rebuild telemetry as a scope-bound layered context registry so session, agent, and turn fields flow into every event without a separate agent telemetry context service.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Serve workspace @ file suggestions through the engine fs suggest API so the editor extension matches gateway search scoring.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Turn filesystem watch off by default. Set `[watch] enabled = true` or `PYTHINKER_CODE_WATCH=1` to attach watchers.

### Patch Changes

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Make the compaction attempt limit configurable with loop_control.compaction_max_attempts (default 5).

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Stop telling the model that the current working directory is always the project root.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Honor dynamically_loaded_tools from official model catalogs when building tool lists.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Preserve original MCP attachments that are omitted from model output, and let Read open those session attachment references.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Exclude time spent with the session closed from goal time budgets.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Rebaseline the terminal UI library native platform modules and mouse/search behavior.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Include the server token in the Remote Control Local UI link so it opens already signed in.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Remove the 24-hour limit on goal time budgets.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Skip the confirmation prompt for rm -rf commands that target only /tmp or /temp paths.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Track session-index freshness with a dirty journal so restarts reconcile only changed sessions instead of rescanning every mtime.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Deliver session approval and question events past agent filters, and stamp the requesting agent on the wire shape.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Session title generation no longer requires the experimental auto_session_title flag.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Allow steering messages to interrupt waits for background tasks.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Do not record a steer event when an unconsumed steer seeds the next turn after cancel.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Suppress background-task terminal notifications as soon as an agent starts closing, so teardown no longer wakes the model with late task settlements.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Tower mode (experimental, `PYTHINKER_CODE_EXPERIMENTAL_TOWER=1`): fix tower mode never starting when enabled through `[experimental] tower = true` in `config.toml` instead of the environment variable. When tower mode cannot be enabled, the error now names the actual blocker — the disabled experiment, a required restart, or the owning session. When another live session owns the workspace tower, the message also names the owning session's title alongside its id. /tower now also works in a directory that is not a git repository — it runs git init and commits what is there (an empty initial commit for empty directories).

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Tower mode reliability fixes across messaging, worktrees, and the review-to-merge gate.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Compress Remote Control tunnel responses with gzip.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Keep live turn ids above the wire-wide maximum and fold cold transcript rebuilds over the active branch chain.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Add `-y, --yes` to `pythinker upgrade` (alias `pythinker update`) to skip the confirmation prompt and install the update directly.

- [#323](https://github.com/PyModel/pythinker-code/pull/323) [`96d1a0c`](https://github.com/PyModel/pythinker-code/commit/96d1a0c7a0eccc7461b03bff14cf1ba4264db14e) Thanks [@elkaix](https://github.com/elkaix)! - Warn at startup when a [models] entry in config.toml is missing the model field and cannot be used.

## 1.1.0

### Minor Changes

- [#320](https://github.com/PyModel/pythinker-code/pull/320) [`9b6e561`](https://github.com/PyModel/pythinker-code/commit/9b6e561383b4836bb5a2b90a05fe923d7c8523ec) Thanks [@elkaix](https://github.com/elkaix)! - Add turn-level file history for Edit and Write. Clients can list a turn's file changes and read captured content through the session file-history API.

- [#320](https://github.com/PyModel/pythinker-code/pull/320) [`9b6e561`](https://github.com/PyModel/pythinker-code/commit/9b6e561383b4836bb5a2b90a05fe923d7c8523ec) Thanks [@elkaix](https://github.com/elkaix)! - Add an experimental NotifyUser tool that posts mid-turn updates in a TUI Updates panel. Enable it with PYTHINKER_CODE_EXPERIMENTAL_NOTIFY_USER=1, `[experimental] notify_user = true`, or `/experiments`.

- [#320](https://github.com/PyModel/pythinker-code/pull/320) [`9b6e561`](https://github.com/PyModel/pythinker-code/commit/9b6e561383b4836bb5a2b90a05fe923d7c8523ec) Thanks [@elkaix](https://github.com/elkaix)! - Read large files in pages with a character budget instead of a 1000-line or 100 KB cap. Set `[read] default_max_chars` and `[read] max_chars` in config.toml, or pass `max_chars` and `column_offset` on Read.

- [#320](https://github.com/PyModel/pythinker-code/pull/320) [`9b6e561`](https://github.com/PyModel/pythinker-code/commit/9b6e561383b4836bb5a2b90a05fe923d7c8523ec) Thanks [@elkaix](https://github.com/elkaix)! - Add an occasional session rating prompt above the editor. Turn it off with `disable_feedback_survey = true` in `tui.toml` or Settings → Feedback survey.

### Patch Changes

- [#320](https://github.com/PyModel/pythinker-code/pull/320) [`9b6e561`](https://github.com/PyModel/pythinker-code/commit/9b6e561383b4836bb5a2b90a05fe923d7c8523ec) Thanks [@elkaix](https://github.com/elkaix)! - Point compacted conversation notes at the on-disk event log so later turns can recover exact outputs.

- [#320](https://github.com/PyModel/pythinker-code/pull/320) [`9b6e561`](https://github.com/PyModel/pythinker-code/commit/9b6e561383b4836bb5a2b90a05fe923d7c8523ec) Thanks [@elkaix](https://github.com/elkaix)! - After context compaction, keep a short continue-work instruction as the latest user message.

- [#320](https://github.com/PyModel/pythinker-code/pull/320) [`9b6e561`](https://github.com/PyModel/pythinker-code/commit/9b6e561383b4836bb5a2b90a05fe923d7c8523ec) Thanks [@elkaix](https://github.com/elkaix)! - Keep print-mode shutdown from skipping journal flush, and keep truncated forks from dropping later work in the retained turn.

- [#320](https://github.com/PyModel/pythinker-code/pull/320) [`9b6e561`](https://github.com/PyModel/pythinker-code/commit/9b6e561383b4836bb5a2b90a05fe923d7c8523ec) Thanks [@elkaix](https://github.com/elkaix)! - Keep print-mode session journals complete when the process exits or receives a termination signal.

## 1.0.1

### Patch Changes

- [#318](https://github.com/PyModel/pythinker-code/pull/318) [`e09e9c1`](https://github.com/PyModel/pythinker-code/commit/e09e9c15c4e52ea9cae046d32787738097db42a4) Thanks [@elkaix](https://github.com/elkaix)! - Wait for the npm tarball to become downloadable before updating the Homebrew formula.

## 1.0.0

### Major Changes

- [#306](https://github.com/PyModel/pythinker-code/pull/306) [`39b50b5`](https://github.com/PyModel/pythinker-code/commit/39b50b5407ce060518b958f44b0ba62509cb028d) Thanks [@elkaix](https://github.com/elkaix)! - Remote Control is always available — `pythinker rc`, `pythinker web --remote-control` and `/remote-control` no longer need an experimental flag. Session indexing and global search move to the new `[database]` section: set `PYTHINKER_CODE_PERSISTENCE_MINIDB_READMODEL` (was `PYTHINKER_CODE_EXPERIMENTAL_PERSISTENCE_MINIDB_READMODEL`) and `PYTHINKER_CODE_SEARCH_WORKER` (was `PYTHINKER_CODE_EXPERIMENTAL_SEARCH_WORKER`), or `[database] base` and `[database] search` in `config.toml`.

- [#306](https://github.com/PyModel/pythinker-code/pull/306) [`39b50b5`](https://github.com/PyModel/pythinker-code/commit/39b50b5407ce060518b958f44b0ba62509cb028d) Thanks [@elkaix](https://github.com/elkaix)! - The subagent model pool is always available. Remove `PYTHINKER_CODE_EXPERIMENTAL_SECONDARY_MODEL` from your environment — it no longer does anything, and `[secondary_model]` takes effect with no opt-in.

- [#306](https://github.com/PyModel/pythinker-code/pull/306) [`39b50b5`](https://github.com/PyModel/pythinker-code/commit/39b50b5407ce060518b958f44b0ba62509cb028d) Thanks [@elkaix](https://github.com/elkaix)! - Remove the `${now}` variable from custom system prompt templates. Delete `${now}` from your `SYSTEM.md` and agent files — the agent still receives the current date.

### Minor Changes

- [#309](https://github.com/PyModel/pythinker-code/pull/309) [`3c21d16`](https://github.com/PyModel/pythinker-code/commit/3c21d16ce2b20cd825a52022f6935f62f74ed7de) Thanks [@elkaix](https://github.com/elkaix)! - Add the `PYTHINKER_CODE_PERMISSION_MODE_REMINDER` environment variable: set it to a false value or an empty value to stop injecting the auto permission-mode reminders into the model context.

- [#306](https://github.com/PyModel/pythinker-code/pull/306) [`39b50b5`](https://github.com/PyModel/pythinker-code/commit/39b50b5407ce060518b958f44b0ba62509cb028d) Thanks [@elkaix](https://github.com/elkaix)! - The server can now start and stop Remote Control while it runs, through `GET` and `POST /api/v1/remote-control`.

### Patch Changes

- [#308](https://github.com/PyModel/pythinker-code/pull/308) [`ec99d66`](https://github.com/PyModel/pythinker-code/commit/ec99d664c95b4e803f6845184420063068a3f47a) Thanks [@elkaix](https://github.com/elkaix)! - Deliver background question answers to the agent directly instead of via a saved output file.

- [#308](https://github.com/PyModel/pythinker-code/pull/308) [`ec99d66`](https://github.com/PyModel/pythinker-code/commit/ec99d664c95b4e803f6845184420063068a3f47a) Thanks [@elkaix](https://github.com/elkaix)! - Fix background questions being cancelled as soon as the agent finishes its turn.

- [#313](https://github.com/PyModel/pythinker-code/pull/313) [`09d69fe`](https://github.com/PyModel/pythinker-code/commit/09d69fec95709d7bcda8872aab7adc5714510f16) Thanks [@elkholy90](https://github.com/elkholy90)! - Collapsed tool cards now show a short outcome row and a width-aware header.

- [#307](https://github.com/PyModel/pythinker-code/pull/307) [`49548fb`](https://github.com/PyModel/pythinker-code/commit/49548fb1f1949f787887c198df0fae5d19abfc46) Thanks [@elkaix](https://github.com/elkaix)! - Exclude time spent with the session closed from goal time budgets.

- [#307](https://github.com/PyModel/pythinker-code/pull/307) [`49548fb`](https://github.com/PyModel/pythinker-code/commit/49548fb1f1949f787887c198df0fae5d19abfc46) Thanks [@elkaix](https://github.com/elkaix)! - Preserve image and video filenames in session history.

- [#307](https://github.com/PyModel/pythinker-code/pull/307) [`49548fb`](https://github.com/PyModel/pythinker-code/commit/49548fb1f1949f787887c198df0fae5d19abfc46) Thanks [@elkaix](https://github.com/elkaix)! - Fix print mode (`pythinker -p`) ignoring the `PYTHINKER_DISABLE_TELEMETRY` environment variable.

- [#306](https://github.com/PyModel/pythinker-code/pull/306) [`39b50b5`](https://github.com/PyModel/pythinker-code/commit/39b50b5407ce060518b958f44b0ba62509cb028d) Thanks [@elkaix](https://github.com/elkaix)! - The Remote Control banner's Local UI link now carries the server token, so it opens without a second sign-in.

- [#306](https://github.com/PyModel/pythinker-code/pull/306) [`39b50b5`](https://github.com/PyModel/pythinker-code/commit/39b50b5407ce060518b958f44b0ba62509cb028d) Thanks [@elkaix](https://github.com/elkaix)! - Remote Control now gzips text, JSON, JavaScript, XML and SVG responses over the tunnel.

- [#307](https://github.com/PyModel/pythinker-code/pull/307) [`49548fb`](https://github.com/PyModel/pythinker-code/commit/49548fb1f1949f787887c198df0fae5d19abfc46) Thanks [@elkaix](https://github.com/elkaix)! - Remove the 24-hour limit on goal time budgets.

- [#315](https://github.com/PyModel/pythinker-code/pull/315) [`a7666f8`](https://github.com/PyModel/pythinker-code/commit/a7666f83781cfe681eef692d33cf9605c8bfb8c3) Thanks [@elkholy90](https://github.com/elkholy90)! - Skip the confirmation prompt for rm -rf commands that target only /tmp or /temp paths.

- [#306](https://github.com/PyModel/pythinker-code/pull/306) [`39b50b5`](https://github.com/PyModel/pythinker-code/commit/39b50b5407ce060518b958f44b0ba62509cb028d) Thanks [@elkaix](https://github.com/elkaix)! - Global search now rebuilds its index instead of staying broken when the stored data is corrupt or a write keeps failing.

- [#306](https://github.com/PyModel/pythinker-code/pull/306) [`39b50b5`](https://github.com/PyModel/pythinker-code/commit/39b50b5407ce060518b958f44b0ba62509cb028d) Thanks [@elkaix](https://github.com/elkaix)! - A background task that finishes after its agent is closed no longer emits stray task events.

- [#307](https://github.com/PyModel/pythinker-code/pull/307) [`49548fb`](https://github.com/PyModel/pythinker-code/commit/49548fb1f1949f787887c198df0fae5d19abfc46) Thanks [@elkaix](https://github.com/elkaix)! - Add `-y, --yes` to `pythinker upgrade` (alias `pythinker update`) to skip the confirmation prompt and install the update directly.

- [#317](https://github.com/PyModel/pythinker-code/pull/317) [`8b30377`](https://github.com/PyModel/pythinker-code/commit/8b3037780fbd5aa7665eb2e478974f9c5fb53b29) Thanks [@elkaix](https://github.com/elkaix)! - Add a working directory guide arrow to empty conversations and update the agent thinking indicator to a matrix spinner.

## 0.12.0

### Minor Changes

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Side questions started with /btw can call the read-only tools Read, Grep and Glob.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Delete a session from the session picker with Ctrl+X.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Glob accepts `offset` and `head_limit` to page through matching paths, and `head_limit: 0` returns every match.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Tower missions take a `context` field that carries your own words verbatim to the worker and the reviewer, and tower spawns honour the configured subagent timeout.

### Patch Changes

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Keep an MCP tool's structured result alongside its text and media output.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Refresh configuration warnings after a settings change instead of keeping them until the next restart.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - The subagent model list now names the model `primary` is bound to and states that pool entries do not inherit your thinking level.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Accept `0` from the subagent timeout environment variable to disable the timeout, matching the config file.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Show each background agent's model in the /tasks list.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Update the TOML parser to a version that is not affected by a denial-of-service advisory.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Require at least one task on a tower build mission; read-only survey missions still need none.

- [#303](https://github.com/PyModel/pythinker-code/pull/303) [`7ec4ad7`](https://github.com/PyModel/pythinker-code/commit/7ec4ad730495f284137e8b861e6e568fd2addf0c) Thanks [@elkaix](https://github.com/elkaix)! - Warn when a `[models]` entry has no `model` field, including when an unquoted dotted alias parsed as a nested table.

## 0.11.0

### Minor Changes

- [#299](https://github.com/PyModel/pythinker-code/pull/299) [`62ae31b`](https://github.com/PyModel/pythinker-code/commit/62ae31bfd46506eda917ba649c7ae1bf273e7bbf) Thanks [@elkaix](https://github.com/elkaix)! - Config changes now refresh the model picker and setup screen live, a dead default model is repaired in your config.toml to the best available model with a notice, and provider configuration errors fail fast instead of retrying for minutes.

- [#300](https://github.com/PyModel/pythinker-code/pull/300) [`ae36917`](https://github.com/PyModel/pythinker-code/commit/ae36917cfa1cb1c52228dd4086e95dd3b6f1387d) Thanks [@elkaix](https://github.com/elkaix)! - The model you pick in the model picker is now remembered and restored when your default model becomes unavailable, and equally capable models now prefer the newer version.

- [#298](https://github.com/PyModel/pythinker-code/pull/298) [`0f522b8`](https://github.com/PyModel/pythinker-code/commit/0f522b86991a70d2472f03842048c001c8ec294d) Thanks [@elkaix](https://github.com/elkaix)! - Refresh the skill catalog automatically when user-level skills are created, changed, or deleted while Pythinker Code is running.

### Patch Changes

- [#298](https://github.com/PyModel/pythinker-code/pull/298) [`0f522b8`](https://github.com/PyModel/pythinker-code/commit/0f522b86991a70d2472f03842048c001c8ec294d) Thanks [@elkaix](https://github.com/elkaix)! - Fix a crash when a model config entry lacks its model name.

- [#298](https://github.com/PyModel/pythinker-code/pull/298) [`0f522b8`](https://github.com/PyModel/pythinker-code/commit/0f522b86991a70d2472f03842048c001c8ec294d) Thanks [@elkaix](https://github.com/elkaix)! - Add environment variable overrides for the background Bash task timeout and the print-mode background policy.

- [#298](https://github.com/PyModel/pythinker-code/pull/298) [`0f522b8`](https://github.com/PyModel/pythinker-code/commit/0f522b86991a70d2472f03842048c001c8ec294d) Thanks [@elkaix](https://github.com/elkaix)! - Fix slow resume replay for sessions with many cron turns.

- [#298](https://github.com/PyModel/pythinker-code/pull/298) [`0f522b8`](https://github.com/PyModel/pythinker-code/commit/0f522b86991a70d2472f03842048c001c8ec294d) Thanks [@elkaix](https://github.com/elkaix)! - Fix recent sessions missing from the session list when the sessions folder contains stray files.

- [#298](https://github.com/PyModel/pythinker-code/pull/298) [`0f522b8`](https://github.com/PyModel/pythinker-code/commit/0f522b86991a70d2472f03842048c001c8ec294d) Thanks [@elkaix](https://github.com/elkaix)! - Warn in print mode when an untrusted folder skips project-level MCP servers. Workspace trust info now reports project servers that override same-named user entries as trust-gated.

## 0.10.2

### Patch Changes

- [#296](https://github.com/PyModel/pythinker-code/pull/296) [`84a49b2`](https://github.com/PyModel/pythinker-code/commit/84a49b20dc1d49493758c4a11042d5dde57e96e2) Thanks [@elkaix](https://github.com/elkaix)! - Resuming a subagent by its agent id works again after the session is reopened in a new process.

- [#296](https://github.com/PyModel/pythinker-code/pull/296) [`84a49b2`](https://github.com/PyModel/pythinker-code/commit/84a49b20dc1d49493758c4a11042d5dde57e96e2) Thanks [@elkaix](https://github.com/elkaix)! - Include the bound model in telemetry event context.

- [#296](https://github.com/PyModel/pythinker-code/pull/296) [`84a49b2`](https://github.com/PyModel/pythinker-code/commit/84a49b20dc1d49493758c4a11042d5dde57e96e2) Thanks [@elkaix](https://github.com/elkaix)! - Open the browser on localhost instead of the wildcard bind address when auto-opening the web UI.

## 0.10.1

### Patch Changes

- [#295](https://github.com/PyModel/pythinker-code/pull/295) [`481db17`](https://github.com/PyModel/pythinker-code/commit/481db1722fffb27648d73b832098a71f6c67739b) Thanks [@elkaix](https://github.com/elkaix)! - Enable automatic updates by default for native CLI installations.

## 0.10.0

### Minor Changes

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Add OAuth sign-in for Kimi For Coding and MiniMax (global and China) to the login flow.

### Patch Changes

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Keep the stored refresh token when a provider refresh response omits a replacement.

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Stop blocking dangerous Bash commands in Never Ask mode.

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Prevent concurrent sessions from overwriting each other's refreshed sign-in tokens.

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Bound OAuth refresh requests with a timeout and reject tokens that arrive after expiry.

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Send OpenCode Go requests with a per-conversation session header.

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Rename the permission modes to Always Ask, Ask When Needed, and Never Ask, and open the mode list for /yolo and /auto.

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Default the workspace trust prompt to Trust this folder and require Enter to confirm.

- [#291](https://github.com/PyModel/pythinker-code/pull/291) [`54ac427`](https://github.com/PyModel/pythinker-code/commit/54ac427c3798840cf8165ff98eb39d558c37dca4) Thanks [@elkaix](https://github.com/elkaix)! - Fix OpenAI Codex sign-in on Windows and show the complete sign-in link when automatic login fails.

## 0.9.3

### Patch Changes

- [#290](https://github.com/PyModel/pythinker-code/pull/290) [`7acd42a`](https://github.com/PyModel/pythinker-code/commit/7acd42a5839c5f70e65a9ad4127673dddd7ec8e8) Thanks [@elkaix](https://github.com/elkaix)! - Write files atomically so an interrupted write leaves the previous content intact.

- [#290](https://github.com/PyModel/pythinker-code/pull/290) [`7acd42a`](https://github.com/PyModel/pythinker-code/commit/7acd42a5839c5f70e65a9ad4127673dddd7ec8e8) Thanks [@elkaix](https://github.com/elkaix)! - Allow cancelling a prompt while it is still starting.

- [#290](https://github.com/PyModel/pythinker-code/pull/290) [`7acd42a`](https://github.com/PyModel/pythinker-code/commit/7acd42a5839c5f70e65a9ad4127673dddd7ec8e8) Thanks [@elkaix](https://github.com/elkaix)! - Fix DSML and Hermes tool calls in streamed responses being dropped, split, or mistaken for quoted documentation depending on how the response was chunked.

- [#288](https://github.com/PyModel/pythinker-code/pull/288) [`b12dfa1`](https://github.com/PyModel/pythinker-code/commit/b12dfa14c5c22669f467ae563e39d53c61686c72) Thanks [@elkaix](https://github.com/elkaix)! - Fix unparsed DSML tool call markup leaked into model text responses.

- [#290](https://github.com/PyModel/pythinker-code/pull/290) [`7acd42a`](https://github.com/PyModel/pythinker-code/commit/7acd42a5839c5f70e65a9ad4127673dddd7ec8e8) Thanks [@elkaix](https://github.com/elkaix)! - Block file reads and writes that reach a sensitive file through a symlink alias.

- [#290](https://github.com/PyModel/pythinker-code/pull/290) [`7acd42a`](https://github.com/PyModel/pythinker-code/commit/7acd42a5839c5f70e65a9ad4127673dddd7ec8e8) Thanks [@elkaix](https://github.com/elkaix)! - Report each subagent run's own token usage instead of the agent's lifetime total.

- [#290](https://github.com/PyModel/pythinker-code/pull/290) [`7acd42a`](https://github.com/PyModel/pythinker-code/commit/7acd42a5839c5f70e65a9ad4127673dddd7ec8e8) Thanks [@elkaix](https://github.com/elkaix)! - Keep a cancelled tool that ignores the stop signal from overlapping with the next tool on the same file.

- [#290](https://github.com/PyModel/pythinker-code/pull/290) [`7acd42a`](https://github.com/PyModel/pythinker-code/commit/7acd42a5839c5f70e65a9ad4127673dddd7ec8e8) Thanks [@elkaix](https://github.com/elkaix)! - Stop downloading a web page as soon as it exceeds the size limit instead of buffering it first.

## 0.9.2

### Patch Changes

- [#286](https://github.com/PyModel/pythinker-code/pull/286) [`08b2be6`](https://github.com/PyModel/pythinker-code/commit/08b2be61427245bfb8c078fd73a1da68c14f13d2) Thanks [@elkaix](https://github.com/elkaix)! - Fix deleting a provider in the web and desktop settings: the provider and its models now disappear from the model picker, a failed delete shows an error, and a background catalog refresh no longer brings a deleted provider back.

- [#285](https://github.com/PyModel/pythinker-code/pull/285) [`3b6d4d0`](https://github.com/PyModel/pythinker-code/commit/3b6d4d0dc424b550381c2926ee6c5b30bb1b1797) Thanks [@elkaix](https://github.com/elkaix)! - Restore `pythinker update` and `pythinker upgrade`: version checks read code.pythinker.com again and native installs download the release archive from GitHub.

## 0.9.1

### Patch Changes

- [#282](https://github.com/PyModel/pythinker-code/pull/282) [`6b15308`](https://github.com/PyModel/pythinker-code/commit/6b1530866e965455b7a565fedca39e793b1e5792) Thanks [@elkaix](https://github.com/elkaix)! - Show the sidebar update icon fully instead of a clipped half circle, and slightly shrink the sidebar logo.

## 0.9.0

### Minor Changes

- [#280](https://github.com/PyModel/pythinker-code/pull/280) [`ecdde9d`](https://github.com/PyModel/pythinker-code/commit/ecdde9d954ed2edc4c30220fd8b623682eb0f69b) Thanks [@elkaix](https://github.com/elkaix)! - Redesign the Providers settings: each provider shows its own config first with models in a collapsible section, and a delete icon sits next to every provider.

### Patch Changes

- [#280](https://github.com/PyModel/pythinker-code/pull/280) [`ecdde9d`](https://github.com/PyModel/pythinker-code/commit/ecdde9d954ed2edc4c30220fd8b623682eb0f69b) Thanks [@elkaix](https://github.com/elkaix)! - Allow the Bash tool to run with a working directory outside the workspace roots.

- [#280](https://github.com/PyModel/pythinker-code/pull/280) [`ecdde9d`](https://github.com/PyModel/pythinker-code/commit/ecdde9d954ed2edc4c30220fd8b623682eb0f69b) Thanks [@elkaix](https://github.com/elkaix)! - Handle heredocs when scanning Bash commands so quoted heredoc content no longer forces extra approval prompts.

- [#280](https://github.com/PyModel/pythinker-code/pull/280) [`ecdde9d`](https://github.com/PyModel/pythinker-code/commit/ecdde9d954ed2edc4c30220fd8b623682eb0f69b) Thanks [@elkaix](https://github.com/elkaix)! - Keep the gateway server running after an unexpected error instead of exiting the process.

- [#280](https://github.com/PyModel/pythinker-code/pull/280) [`ecdde9d`](https://github.com/PyModel/pythinker-code/commit/ecdde9d954ed2edc4c30220fd8b623682eb0f69b) Thanks [@elkaix](https://github.com/elkaix)! - Fetch the current event position with session details so clients resume without replaying past events.

## 0.8.0

### Minor Changes

- [#278](https://github.com/PyModel/pythinker-code/pull/278) [`77c1128`](https://github.com/PyModel/pythinker-code/commit/77c1128564b1a4c117eff8331402d37a4245553e) Thanks [@elkaix](https://github.com/elkaix)! - Add an option to permanently delete a session from the sidebar menu.

## 0.7.0

### Minor Changes

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - The pythinker acp subcommand no longer honors PYTHINKER_CODE_LEGACY_FLAG; it always runs on the default agent engine.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Add the pythinker session list subcommand to list saved sessions. Run pythinker session list --all --json for machine-readable output.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Enter tower mode with /tower <base-branch> to pick the base branch yourself, and see when a tower worker dies in the status view.

### Patch Changes

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Re-remind the model about subdirectory AGENTS.md files after context compaction.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Compact the Discussion exchange: reasoning shows its first two sentences with a Show reasoning toggle, tool calls collapse to one summary line, and the Fusion answer streams as text instead of its raw JSON envelope. Take now loads an answer into the composer to edit, while Build from Fusion sends it as the implementation brief at once.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Fix the transcript not scrolling up after a Discussion finishes, and show "Discussion" on the composer model pill while a Discussion is armed or running.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Forking a session no longer loads the whole session first, so large sessions fork in well under a second.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - An explicit [experimental] entry in config.toml now takes precedence over PYTHINKER_CODE_EXPERIMENTAL_FLAG.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Fix git status parsing for file paths that contain non-ASCII characters.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Fix sessions failing to start when the subagent model pool in config.toml is incomplete.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Shorten the default system prompt.

- [#275](https://github.com/PyModel/pythinker-code/pull/275) [`27393b3`](https://github.com/PyModel/pythinker-code/commit/27393b3a3fdcc0d8ac58f4e8912ee97822365799) Thanks [@elkaix](https://github.com/elkaix)! - Interrupted steps keep their reason after a session is reloaded.

## 0.6.1

### Patch Changes

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Add OpenAI Responses support to the Pythinker provider.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Enable configured secondary-model routing by default.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Place action and stopped notices above the composer.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Add per-role thinking effort controls and preserve saved model pairs in Discussion.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Preserve usable Discussion responses across transient provider and workflow failures.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Align Dynamic Workflow status dots with their subagent row titles.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Keep active and undone turns aligned after session reloads.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Ask before dangerous shell commands in interactive modes and block them in Auto mode.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Preserve comments and formatting when Pythinker updates config.toml.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Preserve staged, unstaged, and untracked workspace changes when Tower agents start and merge work.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Show agreement, differences, and uncertainty in completed Discussion results.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Rename Expert Talk to Discussion and keep `/expert-talk` and `/expert-opinion` as command aliases.

- [#273](https://github.com/PyModel/pythinker-code/pull/273) [`65f31a8`](https://github.com/PyModel/pythinker-code/commit/65f31a8cc59b90d6182a82e07c82098bf7b308fe) Thanks [@elkaix](https://github.com/elkaix)! - Stream live model reasoning in Discussion exchanges.

## 0.6.0

### Minor Changes

- [#265](https://github.com/PyModel/pythinker-code/pull/265) [`8ac20f0`](https://github.com/PyModel/pythinker-code/commit/8ac20f0b34039824770b83b15b825939e717c661) Thanks [@elkaix](https://github.com/elkaix)! - Add experimental Expert Talk for automatic two-model analysis, reciprocal review, and fused answers.

- [#263](https://github.com/PyModel/pythinker-code/pull/263) [`7563f66`](https://github.com/PyModel/pythinker-code/commit/7563f668ac6910a7253d93351e823940091ac07c) Thanks [@elkaix](https://github.com/elkaix)! - Add a sidebar Explorer for browsing and opening workspace files.

### Patch Changes

- [#263](https://github.com/PyModel/pythinker-code/pull/263) [`7563f66`](https://github.com/PyModel/pythinker-code/commit/7563f668ac6910a7253d93351e823940091ac07c) Thanks [@elkaix](https://github.com/elkaix)! - Make `pythinker doctor` validate `config.toml` with the current schema in every engine mode.

- [#261](https://github.com/PyModel/pythinker-code/pull/261) [`e6cb84e`](https://github.com/PyModel/pythinker-code/commit/e6cb84e8855a9722850e59e0469684b8237415fc) Thanks [@elkaix](https://github.com/elkaix)! - Use a stable dot in the tab title while the agent is running.

- [#261](https://github.com/PyModel/pythinker-code/pull/261) [`e6cb84e`](https://github.com/PyModel/pythinker-code/commit/e6cb84e8855a9722850e59e0469684b8237415fc) Thanks [@elkaix](https://github.com/elkaix)! - Keep task output previews responsive for large logs and valid at UTF-8 byte boundaries.

- [#265](https://github.com/PyModel/pythinker-code/pull/265) [`8ac20f0`](https://github.com/PyModel/pythinker-code/commit/8ac20f0b34039824770b83b15b825939e717c661) Thanks [@elkaix](https://github.com/elkaix)! - Update the terminal interface colors, transcript hierarchy, welcome panel, and workflow progress states.

- [#265](https://github.com/PyModel/pythinker-code/pull/265) [`8ac20f0`](https://github.com/PyModel/pythinker-code/commit/8ac20f0b34039824770b83b15b825939e717c661) Thanks [@elkaix](https://github.com/elkaix)! - Use a refreshed New Chat icon across desktop and mobile navigation.

## 0.5.0

### Minor Changes

- [#250](https://github.com/PyModel/pythinker-code/pull/250) [`5a71940`](https://github.com/PyModel/pythinker-code/commit/5a71940f4ef3265c6f2f050b38644f02e274c5af) Thanks [@elkaix](https://github.com/elkaix)! - Download desktop updates from the sidebar pill with inline progress, move the panel toggle to the header's right edge, and reuse the update icon in Settings.

### Patch Changes

- [#246](https://github.com/PyModel/pythinker-code/pull/246) [`d72066a`](https://github.com/PyModel/pythinker-code/commit/d72066ae562c456e6d511e8ddd3e00da8fe6afae) Thanks [@elkaix](https://github.com/elkaix)! - Align tool-call icons and completion indicators with their labels in web conversations.

- [#250](https://github.com/PyModel/pythinker-code/pull/250) [`5a71940`](https://github.com/PyModel/pythinker-code/commit/5a71940f4ef3265c6f2f050b38644f02e274c5af) Thanks [@elkaix](https://github.com/elkaix)! - Animate tool icons on hover and while the agent works.

- [#246](https://github.com/PyModel/pythinker-code/pull/246) [`d72066a`](https://github.com/PyModel/pythinker-code/commit/d72066ae562c456e6d511e8ddd3e00da8fe6afae) Thanks [@elkaix](https://github.com/elkaix)! - Brand the macOS installer with the Pythinker Code drag-to-Applications layout.

- [#250](https://github.com/PyModel/pythinker-code/pull/250) [`5a71940`](https://github.com/PyModel/pythinker-code/commit/5a71940f4ef3265c6f2f050b38644f02e274c5af) Thanks [@elkaix](https://github.com/elkaix)! - Copy only the assistant's final answer from the web message copy button, not the interim progress lines.

- [#246](https://github.com/PyModel/pythinker-code/pull/246) [`d72066a`](https://github.com/PyModel/pythinker-code/commit/d72066ae562c456e6d511e8ddd3e00da8fe6afae) Thanks [@elkaix](https://github.com/elkaix)! - Fix Dynamic Workflow subagent selection, recovery, and progress reporting during partial failures.

- [#245](https://github.com/PyModel/pythinker-code/pull/245) [`99e728d`](https://github.com/PyModel/pythinker-code/commit/99e728dbbecb366b7b89647e9c7d88a7e43d385b) Thanks [@elkaix](https://github.com/elkaix)! - Reduce interface slowdowns during long conversations with many background tasks and show a static running marker in the browser tab title.

- [#246](https://github.com/PyModel/pythinker-code/pull/246) [`d72066a`](https://github.com/PyModel/pythinker-code/commit/d72066ae562c456e6d511e8ddd3e00da8fe6afae) Thanks [@elkaix](https://github.com/elkaix)! - Fix models and providers briefly disappearing when an external editor saves the configuration.

- [#249](https://github.com/PyModel/pythinker-code/pull/249) [`622dbe9`](https://github.com/PyModel/pythinker-code/commit/622dbe9d0a4104687672380913d92a06bf7d2650) Thanks [@elkaix](https://github.com/elkaix)! - Prevent cron ticks from continuing after an agent shuts down.

- [#246](https://github.com/PyModel/pythinker-code/pull/246) [`d72066a`](https://github.com/PyModel/pythinker-code/commit/d72066ae562c456e6d511e8ddd3e00da8fe6afae) Thanks [@elkaix](https://github.com/elkaix)! - Use the login shell's executable order for tools started by the desktop app.

- [#249](https://github.com/PyModel/pythinker-code/pull/249) [`622dbe9`](https://github.com/PyModel/pythinker-code/commit/622dbe9d0a4104687672380913d92a06bf7d2650) Thanks [@elkaix](https://github.com/elkaix)! - Use the Unicode ellipsis in terminal status and truncation text.

## 0.4.0

### Minor Changes

- [#243](https://github.com/PyModel/pythinker-code/pull/243) [`d389e4d`](https://github.com/PyModel/pythinker-code/commit/d389e4d800902a99a8732ff918f594585ec48242) Thanks [@elkaix](https://github.com/elkaix)! - The desktop app ships the updated web workspace: the Dynamic Workflow card with per-subagent routing details, Subagent Model Routing settings, attachment previews, panel tabs, message folding, and session permission controls.

- [#239](https://github.com/PyModel/pythinker-code/pull/239) [`fdaf83d`](https://github.com/PyModel/pythinker-code/commit/fdaf83d1c19e25acac740054d2226d66db7e8133) Thanks [@elkaix](https://github.com/elkaix)! - The Dynamic Workflow card shows each subagent's profile, model, thinking effort, elapsed time, and routing source, groups rows by phase with failures first, and notes when running subagents were created under an earlier routing.

- [#241](https://github.com/PyModel/pythinker-code/pull/241) [`b891de7`](https://github.com/PyModel/pythinker-code/commit/b891de704e0c484070d61d1b9ffe4b199a1c658b) Thanks [@elkaix](https://github.com/elkaix)! - AgentDynamicWorkflow accepts a `tasks` list where each entry sets its own subagent type, model, and thinking effort. Pass `tasks` instead of `items`, with optional `defaults.subagent_type`.

- [#235](https://github.com/PyModel/pythinker-code/pull/235) [`03d9835`](https://github.com/PyModel/pythinker-code/commit/03d98350ccaa9caae1a286f95870ecb760249e79) Thanks [@elkaix](https://github.com/elkaix)! - The Lab settings show when an experimental flag is controlled by the environment and when the saved setting is overridden.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Attach files from server-local paths in Web prompts.

- [#240](https://github.com/PyModel/pythinker-code/pull/240) [`55d12a2`](https://github.com/PyModel/pythinker-code/commit/55d12a2cde76f2c034666a08378a329dd4c85074) Thanks [@elkaix](https://github.com/elkaix)! - Settings gains a Subagent Model Routing control with Inherit, Default, Pool, and Force modes and shows the saved policy next to the routing that currently applies.

- [#236](https://github.com/PyModel/pythinker-code/pull/236) [`faeb195`](https://github.com/PyModel/pythinker-code/commit/faeb1954b267a1a817926d61ace38db5e55e0738) Thanks [@elkaix](https://github.com/elkaix)! - Add a subagent model policy setting with inherit, default, pool, and force modes that rejects models that are not configured.

- [#237](https://github.com/PyModel/pythinker-code/pull/237) [`a60a427`](https://github.com/PyModel/pythinker-code/commit/a60a427f447a3ff36e0af59a5b7bba2344f1a7ef) Thanks [@elkaix](https://github.com/elkaix)! - Subagent tasks and Dynamic Workflow results now record the profile, model, and routing source of each subagent, and a resumed subagent keeps the binding it was created with.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Show file, folder, image, and video attachments as compact composer pills with media previews.

- [#238](https://github.com/PyModel/pythinker-code/pull/238) [`7b00f1f`](https://github.com/PyModel/pythinker-code/commit/7b00f1ff2dcc2aa2566eb1af9f4bb016ca8a5b97) Thanks [@elkaix](https://github.com/elkaix)! - Add word-wrap and line-number toggles to every code block and diff block in the web chat.

- [#238](https://github.com/PyModel/pythinker-code/pull/238) [`7b00f1f`](https://github.com/PyModel/pythinker-code/commit/7b00f1ff2dcc2aa2566eb1af9f4bb016ca8a5b97) Thanks [@elkaix](https://github.com/elkaix)! - Add a Message folding settings section that turns off auto-folded turns and the tool call summary row.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Open multiple detail views as tabs in the Web panel.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Add selected conversation or panel text to the composer as quoted context.

- [#238](https://github.com/PyModel/pythinker-code/pull/238) [`7b00f1f`](https://github.com/PyModel/pythinker-code/commit/7b00f1ff2dcc2aa2566eb1af9f4bb016ca8a5b97) Thanks [@elkaix](https://github.com/elkaix)! - Move a running Bash command or foreground subagent to the background from its row in the web chat.

### Patch Changes

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Remind the agent about unfinished background tasks when work continues in a later turn.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Redact service credentials and raw configuration from config API responses.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Accept MCP tool results that contain text content or structured content.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Refresh model authentication readiness after provider configuration changes.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Show the complete remote-control link after startup.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Keep configured secondary model aliases unchanged when provider catalogs refresh.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Warn before sending arguments to a slash command that does not accept them.

- [#234](https://github.com/PyModel/pythinker-code/pull/234) [`8959522`](https://github.com/PyModel/pythinker-code/commit/89595222c4e7fa8984ef597f888769ce7ef665d9) Thanks [@elkaix](https://github.com/elkaix)! - Subagent model settings no longer keep stale force or pool values after a change.

- [#232](https://github.com/PyModel/pythinker-code/pull/232) [`974da73`](https://github.com/PyModel/pythinker-code/commit/974da731db454a1f25e32e00a5b7d54db104c2c2) Thanks [@elkaix](https://github.com/elkaix)! - Keep the file preview close button in the top-right corner at every panel width, remove the unused download action, and stop the running-task indicator from overlapping a collapsed Task row title.

- [#238](https://github.com/PyModel/pythinker-code/pull/238) [`7b00f1f`](https://github.com/PyModel/pythinker-code/commit/7b00f1ff2dcc2aa2566eb1af9f4bb016ca8a5b97) Thanks [@elkaix](https://github.com/elkaix)! - Resize the web panels with the arrow keys, and show the description for a question's free-text answer.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Keep each Web session's permission mode separate when switching sessions.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Show the Web session list after its first workspace-group page loads.

- [#238](https://github.com/PyModel/pythinker-code/pull/238) [`7b00f1f`](https://github.com/PyModel/pythinker-code/commit/7b00f1ff2dcc2aa2566eb1af9f4bb016ca8a5b97) Thanks [@elkaix](https://github.com/elkaix)! - Show a subagent's originating prompt above its transcript, centre the transcript, and add a Back to bottom shortcut.

- [#231](https://github.com/PyModel/pythinker-code/pull/231) [`26cd4ac`](https://github.com/PyModel/pythinker-code/commit/26cd4ac1d07cd9e1ea0edc4b3c1e4ab025f5d2d9) Thanks [@elkaix](https://github.com/elkaix)! - Align the file-type icon with the text in Read and Edit tool rows.

- [#238](https://github.com/PyModel/pythinker-code/pull/238) [`7b00f1f`](https://github.com/PyModel/pythinker-code/commit/7b00f1ff2dcc2aa2566eb1af9f4bb016ca8a5b97) Thanks [@elkaix](https://github.com/elkaix)! - Recover from a crashed view instead of a blank screen, name a cancelled sign-in, keep the composer toolbar readable at very narrow widths, and stop the sidebar settings label from pushing the footer row.

- [#242](https://github.com/PyModel/pythinker-code/pull/242) [`254be65`](https://github.com/PyModel/pythinker-code/commit/254be65b4be89dcf6ca439ee8468d69472623fb7) Thanks [@elkaix](https://github.com/elkaix)! - Resolve renamed workspaces correctly after restarting the server.

## 0.3.9

### Patch Changes

- [#228](https://github.com/PyModel/pythinker-code/pull/228) [`62e2e75`](https://github.com/PyModel/pythinker-code/commit/62e2e7519eba322efef292e0e8e74b13fcdd1274) Thanks [@elkaix](https://github.com/elkaix)! - Lay out the update release notes as a readable list with the build reference as a footnote, and show when there is more to scroll.

- [#226](https://github.com/PyModel/pythinker-code/pull/226) [`e9ebda6`](https://github.com/PyModel/pythinker-code/commit/e9ebda62179656ebdac87a529e903ffaf0cdcdcd) Thanks [@elkaix](https://github.com/elkaix)! - Show the changelog for the new version in the update dialog instead of a build stamp with raw HTML tags.

## 0.3.8

### Patch Changes

- [#225](https://github.com/PyModel/pythinker-code/pull/225) [`f27686a`](https://github.com/PyModel/pythinker-code/commit/f27686ac14eb82b7b2a7773cf936269522479f6c) Thanks [@elkaix](https://github.com/elkaix)! - Install Windows updates in the background instead of opening the installer wizard, and report an update that did not take effect.

## 0.3.1

### Patch Changes

- [#190](https://github.com/PyModel/pythinker-code/pull/190) [`ddf4b88`](https://github.com/PyModel/pythinker-code/commit/ddf4b882e4dd8ea5c5198ebcae8704565708371d) Thanks [@elkaix](https://github.com/elkaix)! - Restore downloadable desktop releases for macOS and Windows.

## 0.3.0

### Minor Changes

- [#185](https://github.com/PyModel/pythinker-code/pull/185) [`283020c`](https://github.com/PyModel/pythinker-code/commit/283020c9138ec1a0fa809b3f4794d6a0e882ebd7) Thanks [@elkaix](https://github.com/elkaix)! - Add signed Beta and Nightly desktop update feeds.

## 0.2.1

### Patch Changes

- [#166](https://github.com/PyModel/pythinker-code/pull/166) [`5560aec`](https://github.com/PyModel/pythinker-code/commit/5560aec41997b522058fc2aeb8af2e29c6d8cc7a) Thanks [@elkaix](https://github.com/elkaix)! - Remove duplicate live activity and keep narrow subagent panel controls visible.

- [#166](https://github.com/PyModel/pythinker-code/pull/166) [`5560aec`](https://github.com/PyModel/pythinker-code/commit/5560aec41997b522058fc2aeb8af2e29c6d8cc7a) Thanks [@elkaix](https://github.com/elkaix)! - Show task outcome cards with subagent model and thinking-effort details in conversations.

## 0.2.0

### Minor Changes

- [#151](https://github.com/PyModel/pythinker-code/pull/151) [`535b2a9`](https://github.com/PyModel/pythinker-code/commit/535b2a94bfc0e614dfeda754da174db9b9a5378e) Thanks [@elkaix](https://github.com/elkaix)! - Say when a new version is found, while it downloads, and when a download fails, instead of only once it is ready to install.

- [#151](https://github.com/PyModel/pythinker-code/pull/151) [`535b2a9`](https://github.com/PyModel/pythinker-code/commit/535b2a94bfc0e614dfeda754da174db9b9a5378e) Thanks [@elkaix](https://github.com/elkaix)! - Give the Windows window its own title bar, so the window controls no longer sit on top of the conversation header and the window can be dragged again.

### Patch Changes

- [#151](https://github.com/PyModel/pythinker-code/pull/151) [`535b2a9`](https://github.com/PyModel/pythinker-code/commit/535b2a94bfc0e614dfeda754da174db9b9a5378e) Thanks [@elkaix](https://github.com/elkaix)! - Remove the "Internal testing only" tag.

## 0.1.6

### Patch Changes

- [#149](https://github.com/PyModel/pythinker-code/pull/149) [`45d1c0a`](https://github.com/PyModel/pythinker-code/commit/45d1c0a49c99cb67c67b4bfa4671d7ef0216865e) Thanks [@elkaix](https://github.com/elkaix)! - Stop a second, unnamed Pythinker icon appearing in the macOS Dock while the app runs.

- [#145](https://github.com/PyModel/pythinker-code/pull/145) [`a0c2705`](https://github.com/PyModel/pythinker-code/commit/a0c2705cf7be9d4d0680aa8f35982a30f7678baa) Thanks [@elkaix](https://github.com/elkaix)! - Stop the desktop app writing its server access token to the log.

## 0.1.3

### Patch Changes

- [#97](https://github.com/PyModel/pythinker-code/pull/97) [`7dd68cb`](https://github.com/PyModel/pythinker-code/commit/7dd68cba572576616dfca1730e79c5e650006508) - Make the workspace header, session timestamps, and the settings row legible in dark mode on the translucent desktop sidebar.

- [#97](https://github.com/PyModel/pythinker-code/pull/97) [`7dd68cb`](https://github.com/PyModel/pythinker-code/commit/7dd68cba572576616dfca1730e79c5e650006508) - Publish desktop releases to a dedicated update channel so update checks resolve a desktop build instead of an unrelated release, and fail the release when a packaged build carries no update feed.

- [#97](https://github.com/PyModel/pythinker-code/pull/97) [`7dd68cb`](https://github.com/PyModel/pythinker-code/commit/7dd68cba572576616dfca1730e79c5e650006508) - Pin the Host port so the desktop app reconnects to its own Host, and stop reporting builds that cannot self-update as update errors.

## 0.1.2

### Patch Changes

- [#82](https://github.com/PyModel/pythinker-code/pull/82) [`1cd8682`](https://github.com/PyModel/pythinker-code/commit/1cd868296da9507cbb28768f71b2611f5ad8a813) - Sign the Windows installer through Azure Artifact Signing when the signing environment is configured

- [#82](https://github.com/PyModel/pythinker-code/pull/82) [`1cd8682`](https://github.com/PyModel/pythinker-code/commit/1cd868296da9507cbb28768f71b2611f5ad8a813) - Render the Windows desktop window opaquely so the theme colours are not blended with the desktop wallpaper

## 0.1.1

### Patch Changes

- [#81](https://github.com/PyModel/pythinker-code/pull/81) [`8717330`](https://github.com/PyModel/pythinker-code/commit/8717330b22049faf1d45be97dfee814b5272a33b) - Bound the Windows process-tree kill so a stalled taskkill cannot freeze desktop shutdown

- [#81](https://github.com/PyModel/pythinker-code/pull/81) [`8717330`](https://github.com/PyModel/pythinker-code/commit/8717330b22049faf1d45be97dfee814b5272a33b) - Fix Windows runtime staging and skip empty signing credentials in the desktop release workflow

- [#81](https://github.com/PyModel/pythinker-code/pull/81) [`8717330`](https://github.com/PyModel/pythinker-code/commit/8717330b22049faf1d45be97dfee814b5272a33b) - Stage the desktop Host closure inside the workspace so pnpm deploy resolves the target on Windows

- [#81](https://github.com/PyModel/pythinker-code/pull/81) [`8717330`](https://github.com/PyModel/pythinker-code/commit/8717330b22049faf1d45be97dfee814b5272a33b) - Add the Windows NSIS installer target, release script, and release workflow job

- [#81](https://github.com/PyModel/pythinker-code/pull/81) [`8717330`](https://github.com/PyModel/pythinker-code/commit/8717330b22049faf1d45be97dfee814b5272a33b) - Fix Windows process-tree shutdown, packaged-runtime guards, and taskbar identity in the desktop app
