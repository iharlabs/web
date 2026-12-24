// Empresa de ejemplo para las capturas de Turnos (datos inventados: «Vértice Comercial, S.L.», la misma de Flow).
// Uso, con la API de Turnos sin claves en el puerto 8787: npx tsx herramientas/turnos-semilla.ts
import { newProject, newEmployee, newYear } from '../../Turnos by Ihar Labs/src/model/defaults';
import type { Assignment, Project, ShiftDef } from '../../Turnos by Ihar Labs/src/model/types';

const API = 'http://127.0.0.1:8787/api';
const h = (hh: number, mm = 0) => hh * 60 + mm;

function build(): Project {
  const p = newProject('Vértice Comercial, S.L.', '1042', 2026);
  p.years['2027'] = newYear(2027);
  const turno = (code: string, x: Partial<ShiftDef>) => Object.assign(p.shifts.find((s) => s.code === code)!, x);
  turno('A', { m1: h(8), m2: h(15), label: 'Mañana' });
  turno('B', { m1: h(9), m2: h(14), label: 'Sábado' });
  turno('H', { t1: h(14), t2: h(21), label: 'Tarde' });
  turno('I', { t1: h(16), t2: h(21), label: 'Refuerzo' });
  turno('U', { m1: h(10), m2: h(14), t1: h(17), t2: h(20, 30), label: 'Partido' });

  const gente: [string, string, boolean?][] = [
    ['Alba García', '#1f3f8f', true], ['Mario López', '#c0392b'], ['Ana Ruiz', '#e67e22'], ['Elena Ortiz', '#4d7c0f', true], ['Lucas Pérez', '#0e7490'],
    ['Álvaro Martín', '#7c3aed'], ['Marta Sánchez', '#be185d'], ['Paula Díaz', '#a16207'], ['Juan Ibarra', '#555b66'],
  ];
  p.employees = gente.map(([name, color, encargado]) => newEmployee(name, { color, encargado: !!encargado }));

  const celda = (code: string): Assignment => code === 'VAC' ? { code, kind: 'VAC' } : { code, kind: p.shifts.find((s) => s.code === code)!.type };
  for (const year of [2026, 2027]) {
    const y = p.years[String(year)];
    const festivos = new Set(y.holidays.map((f) => f.date));
    p.employees.forEach((e, i) => {
      const fila: Record<string, Assignment> = {};
      for (let d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
        const iso = d.toISOString().slice(0, 10);
        const dia = d.getUTCDay(); // 0 domingo
        const semana = Math.floor((d.getTime() - Date.UTC(2026, 0, 5)) / 6048e5);
        const mes = d.getUTCMonth();
        if (dia === 0 || festivos.has(iso)) continue;
        // vacaciones: dos semanas repartidas por el año, distintas para cada persona
        const semAnyo = Math.floor((d.getTime() - Date.UTC(year, 0, 1)) / 6048e5);
        if (semAnyo === 4 + i * 5 || semAnyo === 30 + i || (mes === 11 && i === 5 && d.getUTCDate() >= 28)) { if (dia !== 6) fila[iso] = celda('VAC'); continue; }
        const manana = (semana + i) % 2 === 0;
        if (dia === 6) { if ((semana + i) % 3 === 0) fila[iso] = celda('B'); continue; }
        if (i === 6) { fila[iso] = celda('U'); continue; }              // jornada partida
        if (i === 8) { if (dia === 1 || dia === 3 || dia === 5) fila[iso] = celda('I'); continue; } // media jornada, de refuerzo
        if (i === 3 && dia === 3) continue;                              // libra los miércoles
        fila[iso] = celda(manana ? 'A' : 'H');
      }
      y.cells[e.id] = fila;
    });
    y.empParams[p.employees[8].id] = { jornada: 0.5, horasConvenio: null, horasPrevias: 0 };
    y.months[`${year}-12`] = { euros: null, operaciones: null, notas: 'Inventario el martes 29 por la tarde: refuerzo de 2 personas.' };
  }
  return p;
}

const doc = build();
const r = await fetch(`${API}/admin/pharmacies`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: doc.name, code: doc.code, email: '1042@ejemplo.test', password: 'demo-turnos-2026', data: doc }) });
if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
console.log('empresa', ((await r.json()) as { id: string }).id);
