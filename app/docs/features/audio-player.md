# Audio player

**Purpose.** The game master starts, pauses and steers the saved [audio tracks](audio-tracks.md) from the bottom bar on every screen and reads which one is playing, so the game's music changes without leaving the screen the game is run from. The look of the bar and of the cut-off track name is on [UI](../ui.md), under "Bottom bar and audio library".

## How it works

A play button on a row of the Audio screen starts that track. The bottom bar then names it and steers it from any screen: play and pause, the previous and next track, the position line with its times, shuffle, repeat and volume. The next track of the library follows by itself. A playlist is started from the playlist button in the bar, from its page on the Audio screen or by the play button of one of its rows; it then plays its own tracks with its own start, shuffle and repeat settings. After a restart the player is as it was left, without sound.

## Data

The library of audio tracks and their files, read only. The player's state (volume, mute, shuffle, repeat, the loaded track, its position and the playlist in the bar) is one setting on this device and is not synced. Where each playlist stopped is kept with the playlist.

## Rules

| Rule | Why | Source |
| --- | --- | --- |
| A click on a row's play button on the Audio screen plays that track from its start, replacing what played; on the loaded track the row's button and the bar's play button pause and resume it; a click elsewhere on a row does not play it | The only list there is until playlists exist | proposed by Claude, accepted by Simon Schötz, 2026-12-26; `createAudioPlayer.test`, `AudioLibrary.test` |
| Playback goes on while the user changes screens and adventures, and while the Audio screen's search filters the loaded track out | — | Simon Schötz, 2026-12-26; hand test |
| While no playlist is in the bar, the play order is the whole library in the Audio screen's alphabetical order, ignoring the search; a track added while playing takes its alphabetical place, and deleting a track that is not loaded changes only the order | — | proposed by Claude, accepted by Simon Schötz, 2026-12-26; `sortTracks.test`, `createAudioPlayer.test` |
| When a track ends the next one plays; after the last one playback stops with that track loaded at 0:00, unless repeat is "all tracks" | Play then starts it again | Simon Schötz, 2026-12-26; `createAudioPlayer.test` |
| Next plays the following track of the play order; after the last one it plays the first when repeat is "all tracks", else playback stops as at a track's end. Previous goes back to the start of the track when more than 3 s were played, else to the previous track, and on the first track restarts it. Both keep the state: playing stays playing, paused stays paused at 0:00 | A press while paused should not make sound | Simon Schötz, 2026-12-26; `createAudioPlayer.test` |
| Shuffle plays every track once in random order before any repeats, and previous goes back through what was played; with repeat off playback stops when all have played, with "all tracks" a new round starts; a row picked after every track has played starts a new round holding it | — | Simon Schötz, 2026-12-26; `createAudioPlayer.test`, `getNextInOrder.test`, `recordPick.test` |
| Repeat cycles off, all tracks, this track; "this track" starts the track again when it ends, and next and previous still move | — | Simon Schötz, 2026-12-26; `createAudioPlayer.test` |
| The bar shows the played and the total time as `m:ss` (`h:mm:ss` from one hour) at every window width; a track whose length could not be read shows "–:––" until the player knows it | "I also miss the time (currently played time and max time)" | Simon Schötz, 2026-12-26; `getTimelineView.test`, `formatDuration.test` |
| A click on the position line jumps there at once; a drag moves the thumb and the played time while held and jumps on release; with keyboard focus the arrow keys move 5 s | — | Simon Schötz, 2026-12-26; `PlayerTimeline.test`, `getArrowSeek.test` |
| The volume button mutes and unmutes; a first-time volume is 100 %; the arrow keys on the focused slider move 5 % | — | Simon Schötz, 2026-12-26; `createAudioPlayer.test`, hand test |
| With no track loaded the name reads "No track playing", both times "–:––", and previous, play, next and the position line are disabled; shuffle, repeat and volume still work | The layout never jumps | Simon Schötz, 2026-12-26; `getTimelineView.test`, hand test |
| Renaming the loaded track updates the bar at once; an emptied name shows "Untitled Track" | — | Simon Schötz, 2026-12-26; `getNameView.test`, hand test |
| Deleting the loaded track stops playback and leaves nothing loaded; volume, mute, shuffle and repeat stay as they are | Music nobody chose must not start mid-game | Simon Schötz, 2026-12-26; `createAudioPlayer.test` |
| A track whose file cannot be played stops playback and stays loaded, and the name reads "Could not play `name`" in the warning colour and is announced to screen readers; nothing is skipped, and play tries that file again | Music nobody chose must not start mid-game | Simon Schötz, 2026-12-26; `createAudioPlayer.test`, `getNameView.test` |
| After a restart the last loaded track is in the bar, paused, within 5 s of the position it had, with volume, mute, shuffle and repeat as they were and the playlist it was in still in the bar; a track that no longer exists leaves nothing loaded, and the app never starts sound by itself | — | Simon Schötz, 2026-12-26; `useRememberedPlayback.test`, `createAudioPlayer.test`, hand test |
| Every control of the player is reachable with Tab and named for screen readers, its buttons with 32 px targets ("Previous track", "Play"/"Pause", "Next track", "Shuffle", "Repeat: off"/"all tracks"/"this track", "Mute"/"Unmute", "Position", "Volume"); the unplayed part of the position line stands at least 3:1 against the bar | "keep all" | proposed by Claude, accepted by Simon Schötz, 2026-12-26; hand test |
| There is no app-wide keyboard shortcut: Space and other keys act only on the control that has focus | — | Simon Schötz, 2026-12-26; hand test |
| System media keys and headset buttons act as the web view handles them, and the bar follows | — | Claude's call, 2026-12-26; hand test |
| The playlist button in the bar names the playlist in the bar and opens a picker that starts one; a playlist is in the bar only while one of its tracks is loaded | — | Simon Schötz, 2026-12-30; `PlaylistButton.test`, `createAudioPlayer.test` |
| To play tracks the app window may read the copies in the app's `audio/` folder, and nothing else new. Since saving accepts any source path, script running in the window could copy a file there and load it into a media element; this is accepted and left to the backlog | The bytes cannot be read back through `fetch`, images carry the same exposure and the backlog already tracks it | proposed by Claude, accepted by Simon Schötz, 2026-12-26; no test |
