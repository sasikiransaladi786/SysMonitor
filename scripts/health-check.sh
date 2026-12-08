#!/usr/bin/env bash
set -eu
printf 'System health check: %s\n' "$(date -Is)"
uptime
printf '\nMemory\n'; free -h
printf '\nDisk\n'; df -h /
printf '\nLoad\n'; cat /proc/loadavg
