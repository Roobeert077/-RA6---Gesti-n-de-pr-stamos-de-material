const STORAGE_KEY = 'prestamos_material_aula';

const form = document.getElementById('prestamoForm');
const nombreAlumnoInput = document.getElementById('nombreAlumno');
const cicloSelect = document.getElementById('ciclo');
const materialSelect = document.getElementById('material');
const turnoInputs = document.querySelectorAll('input[name="turno"]');
const devueltoInput = document.getElementById('devuelto');
const tablaPrestamos = document.getElementById('tablaPrestamos');
const btnGuardar = document.getElementById('btnGuardar');
const btnCancelar = document.getElementById('btnCancelar');
const estadoFormulario = document.getElementById('estadoFormulario');
const totalPrestamos = document.getElementById('totalPrestamos');

let prestamos = cargarPrestamos();
let editandoId = null;

function cargarPrestamos() {
  const datos = localStorage.getItem(STORAGE_KEY);

  if (!datos) {
    return [];
  }

  try {
    const parsed = JSON.parse(datos);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function guardarPrestamos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prestamos));
}

function obtenerTurnoSeleccionado() {
  const seleccionado = document.querySelector('input[name="turno"]:checked');
  return seleccionado ? seleccionado.value : '';
}

function escaparHtml(texto) {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function mostrarMensaje(texto, tipo) {
  estadoFormulario.textContent = texto;
  estadoFormulario.className = `alert alert-${tipo}`;
}

function limpiarMensaje() {
  estadoFormulario.textContent = '';
  estadoFormulario.className = 'alert alert-info d-none';
}

function resetFormulario() {
  form.reset();
  editandoId = null;
  btnGuardar.textContent = 'Guardar préstamo';
  btnCancelar.classList.add('d-none');
  limpiarMensaje();
}

function obtenerClaseMaterial(material) {
  if (material === 'Cargador') return 'text-bg-warning-subtle text-warning-emphasis';
  if (material === 'Raton') return 'text-bg-info-subtle text-info-emphasis';
  if (material === 'Portatil') return 'text-bg-primary-subtle text-primary-emphasis';
  if (material === 'Otros') return 'text-bg-secondary-subtle text-secondary-emphasis';
  return 'text-bg-secondary';
}

function obtenerClaseCiclo(ciclo) {
  if (ciclo === 'DAW') return 'text-bg-primary-subtle text-primary-emphasis';
  if (ciclo === 'DAM') return 'text-bg-success-subtle text-success-emphasis';
  if (ciclo === 'ASIR') return 'text-bg-warning-subtle text-warning-emphasis';
  if (ciclo === 'Marketing') return 'text-bg-danger-subtle text-danger-emphasis';
  return 'text-bg-secondary';
}

function obtenerClaseTurno(turno) {
  if (turno === 'Manana') return 'text-bg-primary-subtle text-primary-emphasis';
  if (turno === 'Tarde') return 'text-bg-warning-subtle text-warning-emphasis';
  return 'text-bg-secondary';
}

function obtenerClaseDevuelto(devuelto) {
  return devuelto
    ? 'text-bg-success-subtle text-success-emphasis'
    : 'text-bg-danger-subtle text-danger-emphasis';
}

function obtenerTextoDevuelto(devuelto) {
  return devuelto ? 'Sí' : 'No';
}

function pintarTotal() {
  const total = prestamos.length;
  totalPrestamos.textContent = `${total} ${total === 1 ? 'registro' : 'registros'}`;
}

function pintarPrestamos() {
  pintarTotal();

  if (prestamos.length === 0) {
    tablaPrestamos.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-body-secondary py-5">No hay préstamos registrados</td>
      </tr>
    `;
    return;
  }

  tablaPrestamos.innerHTML = prestamos
    .map(
      (prestamo) => `
        <tr>
          <td class="fw-medium">${escaparHtml(prestamo.nombreAlumno)}</td>
          <td><span class="badge rounded-pill ${obtenerClaseCiclo(prestamo.ciclo)} fw-normal">${escaparHtml(prestamo.ciclo)}</span></td>
          <td><span class="badge rounded-pill ${obtenerClaseMaterial(prestamo.material)} fw-normal">${escaparHtml(prestamo.material)}</span></td>
          <td><span class="badge rounded-pill ${obtenerClaseTurno(prestamo.turno)} fw-normal">${escaparHtml(prestamo.turno)}</span></td>
          <td><span class="badge rounded-pill ${obtenerClaseDevuelto(prestamo.devuelto)} fw-normal">${obtenerTextoDevuelto(prestamo.devuelto)}</span></td>
          <td class="text-center">
            <div class="btn-group btn-group-sm" role="group" aria-label="Acciones de fila">
              <button type="button" class="btn btn-outline-primary" data-accion="editar" data-id="${prestamo.id}">Editar</button>
              <button type="button" class="btn btn-outline-danger" data-accion="borrar" data-id="${prestamo.id}">Borrar</button>
            </div>
          </td>
        </tr>
      `
    )
    .join('');
}

function iniciarEdicion(id) {
  const prestamo = prestamos.find((item) => item.id === id);

  if (!prestamo) {
    return;
  }

  editandoId = id;
  nombreAlumnoInput.value = prestamo.nombreAlumno;
  cicloSelect.value = prestamo.ciclo;
  materialSelect.value = prestamo.material;
  devueltoInput.checked = prestamo.devuelto;
  turnoInputs.forEach((input) => {
    input.checked = input.value === prestamo.turno;
  });
  btnGuardar.textContent = 'Guardar cambios';
  btnCancelar.classList.remove('d-none');
  mostrarMensaje(`Editando el préstamo de ${prestamo.nombreAlumno}.`, 'warning');
  nombreAlumnoInput.focus();
}

function borrarPrestamo(id) {
  prestamos = prestamos.filter((item) => item.id !== id);
  guardarPrestamos();
  pintarPrestamos();

  if (editandoId === id) {
    resetFormulario();
  }

  mostrarMensaje('Préstamo borrado correctamente.', 'danger');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const nombreAlumno = nombreAlumnoInput.value.trim();
  const ciclo = cicloSelect.value;
  const material = materialSelect.value;
  const turno = obtenerTurnoSeleccionado();
  const devuelto = devueltoInput.checked;

  if (!nombreAlumno || !ciclo || !material || !turno) {
    mostrarMensaje('Completa nombre del alumno, ciclo, material y turno.', 'danger');
    return;
  }

  if (editandoId !== null) {
    prestamos = prestamos.map((item) =>
      item.id === editandoId ? { ...item, nombreAlumno, ciclo, material, turno, devuelto } : item
    );
    guardarPrestamos();
    pintarPrestamos();
    resetFormulario();
    mostrarMensaje('Préstamo actualizado correctamente.', 'success');
    return;
  }

  prestamos.push({
    id: Date.now().toString(),
    nombreAlumno,
    ciclo,
    material,
    turno,
    devuelto,
  });

  guardarPrestamos();
  pintarPrestamos();
  resetFormulario();
  mostrarMensaje('Préstamo añadido correctamente.', 'success');
});

btnCancelar.addEventListener('click', () => {
  resetFormulario();
});

tablaPrestamos.addEventListener('click', (event) => {
  const button = event.target.closest('button');

  if (!button) {
    return;
  }

  const { accion, id } = button.dataset;

  if (accion === 'editar') {
    iniciarEdicion(id);
  }

  if (accion === 'borrar') {
    borrarPrestamo(id);
  }
});

pintarPrestamos();
