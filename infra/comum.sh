#!/bin/bash
# Carregado pelos outros scripts: lê a configuração e fala com o Proxmox por SSH.
# shellcheck disable=SC2034  # RAIZ é usada por quem carrega este arquivo
set -euo pipefail
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RAIZ="$(dirname "$AQUI")"
[ -f "$AQUI/config.env" ] || { echo "Crie infra/config.env a partir de config.example.env" >&2; exit 1; }
# shellcheck source=config.example.env
source "$AQUI/config.env"

# As variáveis são expandidas aqui de propósito, antes de ir para o servidor.
# shellcheck disable=SC2029
no_proxmox() { ssh -o BatchMode=yes "$PROXMOX" "$@"; }
no_container() { no_proxmox "pct exec $CTID -- $*"; }
