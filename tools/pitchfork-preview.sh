#!/bin/sh
# Usage: pitchfork-preview.sh <daemon> <port>
# Starts the daemon unless its port is already served, then follows its logs until it stops.
# The preview pane moves to $PORT when <port> is taken (by the daemon itself): $PORT is then forwarded to <port>.
set -e
daemon="$1"
port="$2"
exposed="${PORT:-$port}"

nc -z localhost "$port" 2>/dev/null || pitchfork start "$daemon"

if [ "$exposed" != "$port" ]; then
  socat TCP-LISTEN:"$exposed",fork,reuseaddr TCP:localhost:"$port" 2>/dev/null &
  trap 'kill $!' EXIT INT TERM
fi

if pitchfork list | grep -q "^$daemon .* running"; then
  pitchfork wait "$daemon"
else
  echo "Port $port is served by a process outside Pitchfork: not following $daemon." >&2
  while nc -z localhost "$port" 2>/dev/null; do sleep 2; done
fi
