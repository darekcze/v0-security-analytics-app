#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
    printf 'Usage: bash %s EMPTY_TOOL_DIRECTORY\n' "$0" >&2
    exit 2
fi

mkdir -p "$1"
tools=$(realpath "$1")
test -z "$(ls -A -- "$tools")"
case "$(uname -s)/$(uname -m)" in
    Linux/aarch64)
        node_arch=arm64
        node_sha=2c80687029b236cb3db838be270e061391b6cee0bf32ac9aa303a3f15c405152
        ;;
    Linux/x86_64)
        node_arch=x64
        node_sha=d97f6cf3dcda8aac8401ffc168b0e6b6debb387a10816752e40e4bc88de33fa2
        ;;
    *)
        printf 'The isolated CI toolchain requires Linux ARM64 or x86-64.\n' >&2
        exit 2
        ;;
esac

node_version=22.24.0
pnpm_version=11.25.0
pnpm_sha=5cde925b4f075f725eb71fbae18a42ffe784524789f19b61c731cb8721ec28aaee160e01a8d5af4fedb2a42cdbf300efe23db356b0d4a17b4d63e11f8ab7c956
mkdir "$tools/bin" "$tools/node" "$tools/pnpm"
curl --fail --silent --show-error --location --max-time 120 \
    --output "$tools/node.tar.xz" "https://nodejs.org/dist/v$node_version/node-v$node_version-linux-$node_arch.tar.xz"
printf '%s  %s\n' "$node_sha" "$tools/node.tar.xz" | sha256sum --check --status
tar -xJf "$tools/node.tar.xz" --strip-components=1 --directory "$tools/node"
rm -f "$tools/node.tar.xz"
curl --fail --silent --show-error --location --max-time 60 \
    --output "$tools/pnpm.tgz" "https://registry.npmjs.org/pnpm/-/pnpm-$pnpm_version.tgz"
printf '%s  %s\n' "$pnpm_sha" "$tools/pnpm.tgz" | sha512sum --check --status
tar -xzf "$tools/pnpm.tgz" --strip-components=1 --directory "$tools/pnpm"
rm -f "$tools/pnpm.tgz"
ln -s ../node/bin/node "$tools/bin/node"
ln -s ../pnpm/bin/pnpm.mjs "$tools/bin/pnpm"
export PATH="$tools/bin:/usr/bin:/bin"
test "$(node --version)" = "v$node_version"
test "$(cd "$tools" && pnpm --version)" = "$pnpm_version"
