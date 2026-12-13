#!/bin/sh
# Usage: pitchfork-preview.sh <daemon> <port>
# Follows the logs of a daemon already listening on the port, otherwise starts it and waits for it.
set -e
daemon="$1"
port="$2"

if ! nc -z localhost "$port" 2>/dev/null; then
  pitchfork start "$daemon"
  exec pitchfork wait "$daemon"
fi

if pitchfork list | grep -q "^$daemon .* running"; then
  exec pitchfork logs "$daemon" --follow -n 20
fi

echo "Port $port is served by a process outside Pitchfork: not starting $daemon." >&2
while nc -z localhost "$port" 2>/dev/null; do sleep 2; done
