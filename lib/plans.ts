export interface Plan {
  id: string;
  name: string;
  priceCOP: number;
  modules: number;
  summary: string;
  includes: string[];
  popular?: boolean;
  minutos: number;
  puntos: number;
  herramienta: string;
}

export const PLANS: Plan[] = [
  {
    "id": "mpv-entrada",
    "name": "Rutina A — Fluidos, filtros y par de apriete",
    "priceCOP": 4000,
    "modules": 6,
    "minutos": 132,
    "puntos": 26,
    "herramienta": "Juego de llaves, torquímetro de 20–210 N·m, recipiente de drenaje",
    "summary": "El servicio de rutina hecho con especificación: cada tapón, cada filtro y cada tuerca al par que dice el manual.",
    "includes": [
      "Cómo leer la tabla de servicio del manual y armar tu propio calendario por kilometraje",
      "Cambio de aceite y filtro en moto y carro: procedimiento, temperatura de servicio y torque según el fabricante",
      "Viscosidad SAE y especificación API/JASO: qué significa cada número del envase",
      "Filtro de aire, filtro de habitáculo y filtro de combustible: revisión, criterio de cambio y montaje",
      "Uso del torquímetro: precarga, secuencia en estrella y por qué no se afloja con él",
      "Registro de servicio: qué anotar para que el vehículo tenga historia"
    ]
  },
  {
    "id": "mpv-basico",
    "name": "Rutina A+ — Transmisión, diferencial y refrigerante",
    "priceCOP": 10000,
    "modules": 5,
    "minutos": 98,
    "puntos": 19,
    "herramienta": "Todo lo de la Rutina A, más embudo de purga y engrasadora manual",
    "summary": "Los fluidos que la Rutina A no cubre: transmisión, diferencial y el sistema de refrigeración, con el procedimiento correcto para cada uno.",
    "includes": [
      "Nivel y cambio de aceite de transmisión manual y de diferencial",
      "Servicio de transmisión automática: cuándo sí y cuándo no tocarla en casa",
      "Refrigerante: tipo correcto según el fabricante y por qué no se mezclan tecnologías distintas",
      "Purga de aire del sistema de refrigeración después de un cambio",
      "Grasa de chasis: puntos de engrase y cada cuánto"
    ]
  },
  {
    "id": "mpv-inicio",
    "name": "Rutina A++ — Eléctrico básico sin escáner",
    "priceCOP": 25000,
    "modules": 5,
    "minutos": 90,
    "puntos": 17,
    "herramienta": "Todo lo de la Rutina A, más juego de fusibles de repuesto y cepillo para terminales",
    "summary": "Fusibles, relés y batería: el eléctrico que se resuelve sin escáner ni multímetro, antes de llegar al diagnóstico con datos.",
    "includes": [
      "Caja de fusibles: cómo leer el diagrama e identificar el que se quemó",
      "Relés: qué hacen y cómo probarlos por sustitución",
      "Batería: limpieza de terminales, torque de bornes y cuándo reemplazarla por edad",
      "Cambio de bombillos y luces: focos, direccionales y su fusible asociado",
      "Cargador y arrancador de batería: uso seguro y errores que la dañan"
    ]
  },
  {
    "id": "mpv-medio",
    "name": "Rutina B — Frenos, suspensión y transmisión",
    "priceCOP": 69900,
    "modules": 9,
    "minutos": 214,
    "puntos": 41,
    "popular": true,
    "herramienta": "Todo lo de la Rutina A, más pie de rey, galga de espesores y llave de purga",
    "summary": "Medir en vez de adivinar: espesores, holguras y recorridos con instrumento, y purga de frenos sin dejar aire.",
    "includes": [
      "Pastillas y discos: medición del espesor frente al límite de servicio del fabricante",
      "Purga y líquido de frenos: secuencia del fabricante, especificación DOT y límites del trabajo en casa",
      "Cadena de moto: holgura, alineación y lubricación según su manual",
      "Rodamientos, terminales, bujes y amortiguadores: revisión de juegos, desgaste y fugas",
      "Embrague de moto: juego libre del cable y punto de agarre",
      "Llantas: presión en frío según la placa y lectura del desgaste irregular",
      "Criterios de descarte y hoja de medidas para documentar la revisión"
    ]
  },
  {
    "id": "mpv-avanzado",
    "name": "Rutina B+ — Alineación y balanceo",
    "priceCOP": 100000,
    "modules": 6,
    "minutos": 130,
    "puntos": 24,
    "herramienta": "Todo lo de la Rutina B",
    "summary": "Todo lo de la Rutina B más el criterio para saber si tu vehículo necesita alineación o balanceo antes de pagar por uno.",
    "includes": [
      "Todo el contenido de la Rutina B",
      "Síntomas de desalineación: desgaste en diagonal, tirón al soltar el timón",
      "Síntomas de desbalanceo: vibración por rango de velocidad",
      "Rotación de llantas: patrón correcto según tracción delantera, trasera o 4x4",
      "Qué mostrarle al técnico para que no te cambien lo que no es"
    ]
  },
  {
    "id": "mpv-experto",
    "name": "Rutina B++ — Escape y emisiones sin escáner",
    "priceCOP": 150000,
    "modules": 6,
    "minutos": 125,
    "puntos": 23,
    "herramienta": "Todo lo de la Rutina B",
    "summary": "El sistema de escape y las emisiones que se revisan sin escáner: antes del diagnóstico completo con datos en vivo de la Rutina C.",
    "includes": [
      "Todo el contenido de la Rutina B",
      "Fugas de escape: cómo ubicarlas por sonido y por humo",
      "Convertidor catalítico: síntomas de obstrucción y por qué no se debe perforar",
      "Sensor de oxígeno: función básica, sin entrar todavía a leer PID",
      "Silenciador y resonador: cuándo es estético y cuándo es seguridad"
    ]
  },
  {
    "id": "mpv-pro",
    "name": "Rutina C — Diagnóstico OBD-II y sistema eléctrico",
    "priceCOP": 494000,
    "modules": 12,
    "minutos": 288,
    "puntos": 58,
    "herramienta": "Todo lo anterior, más escáner OBD-II, multímetro y pinza amperimétrica",
    "summary": "Del síntoma a la causa con datos en vivo: códigos, PID, voltajes y caídas de tensión, sin cambiar piezas a ver si pega.",
    "includes": [
      "Códigos DTC, freeze frame y monitores de emisiones: conservar la evidencia antes de borrar",
      "PID en vivo: sonda lambda, MAF, avance y correcciones de combustible",
      "Fallos por cilindro, lectura de bujías e inyección: pruebas antes de reemplazar piezas",
      "Multímetro: continuidad, caída de tensión y comprobación de masas",
      "Batería, alternador y consumo parásito: pruebas según el sistema del vehículo",
      "Refrigeración y distribución: presión, termostato y límites de servicio",
      "Protocolo de diagnóstico repetible y trabajos que requieren un taller equipado"
    ]
  }
];

export function findPlan(id: string): Plan | undefined { return PLANS.find(plan => plan.id === id); }
export function formatCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);
}
export function formatDuracion(minutos: number): string {
  const horas = Math.floor(minutos / 60); const resto = minutos % 60;
  return horas === 0 ? `${resto} min` : resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}
