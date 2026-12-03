# Form examples

Copy-pasteable, dependency-free examples: a controlled React input and a Vue `v-model` field. They only use the framework and `brdocs` — no form library. Install the package first (`npm install github:srmatheusbr221/brdocs`); see the [README](../README.md) for the full API.

## React: controlled CPF input

`formatCpf` throws unless it gets exactly 11 digits, so it is only called once the input is complete. The error only shows once 11 digits are typed.

```jsx
import { useState } from 'react';
import { isValidCpf, formatCpf } from 'brdocs';

export function CpfField() {
  const [value, setValue] = useState('');
  const digits = value.replace(/\D/g, '').slice(0, 11);
  const complete = digits.length === 11;
  const valid = !complete || isValidCpf(digits);

  return (
    <label>
      CPF
      <input
        value={complete ? formatCpf(digits) : value}
        inputMode="numeric"
        aria-invalid={!valid}
        onChange={(event) => setValue(event.target.value)}
      />
      {complete && !valid && <p role="alert">Invalid CPF.</p>}
    </label>
  );
}
```

Try it with `529.982.247-25` (valid) and `111.111.111-11` (invalid — repeated digits).

## Vue: CEP field with `v-model`

The `v-model` binding is a writable `computed`: reading it returns the formatted CEP once 8 digits are typed, writing it stores the raw input. `formatCep` is only called with 8 digits.

```vue
<script setup>
import { ref, computed } from 'vue';
import { isValidCep, formatCep } from 'brdocs';

const cep = ref('');
const digits = computed(() => cep.value.replace(/\D/g, '').slice(0, 8));
const complete = computed(() => digits.value.length === 8);
const valid = computed(() => !complete.value || isValidCep(digits.value));
const shown = computed({
  get: () => (complete.value ? formatCep(digits.value) : cep.value),
  set: (next) => { cep.value = next; },
});
</script>

<template>
  <label>
    CEP
    <input v-model="shown" inputmode="numeric" :aria-invalid="!valid" />
    <p v-if="complete && !valid" role="alert">Invalid CEP.</p>
  </label>
</template>
```

Try it with `01310-100` (valid) and `01310-10` (incomplete, so no error is shown).
