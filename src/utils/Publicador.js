// Patrón Observer: los servicios publican eventos y los suscriptores reaccionan sin que el servicio los conozca
export class Publicador {
  #suscriptores = new Map();

  suscribir(evento, manejador) {
    if (!this.#suscriptores.has(evento)) this.#suscriptores.set(evento, []);
    this.#suscriptores.get(evento).push(manejador);
  }

  // Un suscriptor que falla no impide a los demás; el resultado de cada uno se devuelve
  async publicar(evento, datos) {
    const resultados = [];
    for (const manejador of this.#suscriptores.get(evento) ?? []) {
      try {
        await manejador(datos);
        resultados.push({ ok: true });
      } catch (error) {
        console.error(`[EVENTO ${evento}]`, error);
        resultados.push({ ok: false, error });
      }
    }
    return resultados;
  }
}

export const eventos = new Publicador();
