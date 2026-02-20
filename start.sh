#!/bin/bash
export PATH="$HOME/.local/node/bin:$PATH"
cd "$(dirname "$0")"
echo "Starting SF Clock-In..."
echo "Open http://localhost:3000 in your browser"
node node_modules/.bin/next dev
