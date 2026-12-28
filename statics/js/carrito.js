// FUNCIONALIDAD 1: CARRITO DE COMPRAS
// Los productos se guardan en el navegador con localStorage.

// ---------- Leer y guardar ----------
function leerCarrito() {
  return JSON.parse(localStorage.getItem("carrito")) || [];
}

function guardarCarrito(carrito) {
  localStorage.setItem("carrito", JSON.stringify(carrito));
  mostrarTodo();
}

// ---------- Agregar un producto ----------
// Los datos del producto vienen en los atributos data- del botón.
function agregarProducto(boton) {
  const carrito = leerCarrito();
  const campoCantidad = document.getElementById("cantidad");
  const cantidad = campoCantidad ? Math.max(1, parseInt(campoCantidad.value) || 1) : 1;

  let producto = carrito.find((item) => item.id === boton.dataset.id);

  if (!producto) {
    producto = {
      id: boton.dataset.id,
      nombre: boton.dataset.nombre,
      precio: Number(boton.dataset.precio),
      stock: Number(boton.dataset.stock),
      imagen: boton.dataset.imagen,
      cantidad: 0,
    };
    carrito.push(producto);
  }

  // No se puede pedir más que el stock disponible (RN-04)
  if (producto.cantidad + cantidad > producto.stock) {
    alert("Solo hay " + producto.stock + " unidades disponibles.");
    return;
  }

  producto.cantidad += cantidad;
  guardarCarrito(carrito);

  boton.textContent = "Agregado ✓";
  setTimeout(() => (boton.textContent = "Agregar al carrito"), 1200);
}

// ---------- Cambiar cantidad o quitar ----------
function cambiarCantidad(id, cambio) {
  const carrito = leerCarrito();
  const producto = carrito.find((item) => item.id === id);
  const nuevaCantidad = producto.cantidad + cambio;

  if (nuevaCantidad >= 1 && nuevaCantidad <= producto.stock) {
    producto.cantidad = nuevaCantidad;
    guardarCarrito(carrito);
  }
}

function quitarProducto(id) {
  guardarCarrito(leerCarrito().filter((item) => item.id !== id));
}

// ---------- Mostrar en la página ----------
function dinero(valor) {
  return "$" + valor.toFixed(2);
}

function escribir(idElemento, texto) {
  const elemento = document.getElementById(idElemento);
  if (elemento) elemento.textContent = texto;
}

function mostrarLista(carrito) {
  const lista = document.getElementById("lista-carrito");
  if (!lista) return;

  lista.innerHTML = "";

  if (carrito.length === 0) {
    lista.textContent = "Tu carrito está vacío.";
  }

  carrito.forEach((producto) => {
    const fila = document.createElement("div");
    fila.className = "item-carrito";
    fila.innerHTML = `
      <img alt="">
      <span class="item-nombre"></span>
      <div class="item-cantidad">
        <button class="boton boton-claro boton-chico" aria-label="Restar uno">−</button>
        <span>${producto.cantidad}</span>
        <button class="boton boton-claro boton-chico" aria-label="Sumar uno">+</button>
      </div>
      <span class="item-subtotal">${dinero(producto.precio * producto.cantidad)}</span>
      <button class="boton boton-rojo boton-chico">Quitar</button>
    `;

    fila.querySelector("img").src = producto.imagen;
    fila.querySelector(".item-nombre").textContent = producto.nombre;

    const [restar, sumar, quitar] = fila.querySelectorAll("button");
    restar.onclick = () => cambiarCantidad(producto.id, -1);
    sumar.onclick = () => cambiarCantidad(producto.id, 1);
    quitar.onclick = () => quitarProducto(producto.id);

    lista.appendChild(fila);
  });
}

// El costo depende de la zona elegida en la página de pago
function calcularEnvio(subtotal) {
  const domicilio = document.getElementById("domicilio");
  const zona = document.getElementById("zona");

  if (!domicilio || !domicilio.checked) return 0;

  const opcion = zona.selectedOptions[0];
  const esGratis = subtotal >= Number(opcion.dataset.gratis);
  return esGratis ? 0 : Number(opcion.dataset.costo);
}

function mostrarTodo() {
  const carrito = leerCarrito();
  let unidades = 0;
  let subtotal = 0;

  carrito.forEach((producto) => {
    unidades += producto.cantidad;
    subtotal += producto.precio * producto.cantidad;
  });

  const envio = calcularEnvio(subtotal);

  mostrarLista(carrito);
  escribir("contador-carrito", unidades);
  escribir("subtotal", dinero(subtotal));
  escribir("envio", envio === 0 ? "Gratis" : dinero(envio));
  escribir("total", dinero(subtotal + envio));

  // Sin productos no se puede continuar ni pagar
  const continuar = document.getElementById("boton-continuar");
  if (continuar) continuar.disabled = carrito.length === 0;
}

// ---------- Eventos ----------
document.querySelectorAll(".agregar").forEach((boton) => {
  boton.addEventListener("click", () => agregarProducto(boton));
});

const formularioPago = document.getElementById("formulario-pago");
if (formularioPago) {
  formularioPago.addEventListener("change", mostrarTodo);
  formularioPago.addEventListener("submit", () => localStorage.removeItem("carrito"));
}

mostrarTodo();
