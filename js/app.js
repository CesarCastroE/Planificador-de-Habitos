// VARIABLES GLOBALES
let habitos = JSON.parse(localStorage.getItem("habitos")) || [];
let idHabitoActual = null;
let fechaActual = new Date();

// FUNCIONES BÁSICAS
function guardarHabitos() {
  localStorage.setItem("habitos", JSON.stringify(habitos));
}

function obtenerHabitoPorId(id) {
  return habitos.find(h => h.id === id);
}

// LISTA DE HÁBITOS
function mostrarListaHabitos() {
  const lista = document.getElementById("listaHabitos");
  lista.innerHTML = "";

  habitos.forEach(habito => {
    const chip = document.createElement("div");
    chip.className = "item-habito d-flex align-items-center justify-content-between gap-2";
    chip.style.backgroundColor = habito.color;

    const span = document.createElement("span");
    span.innerHTML = `${habito.icono || "✔️"} ${habito.nombre}`;
    span.onclick = () => seleccionarHabito(habito.id);

    // BOTON PARA ELIMINAR UN HABITO
    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "✖️";
    btnEliminar.className = "btn btn-sm btn-light";
    btnEliminar.title = "Eliminar hábito";
    btnEliminar.onclick = (e) => {
      e.stopPropagation(); // Evita que al hacer clic se seleccione el hábito
      eliminarHabito(habito.id);
    };

    chip.appendChild(span);
    chip.appendChild(btnEliminar);

    if (habito.id === idHabitoActual) {
      chip.classList.add("activo");
    }

    lista.appendChild(chip);
  });
}

// SELECCIONAR HÁBITO
function seleccionarHabito(id) {
  idHabitoActual = id;
  const habito = obtenerHabitoPorId(id);
  document.getElementById("tituloHabitoActual").textContent = habito.nombre;
  document.getElementById("informacionHabito").textContent = `Frecuencia: ${habito.frecuencia}`;
  mostrarListaHabitos();
  mostrarCalendario();
  actualizarProgreso();
}

// CREAR NUEVO HÁBITO
document.getElementById("formularioHabito").addEventListener("submit", e => {
  e.preventDefault();

  const nombre = document.getElementById("nombreHabito").value.trim();
  const frecuencia = document.getElementById("frecuenciaHabito").value;
  const color = document.getElementById("colorHabito").value;
  const icono = document.getElementById("iconoHabito").value.trim();

  if (!nombre) return;

  // VALIDAR QUE NO SE REPITA UN HABITO
  const existe = habitos.some(h => h.nombre.toLowerCase() === nombre.toLowerCase());
  if (existe) {
    alert("Ya existe un hábito con ese nombre. Por favor elige otro.");
    return;
  }

  const nuevoHabito = {
    id: Date.now(),
    nombre,
    frecuencia,
    color,
    icono,
    progreso: {} // Fechas completadas
  };

  habitos.push(nuevoHabito);
  guardarHabitos();
  mostrarListaHabitos();
  e.target.reset();
});

// ELIMINAR UN HÁBITO
function eliminarHabito(id) {
  const habito = obtenerHabitoPorId(id);
  if (!habito) return;

  if (confirm(`¿Seguro que deseas eliminar el hábito "${habito.nombre}"?`)) {
    habitos = habitos.filter(h => h.id !== id);
    if (idHabitoActual === id) {
      idHabitoActual = null;
      document.getElementById("tituloHabitoActual").textContent = "Selecciona un hábito";
      document.getElementById("informacionHabito").textContent = "--";
      document.getElementById("calendario").innerHTML = "";
      document.getElementById("barraProgreso").style.width = "0%";
      document.getElementById("circuloProgreso").textContent = "--";
      document.getElementById("textoProgreso").textContent = "0% cumplido";
    }
    guardarHabitos();
    mostrarListaHabitos();
  }
}

// LIMPIAR TODO
document.getElementById("botonLimpiar").addEventListener("click", () => {
  if (confirm("¿Seguro que quieres borrar todos los hábitos?")) {
    habitos = [];
    idHabitoActual = null;
    guardarHabitos();
    mostrarListaHabitos();
    document.getElementById("calendario").innerHTML = "";
    document.getElementById("barraProgreso").style.width = "0%";
    document.getElementById("circuloProgreso").textContent = "--";
    document.getElementById("textoProgreso").textContent = "0% cumplido";
    document.getElementById("tituloHabitoActual").textContent = "Selecciona un hábito";
    document.getElementById("informacionHabito").textContent = "--";
  }
});

// CALENDARIO
function mostrarCalendario() {
  const calendario = document.getElementById("calendario");
  calendario.innerHTML = "";

  const anio = fechaActual.getFullYear();
  const mes = fechaActual.getMonth();
  const primerDia = new Date(anio, mes, 1).getDay();
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();

  document.getElementById("tituloCalendario").textContent =
    fechaActual.toLocaleDateString("es-ES", { month: "long", year: "numeric" });

  const habito = obtenerHabitoPorId(idHabitoActual);
  if (!habito) return;

  // Espacios vacíos antes del primer día
  for (let i = 0; i < primerDia; i++) {
    const espacio = document.createElement("div");
    espacio.className = "invisible";
    calendario.appendChild(espacio);
  }

  for (let d = 1; d <= diasEnMes; d++) {
    const celda = document.createElement("div");
    const claveFecha = `${anio}-${mes + 1}-${d}`;
    celda.textContent = d;

    if (habito.progreso[claveFecha]) {
      celda.classList.add("completado");
    }

    const hoy = new Date();
    if (d === hoy.getDate() && mes === hoy.getMonth() && anio === hoy.getFullYear()) {
      celda.classList.add("hoy");
    }

    celda.onclick = () => {
      if (habito.progreso[claveFecha]) {
        delete habito.progreso[claveFecha];
      } else {
        if (habito.frecuencia === "semanal") {
          const fechaSeleccionada = new Date(anio, mes, d);
          const semana = Math.ceil((fechaSeleccionada.getDate() + new Date(anio, mes, 1).getDay()) / 7);
          const existeEnSemana = Object.keys(habito.progreso).some(fecha => {
            const [y, m, dia] = fecha.split("-").map(Number);
            if (y === anio && m === mes + 1) {
              const fechaGuardada = new Date(y, m - 1, dia);
              const semanaGuardada = Math.ceil((fechaGuardada.getDate() + new Date(y, m - 1, 1).getDay()) / 7);
              return semanaGuardada === semana;
            }
            return false;
          });
          if (existeEnSemana) {
            alert("Ya seleccionaste un día en esta semana.");
            return;
          }
        }
        habito.progreso[claveFecha] = true;
      }
      guardarHabitos();
      mostrarCalendario();
      actualizarProgreso();
    };

    calendario.appendChild(celda);
  }
}

// PROGRESO
function actualizarProgreso() {
  const habito = obtenerHabitoPorId(idHabitoActual);
  if (!habito) return;

  const anio = fechaActual.getFullYear();
  const mes = fechaActual.getMonth();

  const diasCompletados = Object.keys(habito.progreso).filter(fecha => {
    const [y, m] = fecha.split("-").map(Number);
    return y === anio && m === mes + 1;
  }).length;

  let total;
  if (habito.frecuencia === "diaria") {
    total = new Date(anio, mes + 1, 0).getDate();
  } else {
    total = 4;
  }

  const porcentaje = Math.min(Math.round((diasCompletados / total) * 100), 100);

  document.getElementById("barraProgreso").style.width = porcentaje + "%";
  document.getElementById("circuloProgreso").textContent = porcentaje + "%";
  document.getElementById("textoProgreso").textContent = `${porcentaje}% cumplido`;

  const mensajes = document.getElementById("zonaMensajes");
  mensajes.innerHTML = "";
  if (porcentaje >= 80) {
    mensajes.innerHTML = `<div class="alert alert-success">¡Gran trabajo! 💪</div>`;
  } else if (porcentaje < 50) {
    mensajes.innerHTML = `<div class="alert alert-warning">No te rindas 🚀</div>`;
  }
}

// BOTONES DE CALENDARIO
document.getElementById("mesAnterior").onclick = () => {
  fechaActual.setMonth(fechaActual.getMonth() - 1);
  mostrarCalendario();
};
document.getElementById("mesSiguiente").onclick = () => {
  fechaActual.setMonth(fechaActual.getMonth() + 1);
  mostrarCalendario();
};
document.getElementById("hoyBoton").onclick = () => {
  fechaActual = new Date();
  mostrarCalendario();
};

// EXPORTAR / IMPORTAR
document.getElementById("botonExportar").onclick = () => {
  const datos = JSON.stringify(habitos);
  const archivo = new Blob([datos], { type: "application/json" });
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "habitos.json";
  enlace.click();
};

document.getElementById("botonImportar").onclick = () => {
  document.getElementById("archivoImportar").click();
};

document.getElementById("archivoImportar").addEventListener("change", e => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  const lector = new FileReader();
  lector.onload = evento => {
    try {
      habitos = JSON.parse(evento.target.result);
      guardarHabitos();
      mostrarListaHabitos();
      if (habitos.length > 0) {
        seleccionarHabito(habitos[0].id);
      }
    } catch {
      alert("Archivo JSON inválido.");
    }
  };
  lector.readAsText(archivo);
});

// NOTIFICACIONES
document.getElementById("botonNotificar").onclick = () => {
  if (Notification.permission === "granted") {
    new Notification("¡Recuerda registrar tus hábitos hoy!");
  } else {
    Notification.requestPermission().then(permiso => {
      if (permiso === "granted") {
        new Notification("¡Recuerda registrar tus hábitos hoy!");
      }
    });
  }
};

// INICIALIZAR
mostrarListaHabitos();
if (habitos.length > 0) {
  seleccionarHabito(habitos[0].id);
}