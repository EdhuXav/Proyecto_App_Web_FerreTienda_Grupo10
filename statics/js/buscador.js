// FUNCIONALIDAD 2: BUSCADOR Y FILTROS
// Sirve para el catálogo de la tienda y para las tablas del panel.
//
// En el HTML se necesita:
//   id="buscador"        -> campo de texto
//   class="filtro"       -> lista o casilla; data-campo dice qué dato compara
//   class="filtrable"    -> cada producto o fila que se muestra u oculta

const buscador = document.getElementById("buscador");
const filtros = document.querySelectorAll(".filtro");
const elementos = document.querySelectorAll(".filtrable");
const sinResultados = document.getElementById("sin-resultados");

// Quita tildes y mayúsculas: "Plomería" -> "plomeria"
function limpiarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Una casilla sin marcar o una lista en "Todos" no filtra nada
function valorDelFiltro(filtro) {
  if (filtro.type === "checkbox") {
    return filtro.checked ? filtro.value : "";
  }
  return filtro.value;
}

function filtrar() {
  const texto = buscador ? limpiarTexto(buscador.value) : "";
  let encontrados = 0;

  elementos.forEach((elemento) => {
    // Se busca en el texto visible, la categoría y la marca
    const { categoria = "", marca = "" } = elemento.dataset;
    const contenido = limpiarTexto(elemento.textContent + " " + categoria + " " + marca);
    let visible = contenido.includes(texto);

    filtros.forEach((filtro) => {
      const valor = valorDelFiltro(filtro);
      if (valor !== "" && elemento.dataset[filtro.dataset.campo] !== valor) {
        visible = false;
      }
    });

    elemento.hidden = !visible;
    if (visible) encontrados++;
  });

  if (sinResultados) sinResultados.hidden = encontrados > 0;
}

// Toma los valores de la dirección, por ejemplo: catalogo.html?q=taladro
const parametros = new URLSearchParams(location.search);

if (buscador && parametros.has("q")) {
  buscador.value = parametros.get("q");
}

filtros.forEach((filtro) => {
  const valor = parametros.get(filtro.dataset.campo);
  if (valor && filtro.type === "checkbox") filtro.checked = true;
  if (valor && filtro.type !== "checkbox") filtro.value = valor;
  filtro.addEventListener("change", filtrar);
});

if (buscador) buscador.addEventListener("input", filtrar);

filtrar();
