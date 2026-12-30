#!/usr/bin/env bash
# Used by .github/workflows/deploy-gas.yml. Needs SCRIPT_ID and CLASPRC_JSON (a repository secret).
set -euo pipefail
cd "$(dirname "$0")/.."
stop() { echo "::error::$1"; exit 1; }

if [ -z "${SCRIPT_ID:-}" ] || [ -z "${CLASPRC_JSON:-}" ]; then
  echo "::notice::Automatic updates are not set up yet. The script ID or the CLASPRC_JSON secret is missing."
  exit 0
fi

umask 077
trap 'rm -f "$HOME/.clasprc.json"' EXIT
printf '%s' "$CLASPRC_JSON" > "$HOME/.clasprc.json"
unset CLASPRC_JSON

URL=$(grep -oE 'https://script\.google\.com/macros/s/AKfycb[A-Za-z0-9_-]+/exec' config.js | head -n1) || stop "No backend address in config.js."
DEPLOYMENT=$(basename "$(dirname "$URL")")
WORK=$(mktemp -d)
CODE="$PWD/apps-script/Code.gs"
cd "$WORK"
printf '{"scriptId":"%s","rootDir":"."}' "$SCRIPT_ID" > .clasp.json

# The live deployment must belong to this script. Its version is kept so a bad update can be undone.
clasp --json list-deployments > deployments.json || stop "Could not reach the Apps Script project. Check the script ID and the CLASPRC_JSON secret."
OLD=$(jq -r --arg d "$DEPLOYMENT" '.[] | select(.deploymentId == $d) | .versionNumber // empty' deployments.json)
[ -n "$OLD" ] || stop "The address in config.js is not a deployment of this script. Nothing was changed."

# Other files in the project are kept. Only the app's own file is replaced.
clasp pull
mapfile -t MAIN < <(grep -lE '^function doPost' ./*.js ./*.gs 2>/dev/null || true)
[ "${#MAIN[@]}" -eq 1 ] || stop "Expected one file with doPost in the project, found ${#MAIN[@]}. Nothing was changed."
grep -q 'landlord app is connected' "${MAIN[0]}" || stop "This does not look like the landlord app's script. Nothing was changed."

BUILD="$(TZ=America/Los_Angeles date '+%Y-%m-%d %H:%M') ${GITHUB_SHA:0:7}"
sed "s|^var BUILD = .*|var BUILD = '$BUILD';|" "$CODE" > "${MAIN[0]}"
grep -qF "var BUILD = '$BUILD'" "${MAIN[0]}" || stop "Could not stamp the build. Nothing was changed."
jq '.webapp //= {"executeAs":"USER_DEPLOYING","access":"ANYONE_ANONYMOUS"}' appsscript.json > m.tmp && mv m.tmp appsscript.json
rm -f deployments.json

clasp push --force
clasp update-deployment "$DEPLOYMENT" -d "Auto $BUILD"

# The page must show the new build, and the app's own requests must still get an answer.
healthy() {
  curl -sSL --max-time 30 "$URL" | grep -qF "$BUILD" &&
    curl -sSL --max-time 30 -H 'Content-Type: text/plain' -d '{"action":"load","token":""}' "$URL" | jq -e '.ok == false' > /dev/null
}
for _ in 1 2 3 4 5 6; do
  if healthy; then echo "::notice::Live: $BUILD"; exit 0; fi
  sleep "${RETRY_SECONDS:-10}"
done

clasp update-deployment "$DEPLOYMENT" -V "$OLD" -d "Back to version $OLD"
stop "The new version did not answer, so the app is back on version $OLD. If the change needs a new Google permission, choose Landlord app > Turn on email in the sheet, then run this again."
