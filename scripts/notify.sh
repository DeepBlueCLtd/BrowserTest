#!/usr/bin/env bash
# Send a short progress/status ping to the maintainer's ntfy topic.
#
#   scripts/notify.sh "Unit tests green, starting E2E"
#
# Claude sessions, local and cloud, may run this without a prompt: it is
# allowed in .claude/settings.json. It sends only its one text argument, as
# literal text (--data-raw, so a leading @ is not read as a file), never piped
# input or a file. The topic is public to anyone who knows its name: keep
# messages to brief status lines, with no code, file contents, secrets, answer
# keys or personal data.
set -euo pipefail

TOPIC_URL="https://ntfy.sh/iancc2025"
MAX_CHARS=200

if [ "$#" -ne 1 ] || [ -z "$1" ]; then
  echo 'usage: scripts/notify.sh "status message"' >&2
  exit 2
fi

if [ "${#1}" -gt "$MAX_CHARS" ]; then
  echo "notify.sh: message longer than $MAX_CHARS characters" >&2
  exit 2
fi

curl -sS -m 10 -o /dev/null --data-raw "$1" "$TOPIC_URL" </dev/null
