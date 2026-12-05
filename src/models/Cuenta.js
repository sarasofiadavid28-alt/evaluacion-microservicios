import { asegurar, CorreoValido, Texto } from '../utils/reglas.js';

export class Cuenta {
  #id; #correo; #nombre; #verificada;

  constructor({ id = null, correo, nombre, verificada = false }) {
    this.#id = id;
    this.correo = correo;
    this.nombre = nombre;
    this.#verificada = verificada;
  }

  static desdeFila(f) {
    return new Cuenta({ id: f.id, correo: f.correo, nombre: f.nombre, verificada: f.verificada });
  }

  get id() { return this.#id; }
  get correo() { return this.#correo; }
  set correo(v) { asegurar(new CorreoValido('correo'), v); this.#correo = v.trim().toLowerCase(); }
  get nombre() { return this.#nombre; }
  set nombre(v) { asegurar(new Texto('nombre', 100), v); this.#nombre = v.trim(); }
  get verificada() { return this.#verificada; }

  // Nunca incluye contraseña, hash ni códigos
  toJSON() {
    return { id: this.#id, correo: this.#correo, nombre: this.#nombre, verificada: this.#verificada };
  }
}
