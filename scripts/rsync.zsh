#!/bin/zsh
# Sync Music.app MP3s to OwnTone, substituting matching FLACs per track.
# Requires rsync 3.2.3+ on Mac and Pi (--mkpath and --protect-args).
emulate -L zsh
setopt ERR_EXIT NO_UNSET EXTENDED_GLOB

SOURCE="${MUSIC_SOURCE:-$HOME/Music/iTunes/iTunes Media/Music}"
DEST="${1:?Usage: zsh sync-music-track.zsh DEST [--dry-run]}"

if (( $# > 2 )) || { (( $# == 2 )) && [[ "$2" != '--dry-run' ]]; }; then
  print -u2 -- 'Usage: zsh sync-music-track.zsh DEST [--dry-run]'
  exit 2
fi

typeset -a DRY_RUN
DRY_RUN=()
[[ "${2:-}" == '--dry-run' ]] && DRY_RUN=(--dry-run --itemize-changes)

# Use Homebrew rsync, not the macOS openrsync shim.
RSYNC="${RSYNC_BIN:-$(command -v rsync)}"
if ! "$RSYNC" --version | head -1 | grep -q 'rsync  version 3\|rsync version 3'; then
  print -u2 -- 'ERROR: rsync 3.x required; set RSYNC_BIN to the Homebrew rsync path.'
  exit 2
fi

# Normalize destination path components to NFC without changing source names.
# Unicode::Normalize ships with macOS Perl.
nfc() {
  perl -CSDA -MUnicode::Normalize -e 'print NFC($ARGV[0])' -- "$1"
}

# Zsh returns sorted matches; (N/) selects directories and allows no match.
typeset -a albums mp3s flacs
albums=( "$SOURCE"/*/*(N/) )

# Global preflight: fail BEFORE any rsync modifies the destination.
for album in "${albums[@]}"; do
  mp3s=( "$album"/(#i)*.mp3(N.) )
  flacs=( "$album"/flac/(#i)*.flac(N.) )
  for flac in "${flacs[@]}"; do
    stem="${${flac:t}:r}"
    matched=0
    for mp3 in "${mp3s[@]}"; do
      if [[ "${${mp3:t}:r}" == "$stem" ]]; then
        (( matched = 1 ))
        break
      fi
    done
    if (( ! matched )); then
      print -u2 -- "ERROR: orphan FLAC: $flac"
      exit 1
    fi
  done
done

CURRENT_STAGE=''
trap '[[ -z "$CURRENT_STAGE" ]] || rm -rf -- "$CURRENT_STAGE"' EXIT

for album in "${albums[@]}"; do
  mp3s=( "$album"/(#i)*.mp3(N.) )
  flacs=( "$album"/flac/(#i)*.flac(N.) )
  (( ${#mp3s} )) || continue

  artist="$(nfc "${${album:h}:t}")"
  name="$(nfc "${album:t}")"
  relative="$artist/$name"

  count_flac=${#flacs}
  count_mp3=$(( ${#mp3s} - count_flac ))

  # Staging is necessary for mixed formats OR filenames needing NFC.
  # Detect normalization only among the selected files.
  typeset -a chosen_files
  chosen_files=()
  needs_nfc=0
  for mp3 in "${mp3s[@]}"; do
    chosen="$mp3"
    stem="${${mp3:t}:r}"
    for flac in "${flacs[@]}"; do
      if [[ "${${flac:t}:r}" == "$stem" ]]; then
        chosen="$flac"
        break
      fi
    done
    chosen_files+=( "$chosen" )
    normalized="$(nfc "${chosen:t}")"
    [[ "$normalized" == "${chosen:t}" ]] || needs_nfc=1
  done

  if (( count_flac == 0 && ! needs_nfc )); then
    mode='MP3 direct'
    sync_source="$album/"
  elif (( count_mp3 == 0 && ! needs_nfc )); then
    mode='FLAC direct'
    sync_source="$album/flac/"
  else
    mode='staged (mixed and/or NFC)'
    CURRENT_STAGE="$(mktemp -d "${TMPDIR:-/tmp}/owntone-album.XXXXXXXX")"
    sync_source="$CURRENT_STAGE/"

    for chosen in "${chosen_files[@]}"; do
      normalized="$(nfc "${chosen:t}")"
      if [[ -e "$CURRENT_STAGE/$normalized" || -L "$CURRENT_STAGE/$normalized" ]]; then
        print -u2 -- "ERROR: Unicode-normalization collision in $album: $normalized"
        exit 1
      fi
      ln -s -- "$chosen" "$CURRENT_STAGE/$normalized"
    done
  fi

  print -r -- "[$count_flac FLAC, $count_mp3 MP3; $mode] $relative"

  # -L dereferences symlinks for mixed staging; harmless for regular files
  # in direct modes. -s protects remote paths containing spaces.
  # Include both audio extensions so obsolete destination MP3s/FLACs
  # are deleted; exclude/protect everything else.
  "$RSYNC" -aLs --iconv=UTF-8-MAC,UTF-8 --mkpath --delete --chmod=Fugo=rwx \
    --include='*.[mM][pP]3' \
    --include='*.[fF][lL][aA][cC]' \
    --exclude='*' \
    "${DRY_RUN[@]}" \
    "$sync_source" "$DEST/$relative/"

  if [[ -n "$CURRENT_STAGE" ]]; then
    rm -rf -- "$CURRENT_STAGE"
    CURRENT_STAGE=''
  fi
done
