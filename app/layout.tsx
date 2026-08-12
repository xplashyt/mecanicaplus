import type { Metadata } from "next";
import { Barlow, Oxanium, Saira_Stencil_One } from "next/font/google";

import "./globals.css";

// Stencil: la plantilla con la que se rotula un chasis. Va solo en titulares.
const stencil = Saira_Stencil_One({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--fuente-stencil",
});

// Oxanium tiene el aire del dial de un instrumento: aquí viven todas las cifras.
const dato = Oxanium({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--fuente-dato",
});

const cuerpo = Barlow({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--fuente-cuerpo",
});

export const metadata: Metadata = {
  title: "MecánicaPlus — Mantenimiento preventivo con especificación, no a ojo",
  description:
    "Tres rutinas de mantenimiento preventivo para moto y carro, de avanzado a experto: par de apriete, medición con instrumento y diagnóstico OBD-II.",
  metadataBase: new URL("https://mecanicaplus.co"),
  openGraph: {
    title: "MecánicaPlus — Mantenimiento preventivo de avanzado a experto",
    description:
      "Rutinas de servicio para moto y carro medidas con torquímetro, pie de rey, multímetro y escáner OBD-II.",
    locale: "es_CO",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-CO">
      <body
        className={`${stencil.variable} ${dato.variable} ${cuerpo.variable} font-cuerpo antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
