import { asegurar, NumeroTelefono, UnoDe, EnteroPositivo, AppError } from '../utils/index.js';

export const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

export class Telefono {
  #id; #numero; #tipo; #activo; #usuarioId;

  constructor({ id = null, numero, tipo, activo = 1, usuarioId }) {
    this.#id = id;
    this.numero = numero;
    this.tipo = tipo;
    this.activo = activo;
    this.usuarioId = usuarioId;
  }

  static desdeFila(f) {
    return new Telefono({ id: f.id, numero: f.numero, tipo: f.tipo, activo: f.activo, usuarioId: f.usuario_id });
  }

  get id() { return this.#id; }
  get numero() { return this.#numero; }
  set numero(v) { asegurar(new NumeroTelefono('numero'), v); this.#numero = String(v).trim(); }
  get tipo() { return this.#tipo; }
  set tipo(v) { asegurar(new UnoDe('tipo', TIPOS_TELEFONO), v); this.#tipo = v; }
  get activo() { return this.#activo; }
  set activo(v) {
    if (v === undefined || v === null) v = 1;
    if (![true, false, 1, 0].includes(v)) throw new AppError(400, 'Datos inválidos', [{ campo: 'activo', mensaje: 'debe ser true o false' }]);
    this.#activo = v === true || v === 1 ? 1 : 0;
  }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(v) { asegurar(new EnteroPositivo('usuarioId'), v); this.#usuarioId = Number(v); }

  toJSON() {
    return { id: this.#id, numero: this.#numero, tipo: this.#tipo, activo: this.#activo === 1, usuarioId: this.#usuarioId };
  }
}
