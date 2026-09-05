export interface FilaMantenimiento {
  punto: string;
  carro: string;
  moto: string;
  dato: string;
}

/**
 * Intervalos de referencia. Son rangos de uso general publicados por fabricantes y
 * manuales de taller: sirven para armar el calendario, no reemplazan al manual del
 * vehículo, que es el que manda. Donde un dato depende del modelo, se dice.
 */
export const FILAS_MANTENIMIENTO: FilaMantenimiento[] = [
  {
    punto: "Aceite de motor y filtro",
    carro: "5.000–10.000 km o 1 año",
    moto: "3.000–5.000 km o 6 meses",
    dato: "Mineral al extremo bajo del rango, sintético al alto. La viscosidad y la especificación las fija el manual (API/ILSAC en carro; JASO MA2 en moto con embrague húmedo).",
  },
  {
    punto: "Filtro de aire",
    carro: "Revisar 10.000 km · cambiar 20.000–40.000 km",
    moto: "Revisar 5.000 km · cambiar 10.000–15.000 km",
    dato: "En trocha, obra o polvo, la mitad del intervalo. El de espuma se lava y se vuelve a aceitar; el de papel no se sopla con compresor.",
  },
  {
    punto: "Bujías",
    carro: "20.000 km (níquel) · 60.000–100.000 km (iridio o platino)",
    moto: "8.000–12.000 km",
    dato: "Separación típica 0,7–1,1 mm; la exacta está en el manual. Apriete de referencia 20–30 N·m en rosca de 14 mm con junta nueva, y siempre en motor frío.",
  },
  {
    punto: "Líquido de frenos",
    carro: "Cada 2 años",
    moto: "Cada 2 años",
    dato: "Se cambia por tiempo, no por kilometraje: absorbe humedad del aire. DOT 3, DOT 4 y DOT 5.1 son base glicol y se mezclan entre sí; DOT 5 es silicona y no.",
  },
  {
    punto: "Pastillas y discos",
    carro: "Revisar cada 10.000 km",
    moto: "Revisar cada 5.000 km",
    dato: "Cambiar la pastilla antes de que el material de fricción baje de 3 mm. El espesor mínimo del disco viene grabado en el disco (MIN TH); se mide con pie de rey.",
  },
  {
    punto: "Refrigerante",
    carro: "40.000–80.000 km o 2–5 años según tipo (IAT, OAT, HOAT)",
    moto: "Cada 2 años en modelos refrigerados por líquido",
    dato: "Mezcla 50/50 con agua desmineralizada, nunca agua sola. No se mezclan tecnologías distintas: el paquete de aditivos se anula.",
  },
  {
    punto: "Correa o cadena de distribución",
    carro: "Correa: 60.000–150.000 km según motor, o por años",
    moto: "Cadena: sin intervalo fijo, se revisa ruido y tensor",
    dato: "Este intervalo no se estira. En motor de interferencia, una correa rota dobla válvulas y el arreglo cuesta varias veces la correa.",
  },
  {
    punto: "Cadena de transmisión (moto)",
    carro: "No aplica",
    moto: "Lubricar cada 500–1.000 km · revisar con cada tanqueo",
    dato: "Holgura típica 25–35 mm en el punto medio del tramo inferior, sin peso encima; el valor exacto suele ir en la calcomanía del basculante. Se lubrica con la cadena tibia, después de rodar.",
  },
  {
    punto: "Presión de llantas",
    carro: "Cada 15 días y antes de cada viaje",
    moto: "Cada semana y antes de cada viaje",
    dato: "La presión correcta es la de la placa del vehículo (marco de la puerta o manual), no la máxima grabada en el flanco de la llanta. Se mide en frío.",
  },
  {
    punto: "Batería",
    carro: "Revisar cada 6 meses",
    moto: "Revisar cada 6 meses",
    dato: "12,6 V en reposo es carga completa; 12,4 V ya es media carga. Con el motor encendido el alternador debe entregar 13,8–14,4 V.",
  },
  {
    punto: "Filtro de combustible",
    carro: "30.000–60.000 km (los sumergidos en el tanque suelen ser de por vida)",
    moto: "15.000–20.000 km",
    dato: "Si el motor pierde fuerza en subida o a alta revolución, este filtro entra en la lista de sospechosos antes que el inyector.",
  },
  {
    punto: "Filtro de habitáculo",
    carro: "15.000 km o 1 año",
    moto: "No aplica",
    dato: "Es el que empaña los vidrios y baja el aire acondicionado cuando está tapado. Se cambia sin herramienta en casi todos los modelos.",
  },
  {
    punto: "Calibración de válvulas",
    carro: "Solo en motores sin taqué hidráulico; ver manual",
    moto: "10.000–20.000 km según modelo",
    dato: "Se mide en frío con galga de espesores y el pistón en punto muerto superior. Con taqué hidráulico no se calibra: si suena, el problema es otro.",
  },
  {
    punto: "Aceite de transmisión",
    carro: "Manual: 60.000–100.000 km · Automática: 30.000–100.000 según fabricante",
    moto: "Con el aceite de motor si comparten cárter",
    dato: "En automáticas, el aceite es específico del modelo y la marca; usar el genérico equivocado daña el convertidor.",
  },
  {
    punto: "Alineación y balanceo",
    carro: "Cada 10.000 km, al cambiar llantas o tras un golpe fuerte",
    moto: "Alineación de piñón y corona con cada ajuste de cadena",
    dato: "El desgaste irregular de la llanta es el síntoma: por dentro, por fuera o en dientes de sierra. Cada patrón apunta a una causa distinta.",
  },
  {
    punto: "Escape y catalizador",
    carro: "Revisar cada 20.000 km o ante ruido u olor nuevo",
    moto: "Revisar cada 10.000 km o ante ruido nuevo",
    dato: "Una fuga se ubica por sonido con el motor frío y las manos lejos del tubo. El catalizador no se perfora ni se retira: además de ilegal, dispara el código de la sonda de oxígeno.",
  },
];

export interface LecturaMultimetro {
  prueba: string;
  valor: string;
}

export const LECTURAS_MULTIMETRO: LecturaMultimetro[] = [
  { prueba: "Batería en reposo (12 h sin uso)", valor: "12,6–12,8 V" },
  { prueba: "Batería a media carga", valor: "12,4 V" },
  { prueba: "Durante el arranque, no debe caer de", valor: "9,6 V" },
  { prueba: "Alternador cargando, motor encendido", valor: "13,8–14,4 V" },
  { prueba: "Fuga parásita con todo apagado", valor: "< 50 mA" },
  { prueba: "Caída de tensión en un cable de masa", valor: "< 0,2 V" },
  { prueba: "Sonda lambda de zirconio en lazo cerrado", valor: "oscila 0,1–0,9 V" },
];
