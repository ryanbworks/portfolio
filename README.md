# Portfólio

[![CI](https://github.com/ryanbworks/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/ryanbworks/portfolio/actions/workflows/ci.yml)

Código do meu portfólio, em [ryanbarreto.dev](https://ryanbarreto.dev). Feito com HTML, CSS e JavaScript, sem bibliotecas e sem etapa de build.

![Página inicial do portfólio](docs/inicio.jpg)

## O que tem aqui

- **Onda da abertura:** linhas desenhadas em Canvas 2D. Um único número, o ruído, controla a forma e a cor. A animação para quando sai da tela.
- **Páginas dos projetos:** cada uma tem uma simulação para testar a ideia principal, como a validação da IA no Constela ou as regras de firewall do homelab.
- **Acessibilidade:** os textos aparecem mesmo sem JavaScript, e quem pede menos movimento no sistema vê o site parado.
- **Celular:** layout próprio, com imagens que podem ser ampliadas.
- **Dois idiomas:** português na raiz e inglês em `/en/`, com as mesmas simulações.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `site/index.html` | Página inicial |
| `site/projetos/` | Uma página por projeto |
| `site/en/` | Versão em inglês |
| `site/estilo.css` | Estilos e cores de cada projeto |
| `site/onda.js` | Onda, rolagem e transições |
| `site/projeto.js` | Simulações e ampliação de imagens |
| `site/textos-en.js` | Textos das simulações em inglês |
| `infra/` | Container, nginx e publicação |

## Rodar localmente

Qualquer servidor de arquivos estáticos serve. Com Python:

```bash
python -m http.server 8000 --directory site
```

Depois, abra `http://localhost:8000`.

## Hospedagem

```mermaid
flowchart LR
  visitante([Visitante]) -->|HTTPS| cf[Cloudflare]
  subgraph casa["Homelab"]
    tunel[cloudflared] -->|HTTP| nginx["nginx<br/>container LXC"]
  end
  tunel -->|conexão de saída| cf
```

O site roda em um container LXC no Proxmox, em uma VLAN separada. O Cloudflare Tunnel faz a publicação, então nenhuma porta fica aberta no roteador.

Para montar o seu, copie `infra/config.example.env` para `infra/config.env`, ajuste os valores e rode:

```bash
./infra/criar-container.sh   # uma vez
./infra/publicar.sh          # a cada mudança
```

Ao mudar um arquivo CSS ou JavaScript, aumente o número em `?v=` nas páginas para renovar o cache.

## Licença

O código está sob a [licença MIT](LICENSE). Os textos, as imagens e os currículos são de uso pessoal e não fazem parte dela.
