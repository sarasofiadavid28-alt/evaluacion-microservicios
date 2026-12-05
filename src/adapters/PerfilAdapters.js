// Patrón Adapter: cada proveedor responde con campos distintos; aquí se convierten a un mismo formato
//   { proveedor, uid, correo, nombre, correoVerificado }
export const GoogleAdapter = {
  adaptar(raw) {
    return {
      proveedor: 'google',
      uid: raw?.sub ? String(raw.sub) : null,
      correo: raw?.email ?? null,
      nombre: raw?.name ?? raw?.email ?? null,
      correoVerificado: raw?.email_verified === true || raw?.email_verified === 'true'
    };
  }
};

export const FacebookAdapter = {
  adaptar(raw) {
    return {
      proveedor: 'facebook',
      uid: raw?.id ? String(raw.id) : null,
      correo: raw?.email ?? null, // Facebook puede no entregar correo
      nombre: raw?.name ?? raw?.email ?? null,
      correoVerificado: true // Facebook solo entrega correos confirmados
    };
  }
};
