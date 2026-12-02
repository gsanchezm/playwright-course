// Sala de Fundamentos: los principios de la prueba. Es un dato: la escena no
// sabe cuántas plataformas ni cuántos bugs hay, ni dónde. Mide tres pantallas
// de ancho (la pantalla es de 320×180), así que la cámara se desplaza.
//
// El suelo es continuo, sin huecos: aquí no se muere por caerse. Las
// plataformas quedan a una altura (32–36 px) y a una distancia que el salto
// alcanza con los valores de config.ts (unos 41 px de alto y 55 de largo), y
// por debajo de ellas el héroe pasa caminando. Si se cambia el salto, las
// alturas las vuelve a comprobar tests/unit/koatl/roomData.spec.ts; las
// distancias en horizontal hay que volver a recorrerlas.
//
// Los bugs van en el orden en que se encuentran al avanzar, y cada uno lleva
// siempre la misma afirmación (asignación fija, aprobada por el instructor).
// Empieza una verdad, para aprender a iluminar sin peligro, y el orden no
// alterna de forma predecible: V M M V V M V M. Unos patrullan por el suelo y
// otros sobre una plataforma: a esos hay que subir a buscarlos, porque el haz
// es horizontal. Ninguno queda al alcance del haz desde el punto de aparición.
// tests/unit/koatl/roomData.spec.ts comprueba todo esto sobre estos datos.
import type { RoomData } from "./types";

export const TEST_ROOM: RoomData = {
  id: "test-room",
  width: 960,
  height: 180,
  spawn: { x: 64, y: 164 },
  solids: [
    { x: 0, y: 164, width: 960, height: 16 },
    { x: 150, y: 128, width: 64, height: 8 },
    { x: 250, y: 96, width: 80, height: 8 },
    { x: 390, y: 128, width: 80, height: 8 },
    { x: 600, y: 128, width: 64, height: 8 },
    { x: 760, y: 128, width: 80, height: 8 },
  ],
  bugs: [
    // Verdad, en el suelo y cerca de la entrada: el primer bug no hace daño.
    {
      id: "bug-1",
      spawn: { x: 140, y: 164 },
      patrol: { from: 140, to: 200 },
      claimId: "early-is-cheaper",
    },
    // Mito, en el suelo: el primero que se vuelve hostil.
    {
      id: "bug-2",
      spawn: { x: 250, y: 164 },
      patrol: { from: 250, to: 320 },
      claimId: "all-green-no-defects",
    },
    // Mito, sobre una plataforma: al perseguir se deja caer al suelo.
    {
      id: "bug-3",
      spawn: { x: 400, y: 128 },
      patrol: { from: 400, to: 460 },
      claimId: "test-every-combination",
    },
    {
      id: "bug-4",
      spawn: { x: 500, y: 164 },
      patrol: { from: 500, to: 570 },
      claimId: "defects-cluster",
    },
    // Las dos caras del mismo principio, una detrás de otra: las pruebas se
    // desgastan (verdad), pero repetirlas no es perder el tiempo (mito).
    {
      id: "bug-5",
      spawn: { x: 610, y: 128 },
      patrol: { from: 610, to: 654 },
      claimId: "tests-wear-out",
    },
    {
      id: "bug-6",
      spawn: { x: 680, y: 164 },
      patrol: { from: 680, to: 740 },
      claimId: "rerun-is-waste",
    },
    {
      id: "bug-7",
      spawn: { x: 770, y: 128 },
      patrol: { from: 770, to: 830 },
      claimId: "meets-requirements-still-fails",
    },
    {
      id: "bug-8",
      spawn: { x: 860, y: 164 },
      patrol: { from: 860, to: 930 },
      claimId: "one-approach-fits-all",
    },
  ],
};
