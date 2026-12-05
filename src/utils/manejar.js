// Envuelve cada acción del controlador en try/catch y delega el error al manejador central
export const manejar = (accion) => async (req, res, next) => {
  try {
    await accion(req, res);
  } catch (error) {
    next(error);
  }
};
