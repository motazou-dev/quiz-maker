#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
src="${HUB_DIR:-../study-game-hub-oss}/app/src/main/java/dev/motazou/studygamehub"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
node tests/hub.test.cjs
javac -cp "${ORG_JSON_JAR:?Set ORG_JSON_JAR to org.json jar}" -d "$tmp" "$src/StudyDeck.java" "$src/StudyPackParser.java" tests/HubImportTest.java
java -cp "$tmp:$ORG_JSON_JAR" dev.motazou.studygamehub.HubImportTest
