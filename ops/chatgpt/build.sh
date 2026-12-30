#!/bin/sh
# Packs the plugin for ChatGPT into out-chatgpt/. The skills come from plugin/, without my-own-claude, which only fits Claude.
set -eu
cd "$(dirname "$0")/../.."
rm -rf out-chatgpt
mkdir -p out-chatgpt/break-the-wheel/assets out-chatgpt/break-the-wheel/skills
cd out-chatgpt/break-the-wheel
cp ../../ops/chatgpt/plugin.json ../../ops/chatgpt/mcp.json .
cp ../../site/public/icon-512.png assets/icon.png
for s in practise-interview enter-field find-business first-customer write-interview; do cp -R "../../plugin/skills/$s" skills/; done
if grep -ril claude skills; then echo 'A skill names Claude. Use neutral words.' >&2; exit 1; fi
zip -qrX ../break-the-wheel.zip .
unzip -l ../break-the-wheel.zip
