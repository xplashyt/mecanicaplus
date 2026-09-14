import type { Config } from "tailwindcss";

/**
 * REGLA DE CONTRASTE (la superficie dominante es de valor MEDIO, así que hay que
 * escribirla y respetarla). Medido como razón de contraste WCAG:
 *
 * Sobre `esmalte` #7D8880 (superficie dominante):
 *   tinta   #131714 -> 5.0:1  ->  ÚNICO color permitido para texto pequeño.
 *   carter  #1B211E -> 4.4:1  ->  solo titulares grandes, bordes y rellenos.
 *   chapa / torque / alerta   ->  PROHIBIDOS como texto: 3.7:1 y menos.
 *   La jerarquía sobre esmalte se hace con peso, tamaño y tracking, no con grises.
 *
 * Sobre `carter` #1B211E (paneles oscuros, motivo firma, bloques de datos):
 *   chapa   #E9EAE4 -> 13.5:1   texto de cualquier tamaño
 *   humo    #9AA39C ->  6.4:1   texto pequeño secundario
 *   torque  #FFCC00 -> 10.8:1   cifras y rótulos de acento
 *   alerta  #F0673A ->  5.3:1   errores y estados rechazados
 *
 * Sobre `chapa` #E9EAE4 (la hoja de referencia impresa):
 *   tinta   #131714 -> 14.9:1   |  carter #1B211E -> 13.5:1
 *   sello   #7A1E10 ->  8.7:1   el sello rojo vive SOLO en la hoja clara
 *
 * Relleno de acento: fondo `torque` con texto `tinta` -> 12.2:1 (botón principal).
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "check-bg": "#E9EAE4",
        "check-paper": "#FFFFFF",
        "check-ink": "#131714",
        "check-muted": "#465149",
        "check-line": "#7D8880",
        "check-accent": "#7A1E10",
        esmalte: "#7D8880",
        esmalteAlto: "#8C968E",
        esmalteBajo: "#6E7A73",
        carter: "#1B211E",
        carterAlto: "#262E29",
        chapa: "#E9EAE4",
        tinta: "#131714",
        humo: "#9AA39C",
        torque: "#FFCC00",
        alerta: "#F0673A",
        sello: "#7A1E10",
      },
      fontFamily: {
        stencil: ["var(--fuente-stencil)", "sans-serif"],
        dato: ["var(--fuente-dato)", "monospace"],
        cuerpo: ["Arial", "sans-serif"],
        datos: ["var(--fuente-dato)", "monospace"],
      },
      borderRadius: {
        none: "0",
      },
      maxWidth: {
        taller: "82rem",
      },
    },
  },
  plugins: [],
};

export default config;
