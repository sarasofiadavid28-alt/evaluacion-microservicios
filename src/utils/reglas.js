import { AppError } from './AppError.js';

const vacio = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

// Patrón Chain of Responsibility: cada regla revisa su campo y pasa los datos al siguiente eslabón
export class Regla {
  #siguiente = null;
  constructor(campo) {
    this.campo = campo;
  }
  enlazar(siguiente) {
    this.#siguiente = siguiente;
    return siguiente;
  }
  comprobar() {
    return null;
  }
  validar(datos, errores = []) {
    const mensaje = this.comprobar(datos?.[this.campo]);
    if (mensaje) errores.push({ campo: this.campo, mensaje });
    return this.#siguiente ? this.#siguiente.validar(datos, errores) : errores;
  }
}

export class Texto extends Regla {
  constructor(campo, max, obligatorio = true) {
    super(campo);
    this.max = max;
    this.obligatorio = obligatorio;
  }
  comprobar(v) {
    if (vacio(v)) return this.obligatorio ? 'es obligatorio' : null;
    if (typeof v !== 'string') return 'debe ser texto';
    if (v.trim().length > this.max) return `no puede superar ${this.max} caracteres`;
    return null;
  }
}

export class FechaNoFutura extends Regla {
  comprobar(v) {
    if (vacio(v)) return 'es obligatoria';
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return 'debe tener formato AAAA-MM-DD';
    const [a, m, d] = v.split('-').map(Number);
    const f = new Date(Date.UTC(a, m - 1, d));
    if (f.getUTCFullYear() !== a || f.getUTCMonth() !== m - 1 || f.getUTCDate() !== d) return 'no es una fecha real';
    if (f > new Date()) return 'no puede ser una fecha futura';
    return null;
  }
}

export class NumeroTelefono extends Regla {
  comprobar(v) {
    if (vacio(v)) return 'es obligatorio';
    if (typeof v !== 'string' && typeof v !== 'number') return 'debe ser texto';
    if (!/^\+?\d{7,15}$/.test(String(v).trim())) return 'debe tener entre 7 y 15 dígitos (admite + inicial)';
    return null;
  }
}

export class UnoDe extends Regla {
  constructor(campo, lista) {
    super(campo);
    this.lista = lista;
  }
  comprobar(v) {
    if (vacio(v)) return 'es obligatorio';
    return this.lista.includes(v) ? null : `debe ser uno de: ${this.lista.join(', ')}`;
  }
}

export class UrlWeb extends Regla {
  constructor(campo, max) {
    super(campo);
    this.max = max;
  }
  comprobar(v) {
    if (vacio(v)) return 'es obligatoria';
    if (typeof v !== 'string' || !/^https?:\/\/\S+$/i.test(v.trim())) return 'debe empezar por http:// o https://';
    if (v.trim().length > this.max) return `no puede superar ${this.max} caracteres`;
    return null;
  }
}

export class EnteroPositivo extends Regla {
  comprobar(v) {
    if (vacio(v)) return 'es obligatorio';
    const n = Number(v);
    return Number.isInteger(n) && n > 0 ? null : 'debe ser un entero positivo';
  }
}

export function cadena(...reglas) {
  reglas.reduce((a, b) => {
    a.enlazar(b);
    return b;
  });
  return reglas[0];
}

export function validarCuerpo(reglaInicial, datos) {
  const errores = reglaInicial.validar(datos ?? {});
  if (errores.length) throw new AppError(400, 'Datos inválidos', errores);
}

// Valida un solo valor (se usa en los setters de los modelos)
export function asegurar(regla, valor) {
  const errores = regla.validar({ [regla.campo]: valor });
  if (errores.length) throw new AppError(400, 'Datos inválidos', errores);
}

export function idPositivo(valor, campo = 'id') {
  asegurar(new EnteroPositivo(campo), valor);
  return Number(valor);
}

export class CorreoValido extends Regla {
  comprobar(v) {
    if (vacio(v)) return 'es obligatorio';
    if (typeof v !== 'string') return 'debe ser texto';
    const c = v.trim();
    if (c.length > 150) return 'no puede superar 150 caracteres';
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c) ? null : 'no tiene un formato válido';
  }
}

export class PasswordSegura extends Regla {
  comprobar(v) {
    if (vacio(v)) return 'es obligatoria';
    if (typeof v !== 'string') return 'debe ser texto';
    if (v.length < 8) return 'debe tener mínimo 8 caracteres';
    if (v.length > 128) return 'no puede superar 128 caracteres';
    if (!/[A-Z]/.test(v) || !/[a-z]/.test(v) || !/\d/.test(v)) return 'debe incluir mayúscula, minúscula y número';
    return null;
  }
}

export class CodigoSeisDigitos extends Regla {
  comprobar(v) {
    if (vacio(v)) return 'es obligatorio';
    return /^\d{6}$/.test(String(v).trim()) ? null : 'debe tener 6 dígitos';
  }
}
