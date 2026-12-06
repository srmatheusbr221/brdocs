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
import { isValidCpf, isValidCnpj, formatCnpj, isValidCep, isValidCnh } from 'brdocs';

isValidCpf('529.982.247-25');      // true
isValidCpf('111.111.111-11');      // false (dígitos repetidos passam na conta, mas não existem)

isValidCnpj('11.222.333/0001-81'); // true  (formato antigo)
isValidCnpj('12.ABC.345/01DE-35'); // true  (formato alfanumérico)

formatCnpj('12abc34501de35');      // '12.ABC.345/01DE-35'
isValidCep('01310-100');           // true
isValidCnh('00000007474');         // true  (CNH, só dígitos verificadores)
```

Para gerar valores válidos em testes e seeds:

```js
import { generateCpf, generateCnpj } from 'brdocs';

generateCpf({ formatted: true });
generateCnpj();                          // alfanumérico por padrão
generateCnpj({ alphanumeric: false });   // só números
```

Os números gerados passam na regra do dígito verificador, mas não pertencem a ninguém. Use só em testes.

## Como funciona o CNPJ alfanumérico

É o mesmo módulo 11 com os mesmos pesos. A única mudança: cada caractere vale `código ASCII - 48`. Então `0` a `9` valem 0 a 9, `A` vale 17, `B` vale 18 e `Z` vale 42. Só os 12 primeiros caracteres podem ter letras; os dois dígitos verificadores continuam numéricos.

## Como funciona a validação da CNH e de onde vem

`isValidCnh` confere os dois dígitos verificadores no fim do número de 11 dígitos da CNH.

- **Primeiro dígito:** os 9 dígitos da base vezes os pesos `9..1`, módulo 11. Resultado 10 ou mais vira `0` e leva um desconto de 2 para o segundo dígito.
- **Segundo dígito:** os 9 dígitos da base vezes os pesos `1..9`, módulo 11, menos o desconto. Se der negativo, soma 11; 10 ou mais vira `0`.

**O que é oficial e o que não é.** A Resolução CONTRAN 886/2021 (art. 4º) diz que o Registro Nacional tem 9 caracteres mais 2 dígitos verificadores e que o dígito usa a rotina "módulo 11", em que resto 0 ou 1 resulta em dígito 0. Ela **não** publica os pesos, o passo a passo, o desconto nem o tratamento do resto 10. Portanto o algoritmo detalhado acima **não** vem de um documento oficial. Ele segue bibliotecas de código aberto consolidadas:

- [validate-docbr](https://github.com/alvarofpp/validate-docbr) (Python), [validation-br](https://github.com/klawdyo/validation-br) (TypeScript) e [phenpessoa/br](https://github.com/phenpessoa/br) (Go) geram os mesmos dígitos que esta biblioteca em todas as entradas comparadas. validation-br e phenpessoa/br escrevem com outros pesos e sem desconto (`2..10`, depois `3..11` mais 2 vezes o primeiro dígito), o que é equivalente em módulo 11.
- [Respect/Validation](https://github.com/Respect/Validation) (PHP) usa os mesmos pesos e o mesmo desconto, mas difere em um caso de borda. Com desconto 2 e a segunda soma em módulo 11 igual a 1, o resultado é -1. Esta biblioteca, como as de Python, TypeScript e Go, converte para `0` (por exemplo, a base `000000182` dá `00`). A regra do PHP para em 10, então nunca aceita um número que caia nesse caso.

Os testes incluem uma verificação independente que calcula os dígitos com os pesos `2..10` / `3..11` e compara com esta biblioteca. Isso mostra que as duas formulações concordam, mas não prova que alguma delas seja a regra oficial, já que ambas vêm de bibliotecas públicas.

## O que não faz

- Não verifica se o documento **existe**, só se está bem formado.
- CEP só tem validação de formato, porque não há dígito verificador.
- CNH: `isValidCnh` valida os dois dígitos verificadores (11 dígitos); `cnhCheckDigits(base9)` calcula os dígitos de uma base de 9.

## Desenvolvimento

```sh
npm test
```

Sem build e sem dependências. Veja o [CONTRIBUTING.md](CONTRIBUTING.md) para contribuir.

## Licença

MIT
