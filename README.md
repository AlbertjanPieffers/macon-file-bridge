# MACON File-Bridge (Machine PC)

Small read-only file proxy for `C:\MACON` subfolders (whitelist-based). Run this only on the Machine PC, LAN/ZeroTier only.

## Quick Start
```bash
pnpm i
cp .env.example .env
pnpm start
```

## .env
```
PORT=5100
MACON_ROOT=C:\MACON
WHITELIST=Products,Backups,Logs
ALLOW_RANGE=true
BIND=0.0.0.0
```

Secure with Windows Firewall (allow only Office API host or ZeroTier subnet).
