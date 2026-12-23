#!/bin/bash
# Envia a pasta site/ e a configuração do nginx. A troca só acontece com tudo copiado.
source "$(dirname "${BASH_SOURCE[0]}")/comum.sh"

no_container rm -rf /var/www/portfolio.novo
no_container mkdir -p /var/www/portfolio.novo
tar -C "$RAIZ/site" -cf - . | no_container tar -C /var/www/portfolio.novo --no-same-owner -xmf -
no_container chmod -R a+rX /var/www/portfolio.novo

no_container tee /etc/nginx/conf.d/portfolio.conf <"$RAIZ/infra/nginx.conf" >/dev/null
no_container nginx -t

no_container rm -rf /var/www/portfolio.antigo
no_container test ! -e /var/www/portfolio || no_container mv /var/www/portfolio /var/www/portfolio.antigo
no_container mv /var/www/portfolio.novo /var/www/portfolio
no_container systemctl reload nginx

no_proxmox "curl -fsS -o /dev/null http://${IP%/*}/"
echo "Site publicado em http://${IP%/*}/"
