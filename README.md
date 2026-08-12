# MecánicaPlus

Sitio de una página que vende tres rutinas de mantenimiento preventivo (moto y carro),
con pago con **tarjeta y Nequi** integrado contra la API REST de Wompi. El comprador
nunca sale del sitio.

- Next.js 14 (App Router) + TypeScript estricto + Tailwind 3.
- Sin base de datos, sin login, sin panel de administración y **sin proveedor de correo**.
- Todo corre nativo en el sistema operativo: nada de Docker, docker-compose ni WSL.

```bash
npm install
npm run dev      # http://localhost:3000
```

Antes de que el pago funcione hay que llenar las cuatro llaves de `.env.local`
(están comentadas paso a paso ahí mismo). Sin llaves, la página se ve completa y el
checkout abre, pero `/api/wompi/acceptance` responde 502 y el cobro no se puede crear.

---

## Cómo funciona el pago

```
Navegador                          Servidor (Next)                    Wompi
---------                          ---------------                    -----
tokeniza la tarjeta  ─────────────────────────────────────────────▶  POST /tokens/cards
  (llave pública; el número y el CVC
   NO pasan por nuestro servidor)

POST /api/wompi/pay  ───────────▶  deriva el plan de la referencia
  { referencia, nombre,            calcula el monto del catálogo
    correo, token | celular,       pide los tokens de aceptación  ──▶  GET /merchants/{pub}
    acceptedTerms }                firma la integridad (sha256)
                                   crea la transacción  ───────────▶  POST /transactions
                     ◀───────────  { id, status }

sondea cada 2500 ms  ───────────▶  GET /api/wompi/status/[id]  ─────▶  GET /transactions/{id}
  (máximo 5 minutos, y muere si
   se cierra la bandeja)

                                   POST /api/wompi/webhook  ◀───────  evento de Wompi
                                   verifica la firma del evento
                                   si APPROVED: una línea [VENTA PAGADA] en el log
```

Reglas que no se negocian, y por qué:

1. **Nada de widget ni Web Checkout.** El formulario es nuestro y habla contra la API
   REST, así que el comprador no se va del sitio ni pierde el hilo.
2. **Tarjeta y Nequi únicamente.** PSE y Bancolombia Transfer obligan a redirigir al
   banco: es donde se pierden los pagos.
3. **La tarjeta se tokeniza en el navegador** (`lib/wompi-client.ts`). El número y el
   CVC nunca tocan nuestro servidor ni nuestros logs: eso nos deja fuera del alcance
   pesado de PCI DSS. No mover esa llamada al backend.
4. **El monto lo pone el servidor.** El navegador manda solo el token (o el celular de
   Nequi), el nombre, el correo y la referencia. `/api/wompi/pay` deriva el plan desde
   la referencia y calcula `priceCOP * 100`. Un monto que venga del cliente se ignora.
5. **La firma de integridad** es `sha256(referencia + montoEnCentavos + moneda + secreto)`.
   Verificar el orden contra la documentación vigente de Wompi antes de producción.
6. **Los tokens de aceptación caducan a la hora**: se piden en el servidor justo antes
   de cobrar y al navegador solo le llegan los *permalinks* de los contratos. Si
   `acceptedTerms !== true`, el servidor responde 400.
7. **El webhook es la única fuente de verdad.** Verifica la firma del evento con
   `timingSafeEqual`, responde 401 si no cuadra, y solo actúa con
   `transaction.status === "APPROVED"`. No manda correos: escribe una línea
   `[VENTA PAGADA]` con curso, referencia, id de transacción, correo, monto y medio de
   pago. Con la firma verificada responde 200 siempre, para que Wompi no reintente.
8. **El estado que ve el navegador es cosmético.** Si el sondeo se agota a los 5
   minutos, la pantalla no dice "falló": dice que sigue en proceso y que el acceso
   llega igual.

**La referencia** es `<idPlan>-<timestamp>` (`mpv-medio-1737300000000`) y se parsea
**desde la derecha**, porque el id del plan tiene guiones. El correo del comprador no
cabe en la referencia (Wompi la exige alfanumérica): viaja como `customer_email` y
vuelve intacto en el webhook.

**Un comercio de Wompi por proyecto.** La URL de eventos es una sola por comercio: si
dos proyectos la comparten, cada webhook ignora las referencias con otro prefijo y solo
uno se enteraría de su venta.

---

## Decisiones de diseño

La dirección visual sale del taller, no de una plantilla:

- **Superficie de valor medio**: esmalte de máquina de taller (`esmalte #7D8880`), con
  paneles de cárter (`carter #1B211E`) y la hoja de servicio impresa (`chapa #E9EAE4`).
  Por ser una superficie media, la regla de contraste está escrita como comentario en
  `tailwind.config.ts` y se respeta: sobre esmalte el único color de texto pequeño es
  `tinta`; el amarillo `torque` solo vive sobre cárter o como relleno con texto oscuro.
- **Tipografía**: display de plantilla pintada (Saira Stencil One), cifras en dial de
  instrumento (Oxanium, con `tabular-nums`) y cuerpo señalético (Barlow).
- **Geometría**: radio 0, bordes de 2 px y chapa achaflanada con `clip-path`
  (`.chaflan`), con tornillos hexagonales rematando los paneles.
- **Motivo firma** (`components/Torquimetro.tsx`): la escala de la llave de torque. La
  animación de carga reproduce el gesto real —apretar hasta el clic—: la aguja recorre
  la escala desde el cero y se detiene exactamente en 110 N·m, que es el valor que
  afirma el texto, y ahí aparece el CLIC. Dura 700 ms y desaparece entera con
  `prefers-reduced-motion`.
- **Separador de secciones** (`components/GalgaSeparador.tsx`): el juego de galgas de
  espesores abierto en abanico, con los espesores rotulados.
- **Iconos** (`components/Iconos.tsx`): SVG hechos a mano con polígonos, todos derivados
  de una pieza real (bujía, filtro, disco y pastilla, eslabones, manómetro, batería,
  escáner OBD-II, galga). Sin librerías de iconos y sin emojis.
- **Checkout** (`components/CheckoutPanel.tsx`): bandeja que sube desde el borde
  inferior, como el cajón de la caja de herramientas, con los campos repartidos en
  compartimentos. `role="dialog"`, `aria-modal`, cierre con Escape, bloqueo del scroll
  del fondo y foco en el primer campo.
- **Jerga en los rótulos**: orden de trabajo, puntos de servicio, herramienta mínima,
  alcance, comprobante, en el elevador, salida de taller. Un mismo objeto se llama
  igual en toda la página.
- **Las tarjetas se diferencian por datos verdaderos**: puntos de revisión, módulos,
  duración y herramienta mínima. La barra de "alcance" es esa cifra, no un adorno.

La **hoja de servicio** (`lib/mantenimiento.ts`) son intervalos y medidas de uso
general publicados por fabricantes y manuales de taller. Está rotulada como *punto de
partida* a propósito: el manual del vehículo es el que manda, y así lo dice la página.

---

## Pendientes reales antes de vender

1. **La entrega es manual.** Nadie manda el acceso automáticamente: cuando entra una
   venta te enteras por el panel de Wompi (que ya notifica y muestra el correo del
   comprador) o por la línea `[VENTA PAGADA]` del log. Tú mandas el acceso a ese
   correo. Si eso deja de ser sostenible, ahí sí vale la pena automatizar.
2. **El contenido hay que grabarlo.** El catálogo de `lib/plans.ts` describe módulos,
   duración y puntos de revisión que todavía no existen en video. Los números tienen
   que cuadrar con lo que grabes, o la página miente.
3. **El log se pierde al reiniciar** y el `Set` que evita la línea repetida del webhook
   vive en memoria: con varias instancias o tras un despliegue no garantiza nada. Es
   informativo, no contable.
4. **Revisar con un abogado**: derecho de retracto y reversión del pago del Estatuto del
   Consumidor (Ley 1480 de 2011) aplicados a contenido digital, y la política de
   tratamiento de datos personales de la Ley 1581 de 2012. La página hoy no publica
   política de datos ni términos propios.
5. **Verificar la firma de integridad** contra la documentación vigente de Wompi, y
   probar en sandbox el flujo completo de Nequi (aprobado, rechazado y expirado).
6. **Correo de contacto**: `lib/contacto.ts` tiene `hola@mecanicaplus.co`. Ese buzón
   tiene que existir y alguien tiene que contestarlo dentro de las horas prometidas
   (`HORAS_DE_ENTREGA`), porque es el único canal de soporte y de entrega.

## Verificado

`npm run build` y `npx tsc --noEmit` pasan limpio con `strict: true`. Lo demás se
revisó en Chromium de verdad (Playwright headless, instalado **fuera** del proyecto para
no meter dependencias de prueba en `package.json`):

- Sin scroll horizontal a 360 px ni a 1440 px (`scrollWidth === clientWidth`). La tabla
  ancha solo desplaza dentro de su propio contenedor.
- Consola sin avisos de hidratación. Los 502 de `/api/wompi/acceptance` son esperados
  mientras no haya llaves.
- La aguja del torquímetro termina exactamente en el valor que afirma el texto, el CLIC
  queda visible, y con `prefers-reduced-motion` no hay animación pero sí el estado final.
- Bandeja: `aria-modal`, foco en el primer campo, scroll del fondo bloqueado al abrir y
  liberado al cerrar con Escape.
- El botón de pagar sigue deshabilitado sin términos aceptados, con los correos
  distintos y con un celular de Nequi que no empieza por 3; `aria-pressed` sigue al
  medio de pago elegido.
- Pantalla de pago aprobado: se probó interceptando la respuesta de `/api/wompi/pay`
  (el código del sitio es el real, solo se simuló lo que contesta la pasarela). Muestra
  correo, referencia, id de transacción y valor, el `mailto` lleva la referencia en el
  asunto y el botón deja la referencia en el portapapeles.
- No hay dependencias de correo en `package.json`, ni `console.log` con datos de tarjeta.

**Lo que no está probado contra Wompi**: el cobro real, el webhook y el estado PENDING de
Nequi. Eso exige las llaves de sandbox en `.env.local`.
