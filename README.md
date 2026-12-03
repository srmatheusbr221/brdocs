# brdocs

Small, dependency-free helpers for Brazilian documents: **CPF**, **CNPJ** and **CEP**.

The reason this exists: since July 2026 the Receita Federal issues CNPJs with letters in them (`12.ABC.345/01DE-35`). A lot of validators out there still run `replace(/\D/g, '')` and then fail on any new company. brdocs handles both the old numeric CNPJ and the new alphanumeric one.

[Leia em português](README.pt-BR.md)

## Install

It isn't on npm yet. Until it is, install straight from GitHub:

```sh
npm install github:srmatheusbr221/brdocs
```

Needs Node 20 or newer. It's plain ESM and also runs in the browser (the [playground on my site](https://srmatheusbr221.github.io) imports the same files).

## Usage

```js
import { isValidCpf, isValidCnpj, formatCnpj, isValidCep } from 'brdocs';

isValidCpf('529.982.247-25');      // true
isValidCpf('111.111.111-11');      // false, repeated digits pass the maths but aren't real

isValidCnpj('11.222.333/0001-81'); // true  (classic, numbers only)
isValidCnpj('12.ABC.345/01DE-35'); // true  (new alphanumeric format)

formatCnpj('12abc34501de35');      // '12.ABC.345/01DE-35'
isValidCep('01310-100');           // true
```

Generating fake-but-valid values for tests and seeds:

```js
import { generateCpf, generateCnpj } from 'brdocs';

generateCpf({ formatted: true });                  // '417.263.809-02'
generateCnpj();                                    // alphanumeric by default
generateCnpj({ alphanumeric: false });             // numbers only
generateCnpj({ random: mySeededRandom });          // repeatable output
```

These generators produce numbers that pass the check digit rules. They are not registered to anybody, and you shouldn't use them to pretend to be someone. Form examples (a controlled React input and a Vue `v-model` field): [docs/forms.md](docs/forms.md).

## API

| Function | What it does |
| --- | --- |
| `isValidCpf(value)` | `true` if the check digits match. Accepts `000.000.000-00` or 11 bare digits. |
| `formatCpf(value)` | Formats 11 digits. Throws `TypeError` on any other length. |
| `generateCpf(opts?)` | Valid random CPF. `opts.formatted`, `opts.random`. |
| `cpfCheckDigits(base9)` | The two check digits for a 9 digit base. |
| `isValidCnpj(value)` | Numeric and alphanumeric CNPJ. Case-insensitive. |
| `formatCnpj(value)` | `XX.XXX.XXX/XXXX-XX`. Throws if the shape is wrong. |
| `generateCnpj(opts?)` | `opts.alphanumeric` (default `true`), `opts.formatted`, `opts.random`. |
| `cleanCnpj(value)` | Uppercases and strips `. - /` and spaces. No validation. |
| `cnpjCheckDigits(base12)` | The two check digits for a 12 character base. |
| `isValidCep(value)` | Shape check only (`01310-100` or `01310100`). There is no check digit in a CEP. |
| `formatCep(value)` | `00000-000`. |

TypeScript types are included (`src/index.d.ts`).

## How the alphanumeric CNPJ works

Same modulo-11 as before, same weights. The only change is that each character counts as `charCode - 48`, so `0`-`9` are worth 0-9 as always, `A` is 17, `B` is 18, and `Z` is 42. Only the first 12 characters can be letters; the two check digits at the end are always numbers. That detail is why old numeric CNPJs validate without any special case.

## What it does not do

- It does not check that a CPF/CNPJ/CEP **exists**. Only that it is well formed. For real lookups use the Receita Federal / BrasilAPI / ViaCEP.
- No phone numbers, RG, PIS or CNH (yet, see the issues).

## Development

```sh
git clone https://github.com/srmatheusbr221/brdocs
cd brdocs
npm test
```

No build step and no dependencies. Tests use the built-in `node:test` runner.

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md); the issues labelled `good first issue` are meant for newcomers.

## License

MIT
