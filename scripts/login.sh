#!/usr/bin/env bash
# Logs in to ArtFight in the bot's own Chrome and saves the profile, on a machine with a display.
#
#   scripts/login.sh [profile folder, default ./data]
set -euo pipefail

cd "$(dirname "$0")/.."
mkdir -p "${1:-data}"
data=$(realpath "${1:-data}")

image=$(docker build -q .)
run() {
  docker run --rm -u "$(id -u):$(id -g)" --hostname artfight-messenger --shm-size 512m \
    -e DISPLAY="${DISPLAY:?needs a display}" -e HOME=/app/data -e BROWSER_INACTIVITY_TIMEOUT=3600 \
    -v /tmp/.X11-unix:/tmp/.X11-unix -v "$data:/app/data" --entrypoint node "$image" scripts/login.js "$@"
}

run
run --check
