# Estudos

App do Francisco para o TCC e o curso Formação Tributária. Abre em https://franciscogos15.github.io/estudos-tcc-curso/ e vira app no iPhone pelo Compartilhar, Adicionar à Tela de Início.

A ideia é papel e marca-texto: o que já foi estudado fica grifado, amarelo no TCC e azul no curso. Caneta vermelha só para prova, atraso e o que falta.

## O que tem

- **Hoje**: o trecho do TCC e as aulas do dia, sessão com relógio, a semana e as datas que vêm.
- **TCC**: as leituras em texto corrido, o roteiro do sumário (seções 2.1 a 4.6, com frase-tese, fontes e citações) e o apoio (método, acórdãos do CARF, links).
- **Curso**: módulo atual, ritmo com a data de fim de cada um e todos os cursos. São 514 vídeos na plataforma, 443 diferentes.
- **Agenda**: o mês com o que foi feito e o que está marcado, folgas, provas e entregas.
- **Fichas**: uma por fonte, no modelo que ele usa no Zotero, mais os dois quadros e as notas.

## A agenda

Nada tem data fixa. `src/domain/engine.ts` distribui o que falta a partir de hoje: dia perdido empurra a fila, folga marcada também, e os dois dias de recuperação são gastos antes de o TCC atrasar. O início padrão é 09/01/2027 e dá para mudar em Ajustes.

## Onde fica cada coisa

| Arquivo | O que é |
| --- | --- |
| `src/domain/tcc.ts` | sumário, fontes, plano de leitura, acórdãos |
| `src/domain/course-data.ts` | módulos e aulas, uma linha por módulo; `same` aponta para o módulo repetido |
| `src/domain/course.ts` | cursos, fila sem repetição, links |
| `src/domain/engine.ts` | agenda, escrita, previsões, sequência |
| `src/domain/migrate.ts` | traduz as marcas da primeira versão |
| `src/storage.ts` | o que é salvo e a cópia de segurança |
| `src/store.tsx` | estado e ações |
| `src/ui/` | telas, folhas e sessão |
| `scripts/make_icons.py` | gera o ícone (§ da Besley no amarelo) |

## Progresso guardado

Tudo fica no aparelho, em duas chaves do `localStorage`:

- `estudos-francisco-v1`: marcas, notas e ritmo, no formato da primeira versão. **Não renomear a chave nem os ids** (`tcc.*`, `bib.*`, `buy.*`, `nota.*`).
- `estudos-francisco-mais-v1`: o que veio depois (datas, folgas, citações, sessões, ajustes).

O mesmo endereço hospeda o FOCO, então nunca use `localStorage.clear()`. A cópia de segurança leva as duas partes em um arquivo só.

## Rodar

```bash
npm install
npm test
npm run dev
```

Tudo que entra na `main` vai para o ar pelo GitHub Actions. Ao trocar o ícone, use um nome de arquivo novo: o iPhone guarda o antigo pelo endereço, e quem já tem o app na tela precisa adicionar de novo.

A fonte Besley é livre (SIL OFL, em `src/assets/besley-OFL.txt`).
