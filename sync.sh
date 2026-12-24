#!/bin/sh
# ビルドしてプレビュー用フォルダへコピー（macOSの制限で Downloads は直接配信できないため）
cd "$(dirname "$0")" && PATH="$HOME/.local/node/bin:$PATH" node build.mjs && cp -R docs/. "${1:?コピー先を指定}"
