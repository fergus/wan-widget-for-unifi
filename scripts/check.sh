#!/bin/sh
# Runs CI's checks on Linux without a Rust install: fmt, clippy and tests, with Rust in
# podman. Not covered: the Windows app's own tests and the dependency advisories.
set -eu
cd "$(dirname "$0")/.."

(cd ui && npm test)
(cd omarchy && node --test)

podman build -q --pull=newer -t wan-widget-check - < scripts/Containerfile

# The source is mounted read-only and copied, because the app's build script writes to
# src-tauri/gen. Plain cp gives fresh timestamps, so cargo never takes another checkout's
# build of our crates as current. The volumes keep downloads and dependencies between runs.
podman run --rm -i --security-opt label=disable \
    -v "$PWD:/src:ro" \
    -v wan-widget-check-registry:/usr/local/cargo/registry \
    -v wan-widget-check-target:/target \
    -e RUSTFLAGS="-D warnings" \
    wan-widget-check sh -eux <<'EOF'
mkdir /w
cd /src
cp -r Cargo.toml Cargo.lock crates ui src-tauri /w
cd /w
export CARGO_TARGET_DIR=/target/core
cargo fmt --check
cargo clippy --all-targets --locked
cargo test --locked
cd src-tauri
export CARGO_TARGET_DIR=/target/app
cargo fmt --check
cargo clippy --all-targets --locked --target x86_64-pc-windows-gnu
EOF

echo "All local checks passed."
