# brdocs

Funções pequenas e sem dependências para documentos brasileiros: **CPF**, **CNPJ** e **CEP**.

Por que isso existe: desde julho de 2026 a Receita Federal emite CNPJs com letras (`12.ABC.345/01DE-35`). Muito validador por aí ainda faz `replace(/\D/g, '')` e quebra com qualquer empresa nova. O brdocs aceita tanto o CNPJ numérico antigo quanto o alfanumérico novo.

[Read in English](README.md)

## Instalação

Ainda não está no npm. Por enquanto, direto do GitHub:

```sh
npm install github:srmatheusbr221/brdocs
```

Precisa de Node 20 ou superior. É ESM puro e também roda no navegador.

## Uso

```js
import { isValidCpf, isValidCnpj, formatCnpj, isValidCep } from 'brdocs';

isValidCpf('529.982.247-25');      // true
isValidCpf('111.111.111-11');      // false (dígitos repetidos passam na conta, mas não existem)

isValidCnpj('11.222.333/0001-81'); // true  (formato antigo)
isValidCnpj('12.ABC.345/01DE-35'); // true  (formato alfanumérico)

formatCnpj('12abc34501de35');      // '12.ABC.345/01DE-35'
isValidCep('01310-100');           // true
```

Para gerar valores válidos em testes e seeds:

```js
import { generateCpf, generateCnpj } from 'brdocs';

generateCpf({ formatted: true });
generateCnpj();                          // alfanumérico por padrão
generateCnpj({ alphanumeric: false });   // só números
```

Os números gerados passam na regra do dígito verificador, mas não pertencem a ninguém. Use só em testes. Exemplos de formulário (um campo controlado em React e um campo `v-model` em Vue): [docs/forms.md](docs/forms.md).

## Como funciona o CNPJ alfanumérico

É o mesmo módulo 11 com os mesmos pesos. A única mudança: cada caractere vale `código ASCII - 48`. Então `0` a `9` valem 0 a 9, `A` vale 17, `B` vale 18 e `Z` vale 42. Só os 12 primeiros caracteres podem ter letras; os dois dígitos verificadores continuam numéricos.

## O que não faz

- Não verifica se o documento **existe**, só se está bem formado.
- CEP só tem validação de formato, porque não há dígito verificador.

## Desenvolvimento

```sh
npm test
```

Sem build e sem dependências. Veja o [CONTRIBUTING.md](CONTRIBUTING.md) para contribuir.

## Licença

MIT
