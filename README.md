# MecánicaPlus

Sitio de una página con siete cursos en video, pago único y checkout propio con tarjeta mediante la API REST de Wompi. Actualizado según `PROMPT-PLANTILLA.md`. Usa Next.js 14.2.35, React 18.3.1, TypeScript 5.5 y Tailwind 3.4.

## Ejecutar en Windows, macOS o Linux

Todo se ejecuta con Node y npm nativos del equipo.

```sh
npm install
npm run dev
```

Detén el servidor de desarrollo antes de compilar: ambos usan la carpeta `.next`.

```sh
npm run build
npm run typecheck
npm run start
```

La página se puede revisar sin llaves. En ese caso los contratos y el cifrado responden 503 con un mensaje de configuración legible, y el botón de pagar permanece deshabilitado.

## Configuración de Wompi

`.env.example` y `.env.local` contienen exactamente cuatro asignaciones vacías. Las cuatro llaves se obtienen en el panel de Wompi y deben pertenecer al mismo comercio y ambiente:

- `NEXT_PUBLIC_WOMPI_PUBLIC_KEY`: llave pública del comercio.
- `WOMPI_PRIVATE_KEY`: llave privada, solo en el servidor.
- `WOMPI_INTEGRITY_SECRET`: secreto para firmar monto y referencia.
- `WOMPI_EVENTS_SECRET`: secreto para verificar eventos entrantes.

El prefijo `pub_test_` selecciona sandbox. Para cobrar tarjetas reales se necesitan las cuatro llaves de producción. El correo `hola@mecanicaplus.co` y las 12 horas previstas para contactar al comprador están centralizados en `lib/contacto.ts`.

En el hosting, carga las variables en su panel y vuelve a desplegar. `.env.local` nunca se sube al repositorio. Configura la URL de eventos como `/api/wompi/webhook`. Se debe usar un comercio de Wompi por proyecto porque cada comercio conserva una única URL de eventos; este sitio solo registra referencias `mpv-`.

## Recorrido del pago

1. La bandeja inferior muestra exactamente cinco campos: correo, titular, número, vencimiento y CVC; luego aceptación y pago. Escape cierra, el fondo queda inerte y el foco empieza en correo.
2. `/api/wompi/acceptance` devuelve únicamente los enlaces de los contratos. El servidor obtiene tokens nuevos antes de crear cada transacción y nunca los entrega al navegador.
3. El navegador pide la llave pública de cifrado mediante `/api/wompi/tokenization-key`, que evita el problema CORS y aplica un tiempo máximo de 15 segundos.
4. La tarjeta se cifra como JWE RSA-OAEP-256 + A256GCM con Web Crypto. El POST de tokenización sale directamente del navegador a Wompi; número y CVC no llegan al servidor del sitio. Esta arquitectura por sí sola no certifica cumplimiento de PCI DSS.
5. `/api/wompi/pay` ignora cualquier monto del cliente, lee el curso del catálogo, calcula `priceCOP * 100`, firma la integridad y crea únicamente pagos CARD en COP y una cuota.
6. Los estados PENDING se consultan cada 2.500 ms por un máximo de cinco minutos. Cerrar cancela las consultas. El webhook firmado es la única confirmación de venta.
7. Un evento APPROVED con firma, referencia, monto, moneda y método correctos escribe una línea `[VENTA PAGADA]`. El registro y la entrega siguen siendo manuales.
8. La pantalla aprobada funciona como recibo: muestra correo, referencia, ID, copia de referencia y contacto con asunto preparado. No se envía correo automático; el vendedor contacta personalmente para coordinar la entrega.

Las referencias tienen la forma `mpv-<idPlan>-<timestamp>` y se leen desde la derecha; como los IDs también tienen prefijo, un ejemplo es `mpv-mpv-entrada-1789351722095`. Los precios son 4.000, 10.000, 25.000, 69.900, 100.000, 150.000 y 494.000 COP. Solo el curso de 69.900 tiene `popular: true`, sin convertir esa marca técnica en una afirmación comercial.

## Mensajes y pagos sin confirmar

- `DECLINED` representa un rechazo en la ruta de pago. `ERROR` representa un fallo de procesamiento. Ambos conservan íntegro `status_message`, y los detalles anidados se deduplican.
- `WS05` o «por motivos de seguridad» muestra «Pago rechazado por seguridad». Ese código no significa necesariamente que falten fondos ni confirma que exista fraude.
- «La transacción fue rechazada (Sandbox)» se presenta como un rechazo de prueba. Solo un mensaje explícito sobre una tarjeta no admitida en sandbox se explica como incompatibilidad de ambiente.
- Un error de red al crear no confirma que no hubo cobro. El sitio guarda referencia, ID si existe y correo en la pestaña, sin tarjeta ni token. No reintenta automáticamente; sin ID, soporte debe buscar la referencia en el panel antes de repetir.
- No se recopilan huellas del dispositivo, IP explícita ni señales de riesgo, y no hay avisos antifraude salientes. El webhook entrante firmado permanece como confirmación.

## Diseño y contenido

La dirección visual parte de una orden de taller: esmalte `#7D8880`, cárter `#1B211E`, chapa `#E9EAE4`, tinta `#131714`, amarillo torque `#FFCC00` y sello `#7A1E10`. Saira Stencil rotula títulos, Oxanium muestra medidas y Arial sostiene el texto. Las piezas recurrentes son chapas recortadas, órdenes de servicio, tornillos y bandejas; el torquímetro del hero aprieta hasta el clic y las galgas separan secciones.

Objetos de referencia: torquímetro, galga, vaso hexagonal, carraca, tornillo, bandeja de herramientas, orden de taller, etiqueta de aceite, disco de freno, cadena, multímetro y escáner OBD-II.

La hoja imprimible usa conversiones de unidades verificadas y aclara que ninguna cifra reemplaza la especificación del fabricante. La presión de llantas remite a la placa o manual del vehículo y la guía de bujías remite a la aplicación y tipo de asiento. Fuentes: NIST SP 811, NHTSA TireWise y NGK Spark Plug Installation.

## Verificación realizada el 14 de septiembre de 2026

- `npm install`, `npm run build` y `npm run typecheck`: correctos.
- Simulación local de API: catálogo, referencias, contratos sin tokens, JWE autenticado, monto alterado ignorado, aceptación ausente, estados, validaciones, webhook válido e inválido, duplicados y conexión incierta: correctos.
- Wompi sandbox real: contratos y llave de cifrado obtenidos; tokenización, creación y consulta completadas. Aprobada `12161667-1789351724-43949` con referencia `mpv-mpv-entrada-1789351722095`; rechazada `12161667-1789351730-91961` con referencia `mpv-mpv-entrada-1789351727862`. Son pruebas de sandbox y no movieron dinero real.
- El monto enviado por el cliente se alteró a 1 centavo y el servidor creó la transacción por 400.000 centavos, según el curso de 4.000 COP. Sin aceptación respondió 400 antes de crear una transacción.
- Navegador real: 360 y 1440 px sin desbordamiento horizontal; cinco campos, foco inicial en correo, validación del botón, cierre con Escape y restauración del desplazamiento. Sin avisos de hidratación ni errores de consola.
- Estados simulados en navegador: aprobado, rechazo de sandbox, WS05, incompatibilidad de ambiente y resultado incierto conservaron sus mensajes; la referencia se copió y el enlace de soporte incluyó el asunto. El sondeo se detuvo después de cerrar el checkout.
- Los servidores temporales se detuvieron y los puertos 3103 y 3203 quedaron libres.

`npm audit` reporta vulnerabilidades conocidas dentro de Next 14.2.35 y su cadena de dependencias. La plantilla exige Next 14.2.x y no existe un parche compatible disponible en el reporte; npm propone migrar a Next 16, cambio mayor que requiere una actualización separada antes de publicar en internet.

## Pendientes antes de vender

1. Confirmar y grabar el contenido de los siete cursos; validar temario, duración, módulos, alcance y requisitos que venían en el catálogo. No hay videos en este código.
2. Confirmar que el correo de soporte existe y que se puede cumplir el plazo. El vendedor revisa el panel de Wompi y entrega el acceso manualmente.
3. El `Set` del webhook no persiste, el log se pierde al reiniciar y varias instancias no comparten deduplicación. Hace falta persistencia antes de escalar ventas.
4. Revisar con un abogado el derecho de retracto y la reversión de pago de la Ley 1480 para contenido digital y la política de datos de la Ley 1581.
5. Migrar desde Next 14.2.x a una versión con soporte de seguridad y repetir todas las pruebas.
6. Cargar las cuatro llaves de producción en el hosting, configurar el webhook y volver a desplegar. Esta edición es local; no acredita una publicación ni un pago real.

## Documentación consultada

- [Tokenización de tarjetas](https://docs.wompi.co/docs/colombia/metodos-de-pago/)
- [Tokens de aceptación](https://docs.wompi.co/docs/colombia/tokens-de-aceptacion/)
- [Transacciones](https://docs.wompi.co/docs/colombia/transacciones/)
- [Datos de prueba de sandbox](https://docs.wompi.co/docs/colombia/datos-de-prueba-en-sandbox/)
- [NIST SP 811, factores de conversión](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)
- [NHTSA TireWise](https://www.nhtsa.gov/vehicle-safety/tires)
- [NGK Spark Plug Installation](https://ngksparkplugs.com/en/resources/spark-plug-installation)
