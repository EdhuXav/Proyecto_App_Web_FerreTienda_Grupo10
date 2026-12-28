// FUNCIONALIDAD 3: CONSUMO DE UNA API
// Al pulsar el botón se piden datos a JSONPlaceholder con fetch y async/await
// y se muestran en tarjetas. Los datos son de prueba.

const URL_API = "https://jsonplaceholder.typicode.com/users";

const botonApi = document.getElementById("boton-api");
const estadoApi = document.getElementById("estado-api");
const tarjetasApi = document.getElementById("tarjetas-api");

// Crea un elemento con texto (textContent evita insertar HTML ajeno)
function crear(etiqueta, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  return elemento;
}

function crearTarjeta(proveedor) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta-api";
  tarjeta.append(
    crear("h3", proveedor.company.name),
    crear("p", "Contacto: " + proveedor.name),
    crear("p", "Correo: " + proveedor.email),
    crear("p", "Teléfono: " + proveedor.phone),
    crear("p", "Ciudad: " + proveedor.address.city)
  );
  return tarjeta;
}

async function cargarProveedores() {
  botonApi.disabled = true;
  estadoApi.textContent = "Cargando…";
  tarjetasApi.replaceChildren();

  try {
    const respuesta = await fetch(URL_API);
    if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);

    const proveedores = await respuesta.json();
    tarjetasApi.append(...proveedores.map(crearTarjeta));
    estadoApi.textContent = proveedores.length + " proveedores de ejemplo cargados.";
  } catch (error) {
    estadoApi.textContent = "No se pudieron cargar los datos. Revisa tu conexión e inténtalo de nuevo.";
    console.error(error);
  } finally {
    botonApi.disabled = false;
  }
}

botonApi.addEventListener("click", cargarProveedores);
