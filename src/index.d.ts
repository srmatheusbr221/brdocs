export interface GenerateCpfOptions {
  /** Return `000.000.000-00` instead of 11 bare digits. Default: false */
  formatted?: boolean;
  /** Custom random source returning a number in [0, 1). Default: Math.random */
  random?: () => number;
}

export interface GenerateCnpjOptions extends GenerateCpfOptions {
  /** Use letters in the first 12 characters. Default: true */
  alphanumeric?: boolean;
}

export function isValidCpf(value: string): boolean;
export function formatCpf(value: string): string;
export function generateCpf(options?: GenerateCpfOptions): string;
export function cpfCheckDigits(base: string): string;

export function isValidCnpj(value: string): boolean;
export function formatCnpj(value: string): string;
export function generateCnpj(options?: GenerateCnpjOptions): string;
export function cleanCnpj(value: string): string;
export function cnpjCheckDigits(base: string): string;

export function isValidCep(value: string): boolean;
export function formatCep(value: string): string;

export function isValidCnh(value: string): boolean;
export function cnhCheckDigits(base: string): string;
