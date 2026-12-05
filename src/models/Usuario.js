import { asegurar, Texto, FechaNoFutura } from '../utils/reglas.js';

export class Usuario {
  #id; #nombre; #apellido; #fechaNacimiento; #ciudad; #estado;

  constructor({ id = null, nombre, apellido, fechaNacimiento, ciudad, estado = 1 }) {
    this.#id = id;
    this.nombre = nombre;
    this.apellido = apellido;
    this.fechaNacimiento = fechaNacimiento;
    this.ciudad = ciudad;
    this.#estado = estado;
  }

  static desdeFila(f) {
    return new Usuario({ id: f.id, nombre: f.nombre, apellido: f.apellido, fechaNacimiento: f.fecha_nacimiento, ciudad: f.ciudad, estado: f.estado });
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(v) { asegurar(new Texto('nombre', 100), v); this.#nombre = v.trim(); }
  get apellido() { return this.#apellido; }
  set apellido(v) { asegurar(new Texto('apellido', 100), v); this.#apellido = v.trim(); }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(v) { asegurar(new FechaNoFutura('fechaNacimiento'), v); this.#fechaNacimiento = v; }
  get ciudad() { return this.#ciudad; }
  set ciudad(v) { asegurar(new Texto('ciudad', 100), v); this.#ciudad = v.trim(); }
  get estado() { return this.#estado; }

  // La edad se calcula siempre en el servidor
  get edad() {
    const [a, m, d] = this.#fechaNacimiento.split('-').map(Number);
    const hoy = new Date();
    let edad = hoy.getFullYear() - a;
    const mes = hoy.getMonth() + 1;
    if (mes < m || (mes === m && hoy.getDate() < d)) edad--;
    return edad;
  }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre, apellido: this.#apellido, fechaNacimiento: this.#fechaNacimiento, edad: this.edad, ciudad: this.#ciudad };
  }
}
