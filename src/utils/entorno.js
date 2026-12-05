// Lee una variable de entorno obligatoria; si falta, el error se registra en el servidor (el cliente recibe un 500 genérico)
export function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}
