#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 4 || ! $4 =~ ^[a-f0-9]{40}$ ]]; then
    printf 'Usage: bash %s CHECKOUT VERIFIED_TOOLS PYTHON_VENV FULL_COMMIT_SHA\n' "$0" >&2
    exit 2
fi

checkout=$(realpath "$1")
tools=$(realpath "$2")
venv=$(realpath "$3")
revision=$4
test "$(git -C "$checkout" rev-parse HEAD)" = "$revision"
test -x "$tools/bin/node" && test -x "$tools/bin/pnpm" && test -x "$venv/bin/python"
temporary=$(mktemp -d)
trap 'rm -rf -- "$temporary"' EXIT
stage="$temporary/source"
mkdir -m 0700 "$stage" "$temporary/home"
git -C "$checkout" archive "$revision" | tar -xf - -C "$stage"

printf 'Security Analytics test revision %s\n' "$revision"
(
    cd "$stage"
    export PATH="$tools/bin:/usr/bin:/bin" HOME="$temporary/home" CI=1
    export NPM_CONFIG_USERCONFIG=/dev/null NEXT_TELEMETRY_DISABLED=1
    pnpm install --frozen-lockfile --ignore-scripts --ignore-pnpmfile \
        --registry https://registry.npmjs.org --store-dir "$temporary/pnpm-store"
)

mkdir "$stage/.next"
touch "$stage/next-env.d.ts" "$stage/tsconfig.tsbuildinfo"
bwrap --unshare-all --new-session --die-with-parent --cap-drop ALL --clearenv \
    --ro-bind /usr /usr --ro-bind-try /lib /lib --ro-bind-try /lib64 /lib64 \
    --symlink usr/bin /bin --ro-bind-try /etc/chromium.d /etc/chromium.d \
    --ro-bind-try /etc/fonts /etc/fonts --ro-bind-try /var/cache/fontconfig /var/cache/fontconfig \
    --proc /proc --dev /dev --dir /dev/shm --tmpfs /tmp \
    --ro-bind "$stage" /src --ro-bind "$tools" /ci-tools --ro-bind "$venv" /venv \
    --bind "$stage/.next" /src/.next \
    --bind "$stage/next-env.d.ts" /src/next-env.d.ts \
    --bind "$stage/tsconfig.tsbuildinfo" /src/tsconfig.tsbuildinfo \
    --chdir /src --setenv PATH /ci-tools/bin:/usr/bin:/bin --setenv HOME /tmp --setenv LANG C.UTF-8 \
    --setenv CI 1 --setenv NEXT_TELEMETRY_DISABLED 1 \
    /bin/bash /src/scripts/ci/run-offline.sh
