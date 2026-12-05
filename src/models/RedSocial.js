import { asegurar, Texto } from '../utils/reglas.js';

export class RedSocial {
  #id; #nombre;

  constructor({ id = null, nombre }) {
    this.#id = id;
    this.nombre = nombre;
  }

  static desdeFila(f) {
    return new RedSocial({ id: f.id, nombre: f.nombre });
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(v) { asegurar(new Texto('nombre', 50), v); this.#nombre = v.trim(); }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre };
  }
}
