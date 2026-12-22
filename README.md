# Agenda da barbearia

- `index.html`: página do cliente.
- `painel.html`: painel do barbeiro e do ADM.
- `js/comum.js`: endereço do banco e funções usadas nas duas telas.
- `sw.js` e `versao.json`: cache e atualização automática.
- Banco e funções: Supabase `barbearia-agenda` (schema `barbearia`, funções `barb_*`).

## Publicar
A cada mudança, aumente o mesmo número em `?v=` (index.html e painel.html), `const V` (sw.js) e `versao.json`, e envie para a branch `main`.
