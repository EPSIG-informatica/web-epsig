// Festivos que se marcan en el calendario de reservas (/reunion). Copia de los que hay en Odoo
// (Empleados → Configuración → Días festivos / Ausencias públicas): los de toda la empresa y los
// del horario de Nando ("Soporte"). Odoo ya no ofrece horas esos días; esta lista solo sirve para
// pintarlos de otro color. Cuando se añadan los festivos de un año nuevo en Odoo, cópialos aquí.
const list: [date: string, name: string][] = [
  ["2026-12-07", "Puente de la Inmaculada"],
  ["2026-12-08", "Inmaculada Concepción"],
  ["2026-12-24", "Nochebuena"],
  ["2026-12-25", "Navidad"],
  ["2026-12-31", "Nochevieja"],
  ["2027-01-01", "Año Nuevo"],
  ["2027-01-06", "Epifanía del Señor"],
  ["2027-02-09", "Día de la Crosta (Pego)"],
  ["2027-03-19", "San José"],
  ["2027-03-26", "Viernes Santo"],
  ["2027-03-29", "Lunes de Pascua"],
  ["2027-05-01", "Fiesta del Trabajo"],
  ["2027-06-30", "Santísimo Ecce-Homo (Pego)"],
  ["2027-10-09", "Día de la Comunitat Valenciana"],
  ["2027-10-11", "Puente de la Fiesta Nacional"],
  ["2027-10-12", "Fiesta Nacional de España"],
  ["2027-11-01", "Todos los Santos"],
  ["2027-12-06", "Día de la Constitución"],
  ["2027-12-07", "Puente de la Inmaculada"],
  ["2027-12-08", "Inmaculada Concepción"],
  ["2027-12-24", "Nochebuena"],
  ["2027-12-25", "Navidad"],
  ["2027-12-31", "Nochevieja"],
];

/** Fecha "AAAA-MM-DD" → nombre del festivo. */
export const holidays: ReadonlyMap<string, string> = new Map(list);
