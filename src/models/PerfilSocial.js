import { asegurar, UrlWeb, EnteroPositivo } from '../utils/reglas.js';

export class PerfilSocial {
  #redSocialId; #usuarioId; #urlPerfil; #nombreRed;

  constructor({ redSocialId, usuarioId, urlPerfil, nombreRed = null }) {
    this.redSocialId = redSocialId;
    this.usuarioId = usuarioId;
    this.urlPerfil = urlPerfil;
    this.#nombreRed = nombreRed;
  }

  static desdeFila(f) {
    return new PerfilSocial({ redSocialId: f.red_social_id, usuarioId: f.usuario_id, urlPerfil: f.url_perfil, nombreRed: f.red_social });
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(v) { asegurar(new EnteroPositivo('redSocialId'), v); this.#redSocialId = Number(v); }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(v) { asegurar(new EnteroPositivo('usuarioId'), v); this.#usuarioId = Number(v); }
  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(v) { asegurar(new UrlWeb('urlPerfil', 255), v); this.#urlPerfil = v.trim(); }
  get nombreRed() { return this.#nombreRed; }

  toJSON() {
    return { redSocialId: this.#redSocialId, usuarioId: this.#usuarioId, redSocial: this.#nombreRed, urlPerfil: this.#urlPerfil };
  }
}
