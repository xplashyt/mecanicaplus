export interface Conversion { magnitud: string; desde: string; factor: string; ejemplo: string; }

// Factores NIST SP 811, redondeados para lectura. No son especificaciones de servicio.
export const CONVERSIONES: Conversion[] = [
  { magnitud: "Par de apriete", desde: "lbf·ft → N·m", factor: "× 1,35582", ejemplo: "10 lbf·ft ≈ 13,56 N·m" },
  { magnitud: "Par de apriete", desde: "lbf·in → N·m", factor: "× 0,112985", ejemplo: "10 lbf·in ≈ 1,13 N·m" },
  { magnitud: "Presión", desde: "psi → kPa", factor: "× 6,89476", ejemplo: "30 psi ≈ 206,84 kPa" },
  { magnitud: "Presión", desde: "bar → kPa", factor: "× 100", ejemplo: "2 bar = 200 kPa" },
  { magnitud: "Longitud", desde: "in → mm", factor: "× 25,4", ejemplo: "0,010 in = 0,254 mm" },
  { magnitud: "Volumen", desde: "US qt → L", factor: "× 0,946353", ejemplo: "4 US qt ≈ 3,79 L" },
  { magnitud: "Distancia", desde: "mi → km", factor: "× 1,609344", ejemplo: "5.000 mi ≈ 8.047 km" },
  { magnitud: "Temperatura", desde: "°F → °C", factor: "(°F − 32) ÷ 1,8", ejemplo: "212 °F = 100 °C" },
];

export const FUENTES = {
  nist: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8",
  llantas: "https://www.nhtsa.gov/vehicle-safety/tires",
  bujias: "https://ngksparkplugs.com/en/resources/spark-plug-installation",
};
