# Web de Ihar Labs (iharlabs.com)

Software e IA para pymes sin humo: el ecosistema (Flow, Turnos, Tareas, Documentos y Copiloto) y, como segunda vía,
automatizaciones y aplicaciones a medida. Sin formación ni asesoría por horas. El diseño está explicado en `DESIGN.md`.

Página estática: `index.html`, `flow/`, `estilos.css`, `web.js`, `legal/`, `img/` y `fuentes/`.
Sin cookies ni analítica, sin llamadas a terceros (la fuente Archivo va incluida).

## Verla en su ordenador

```bash
npm run dev
```

Abre http://localhost:5190.

## Qué hay en cada sitio

- **Textos:** `index.html`. Legal: `legal/aviso-legal.html` y `legal/privacidad.html` (los datos de la
  sociedad son los de `src/model/marca.ts` de Flow: Farmaconsultores Gestión y Formación, S.L.).
- **Estado de cada módulo:** en `index.html`, sección `#ecosistema`, en la etiqueta `.estado` de cada tarjeta. Hay que
  cambiarla cuando un módulo salga (y los paquetes y las preguntas, que lo repiten).
- **Ejemplos por negocio:** en `index.html`, sección `#ejemplos`. Cada caso tiene enlace directo para
  redes: `iharlabs.com/?caso=taller` (bar, tienda, asesoria, clinica, reformas).
- **Formulario con un tema ya elegido:** `iharlabs.com/?interes=flow#contacto` (o `turnos`).
- **Formulario:** en `index.html`, `<form id="form-contacto" data-endpoint="" data-clave="">`.
  Sin `data-endpoint`, abre el correo del visitante con el mensaje escrito para hola@iharlabs.com.
  Con un servicio de formularios (p. ej. Web3Forms: `data-endpoint="https://api.web3forms.com/submit"`
  y su clave pública en `data-clave`), se envía sin salir de la página.
- **Capturas de Flow:** con datos inventados («Vértice Comercial, S.L.»). Para rehacerlas, con Flow
  sin claves en marcha (API 8791 y Vite 5181):

```bash
npx tsx herramientas/flow-semilla.ts
```

```bash
npm run capturas
```

```bash
npm run optimizar
```

- **Capturas de Turnos:** con la misma empresa inventada. Con Turnos sin claves en marcha (API 8787 y Vite 5174):
  `npx tsx herramientas/turnos-semilla.ts`, `node herramientas/capturar-turnos.mjs` y `npm run optimizar`.
- **Las capturas van en negro**. En Flow es el color de marca de la empresa de ejemplo
  (`COLOR_MARCA=#0a0a0a` al lanzar la semilla). Turnos no tiene color de marca: el negro se pone solo para la foto.
- `npm run optimizar` también convierte `img/flow/icono-flow.png`: hay que devolverlo desde `herramientas/originales/flow`.
- `herramientas/ver.mjs` y `herramientas/pagina-entera.mjs`: fotos de la web para revisarla.

## Publicación

- Publicada con GitHub Pages desde el repositorio público iharlabs/web (rama main); DNS en Hostinger: 4 registros A a GitHub y www → iharlabs.github.io.
- Formulario: conectado a Web3Forms (cuenta de igor@iharlabs.com); los mensajes llegan a ese buzón.
