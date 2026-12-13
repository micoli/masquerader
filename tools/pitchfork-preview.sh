#!/bin/sh
# Usage: pitchfork-preview.sh <daemon> <port> <service>
# Makes sure <service> answers on <port> (see tools/healthcheck.ts), then follows the logs of <daemon> until it stops.
# - the port is free: starts the daemon;
# - another service answers: stops it (a node server only) and starts the daemon;
# - the preview pane was given another port in $PORT: forwards it to <port>.
set -e
daemon="$1"
port="$2"
service="$3"
exposed="${PORT:-$port}"

served() {
  nc -z localhost "$port" 2>/dev/null
}

answering() {
  for scheme in http https; do
    curl -sk --max-time 2 "$scheme://localhost:$port/healthcheck" 2>/dev/null | grep -q "\"service\" *: *\"$service\"" && return 0
  done
  return 1
}

free_port() {
  pitchfork stop "$daemon" >/dev/null 2>&1 || true
  pids=$(lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null || true)
  for pid in $pids; do
    case "$(ps -o comm= -p "$pid")" in
      *node*) echo "Stopping the node server $pid that does not answer as $service on port $port." >&2; kill "$pid" ;;
      *) echo "Port $port is held by $(ps -o comm= -p "$pid"), not a node server: leaving it alone." >&2; exit 1 ;;
    esac
  done
  for _ in $(seq 1 20); do
    served || return 0
    sleep 0.5
  done
  echo "Port $port is still busy." >&2
  exit 1
}

if served && ! answering; then
  free_port
fi
served || pitchfork start "$daemon"

if [ "$exposed" != "$port" ]; then
  socat TCP-LISTEN:"$exposed",fork,reuseaddr TCP:localhost:"$port" 2>/dev/null &
  trap 'kill $!' EXIT INT TERM
fi

pitchfork wait "$daemon"
