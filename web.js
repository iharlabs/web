// Ihar Labs · software e IA para pymes. Sin cookies ni rastreo.
// Aquí van la cabecera y su menú, las pestañas de ejemplos, las pantallas de Flow y el formulario.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // año del pie
  $$('[data-anyo]').forEach((e) => { e.textContent = String(new Date().getFullYear()); });

  // la cabecera marca su borde al bajar; en pantallas estrechas el menú se abre con un botón
  const barra = $('.barra');
  if (barra) {
    const mirar = () => barra.toggleAttribute('data-movido', scrollY > 24); mirar(); addEventListener('scroll', mirar, { passive: true });
    const boton = $('.barra-menu', barra);
    const abrir = (si) => { barra.toggleAttribute('data-abierto', si); boton.setAttribute('aria-expanded', String(si)); };
    boton?.addEventListener('click', () => abrir(!barra.hasAttribute('data-abierto')));
    $('.menu', barra)?.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && barra.hasAttribute('data-abierto')) { abrir(false); boton.focus(); } });
  }


  // pestañas (pasos, qué hacemos, aplicaciones, ejemplos): cada una enseña el panel de su aria-controls
  const elegir = (b, foco) => {
    const hermanas = $$('[role=tab]', b.parentElement);
    hermanas.forEach((x, i) => {
      const si = x === b;
      x.setAttribute('aria-selected', String(si)); x.tabIndex = si ? 0 : -1;
      x.toggleAttribute('data-hecho', i < hermanas.indexOf(b));
      document.getElementById(x.getAttribute('aria-controls')).hidden = !si;
    });
    if (foco) b.focus();
  };
  const conPanel = (e) => { const b = e.target.closest?.('[role=tab][aria-controls]'); return b; };
  document.addEventListener('click', (e) => {
    const b = conPanel(e); if (b) elegir(b);
  });
  document.addEventListener('keydown', (e) => {
    const b = conPanel(e); if (!b) return;
    const hermanas = $$('[role=tab]', b.parentElement);
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!paso) return;
    e.preventDefault(); elegir(hermanas[(hermanas.indexOf(b) + paso + hermanas.length) % hermanas.length], true);
  });
  // desde redes se puede enlazar a un caso: iharlabs.com/?caso=taller
  const ejemplos = $('#ejemplos');
  if (ejemplos) {
    const caso = new URLSearchParams(location.search).get('caso');
    const tab = caso && $$('.chips [role=tab]', ejemplos).find((x) => x.id === `tab-${caso}`);
    if (tab) { elegir(tab); ejemplos.scrollIntoView(); }
  }

  // pestañas de pantallas: cambia la imagen al pulsar
  $$('.pestanas').forEach((grupo) => {
    const pant = $('.pant', grupo.parentElement);
    const botones = $$('button', grupo);
    const elegir = (b) => {
      botones.forEach((x) => { x.setAttribute('aria-selected', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
      const nueva = new Image();
      nueva.onload = () => { pant.src = b.dataset.img; pant.alt = b.dataset.alt || ''; };
      nueva.src = b.dataset.img;
    };
    botones.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; });
    grupo.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-selected') !== 'true') elegir(b); });
    grupo.addEventListener('keydown', (e) => {
      const i = botones.indexOf(document.activeElement); if (i < 0) return;
      const j = e.key === 'ArrowRight' ? (i + 1) % botones.length : e.key === 'ArrowLeft' ? (i - 1 + botones.length) % botones.length : -1;
      if (j >= 0) { e.preventDefault(); botones[j].focus(); elegir(botones[j]); }
    });
  });

  // el mes de ejemplo de Flow: al mover el día se recalcula el saldo
  const mes = $('#mes');
  if (mes) {
    const dias = $$('[data-dia]', mes);
    const mando = $('#mes-dia', mes);
    const idea = $('.mes-idea button', mes);
    const APLAZADO = 25;
    $$('.mes-mando, .mes-idea', mes).forEach((x) => { x.hidden = false; });
    const euros = (n) => `${String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, '.')} €`;
    const pintar = () => {
      const hoy = Number(mando.value);
      const aplaza = idea.getAttribute('aria-pressed') === 'true';
      let saldo = Number(mes.dataset.saldo);
      dias.forEach((li) => {
        const d = Number(li.dataset.dia);
        const fuera = aplaza && d === APLAZADO;
        if (d <= hoy && !fuera) saldo += Number(li.dataset.importe || 0);
        li.classList.toggle('es-hoy', d === hoy);
        li.classList.toggle('por-venir', d > hoy);
        li.classList.toggle('fuera', fuera);
      });
      const texto = `${saldo < 0 ? 'Te faltan' : 'Tienes'} ${euros(saldo)}`;
      const { que, importe } = dias[hoy - 1].dataset;
      const pasa = !que ? '' : aplaza && hoy === APLAZADO ? ` · ${que}, el mes que viene` : ` · ${que} ${importe < 0 ? '−' : '+'}${euros(Number(importe))}`;
      $('[data-mes-dia]', mes).textContent = `El día ${hoy}${pasa}`;
      const b = $('[data-mes-saldo]', mes); b.textContent = texto; b.classList.toggle('mal', saldo < 0);
      mando.setAttribute('aria-valuetext', `Día ${hoy}. ${texto}`);
    };
    mando.addEventListener('input', pintar);
    $('.mes-dias', mes).addEventListener('click', (e) => { const li = e.target.closest('[data-dia]'); if (li) { mando.value = li.dataset.dia; pintar(); } });
    idea.addEventListener('click', () => { const si = idea.getAttribute('aria-pressed') !== 'true'; idea.setAttribute('aria-pressed', String(si)); if (si) mando.value = '28'; pintar(); });
    pintar();
  }

  // los enlaces con data-interes dejan elegido el tema en el formulario
  const form = $('#form-contacto');
  $$('[data-interes]').forEach((a) => a.addEventListener('click', () => {
    const sel = form?.elements.interes; if (!sel) return;
    const op = [...sel.options].find((x) => x.text === a.dataset.interes); if (op) sel.value = op.value;
  }));
  // se puede llegar con ?interes=flow (o turnos): el formulario ya sale con eso elegido
  const pedido = new URLSearchParams(location.search).get('interes');
  if (form && pedido) {
    const op = [...form.elements.interes.options].find((x) => x.text.toLowerCase().startsWith(pedido.toLowerCase())); if (op) form.elements.interes.value = op.value;
  }

  // formulario: validación en texto, envío por Web3Forms; sin servicio, abre el correo del visitante
  if (form) {
    const estado = $('.form-estado', form);
    const decir = (t, clase = '') => { estado.textContent = t; estado.className = `form-estado ${clase}`.trim(); };
    const marcar = (campo, texto) => {
      campo.classList.add('mal'); campo.setAttribute('aria-invalid', 'true');
      let p = campo.parentElement.querySelector('.campo-error');
      if (!p) { p = document.createElement('p'); p.className = 'campo-error'; campo.parentElement.appendChild(p); }
      p.textContent = texto;
    };
    const limpiar = () => { $$('.mal', form).forEach((x) => { x.classList.remove('mal'); x.removeAttribute('aria-invalid'); }); $$('.campo-error', form).forEach((x) => x.remove()); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = form.elements;
      limpiar();
      const errores = [];
      if (!f.nombre.value.trim()) errores.push([f.nombre, 'Escribe tu nombre.']);
      if (!f.correo.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo.value.trim())) errores.push([f.correo, 'Escribe un correo como nombre@empresa.com.']);
      if (!f.mensaje.value.trim()) errores.push([f.mensaje, 'Cuéntanos en una o dos frases en qué podemos ayudarte.']);
      if (!f.privacidad.checked) errores.push([f.privacidad, 'Marca la casilla para que podamos responderte.']);
      if (errores.length) { errores.forEach(([c, t]) => marcar(c, t)); decir('Falta algo: revisa lo marcado.', 'error'); errores[0][0].focus(); return; }
      if (f.botcheck.checked) return;

      const datos = { nombre: f.nombre.value.trim(), empresa: f.empresa.value.trim(), correo: f.correo.value.trim(), telefono: f.telefono.value.trim(), interes: f.interes.value, mensaje: f.mensaje.value.trim() };
      const asunto = `Web · ${datos.interes} · ${datos.empresa || datos.nombre}`;
      if (!form.dataset.endpoint || !form.dataset.clave) {
        const cuerpo = `Nombre: ${datos.nombre}\nEmpresa: ${datos.empresa}\nCorreo: ${datos.correo}\nTeléfono: ${datos.telefono}\nLe interesa: ${datos.interes}\n\n${datos.mensaje}`;
        location.href = `mailto:hola@iharlabs.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
        decir('Se ha abierto tu correo con el mensaje escrito. Solo falta pulsar «Enviar».', 'ok');
        return;
      }
      const boton = $('button[type=submit]', form);
      boton.disabled = true; decir('Enviando…');
      try {
        const r = await fetch(form.dataset.endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: form.dataset.clave, subject: asunto, from_name: 'Web de Ihar Labs', replyto: datos.correo, ...datos }),
        });
        if (!r.ok) throw new Error(String(r.status));
        form.reset(); decir('Recibido. Te escribimos en un día laborable para quedar en una videollamada de 30 minutos.', 'ok');
      } catch {
        decir('No se ha podido enviar. Escríbenos a hola@iharlabs.com y te respondemos igual.', 'error');
      } finally { boton.disabled = false; }
    });
  }
})();
