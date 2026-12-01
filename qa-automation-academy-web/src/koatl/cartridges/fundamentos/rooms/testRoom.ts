// Sala de prueba del loop de movimiento. Es un dato: la escena no sabe cuántas
// plataformas hay ni dónde. Mide el doble de ancho que la pantalla (320×180)
// para que la cámara tenga que desplazarse.
//
// El suelo es continuo, sin huecos: en esta fase no hay muerte ni reaparición.
// Las plataformas forman una escalera que sube y baja: cada escalón queda a una
// altura (32–36 px) y a una distancia que el salto alcanza con los valores de
// config.ts (unos 43 px de alto y 55 de largo), y por debajo de ellas el héroe
// pasa caminando. Si se cambia el salto, hay que volver a recorrerla.
import type { RoomData } from "./types";

export const TEST_ROOM: RoomData = {
  id: "test-room",
  width: 640,
  height: 180,
  spawn: { x: 64, y: 164 },
  solids: [
    { x: 0, y: 164, width: 640, height: 16 },
    { x: 150, y: 128, width: 64, height: 8 },
    { x: 250, y: 96, width: 80, height: 8 },
    { x: 390, y: 128, width: 80, height: 8 },
  ],
};
