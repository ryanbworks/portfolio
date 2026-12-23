#!/bin/bash
# Cria o container do site no Proxmox e instala o nginx.
source "$(dirname "${BASH_SOURCE[0]}")/comum.sh"

if no_proxmox "pct status $CTID" >/dev/null 2>&1; then
  echo "O container $CTID já existe" >&2
  exit 1
fi

no_proxmox "pct create $CTID $MODELO --hostname $NOME --unprivileged 1 --features nesting=1 \
  --cores 1 --memory 256 --swap 256 --rootfs $ARMAZENAMENTO:2 --onboot 1 --tags web \
  --net0 name=eth0,bridge=$PONTE,tag=$VLAN,firewall=1,ip=$IP,gw=$GATEWAY --nameserver $DNS --start 1"

for _ in $(seq 30); do
  no_container getent hosts deb.debian.org >/dev/null 2>&1 && break
  sleep 1
done

no_container env DEBIAN_FRONTEND=noninteractive apt-get update -qq
no_container env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends nginx-light unattended-upgrades
no_container rm -f /etc/nginx/sites-enabled/default
echo "Container $CTID pronto. Agora rode infra/publicar.sh"
