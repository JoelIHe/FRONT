console.log("✅ agregarVehiculo.js cargado correctamente");

const baseUrl = "http://easycar.tryasp.net/VehiculoService.asmx";
const SOAP_NS = "http://rentaautos.ec/gestion";

// ==================================================
// 🔹 Detectar si es modo agregar o editar
// ==================================================
document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const idVehiculo = params.get("id");

  // Cargar catálogos primero
  await Promise.all([
    cargarAgencias(),
    cargarCategorias(),
    cargarCombustibles(),
    cargarTransmisiones(),
  ]);

  if (idVehiculo) {
    // Modo edición
    document.querySelector("h3").textContent = "Editar Vehículo";
    document.getElementById("btnGuardar").textContent = "Actualizar vehículo";
    await cargarVehiculoPorId(idVehiculo);
  }

  // Evento guardar
  document.getElementById("frmVehiculo").addEventListener("submit", (e) => {
    e.preventDefault();
    guardarVehiculo(idVehiculo);
  });
});

// ==================================================
// 🔹 Cargar vehículo existente (modo edición)
// ==================================================
async function cargarVehiculoPorId(idVehiculo) {
  const soapBody = `
    <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
      <soap:Body>
        <BuscarVehiculoPorId xmlns="${SOAP_NS}">
          <idVehiculo>${idVehiculo}</idVehiculo>
        </BuscarVehiculoPorId>
      </soap:Body>
    </soap:Envelope>`;

  try {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
        "SOAPAction": `${SOAP_NS}/BuscarVehiculoPorId`,
      },
      body: soapBody,
    });

    const text = await res.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");
    const v = xml.getElementsByTagName("VehiculoDTO")[0];
    if (!v) return alert("No se encontró el vehículo.");

    // Rellenar los campos
    document.getElementById("txtMarca").value = v.getElementsByTagName("Marca")[0]?.textContent || "";
    document.getElementById("txtModelo").value = v.getElementsByTagName("Modelo")[0]?.textContent || "";
    document.getElementById("txtAnio").value = v.getElementsByTagName("Anio")[0]?.textContent || "";
    document.getElementById("txtPlaca").value = v.getElementsByTagName("Placa")[0]?.textContent || "";
    document.getElementById("txtVin").value = v.getElementsByTagName("Vin")[0]?.textContent || "";
    document.getElementById("txtKilometraje").value = v.getElementsByTagName("Kilometraje")[0]?.textContent || "";
    document.getElementById("txtPrecio").value = v.getElementsByTagName("PrecioBaseDia")[0]?.textContent || "";
    document.getElementById("selAgencia").value = v.getElementsByTagName("IdAgencia")[0]?.textContent || "";
    document.getElementById("selCategoria").value = v.getElementsByTagName("IdCategoria")[0]?.textContent || "";
    document.getElementById("selCombustible").value = v.getElementsByTagName("IdCombustible")[0]?.textContent || "";
    document.getElementById("selTransmision").value = v.getElementsByTagName("IdTransmision")[0]?.textContent || "";
  } catch (err) {
    console.error("❌ Error al cargar datos:", err);
  }
}

// ==================================================
// 💾 Guardar / Actualizar vehículo
// ==================================================
async function guardarVehiculo(idVehiculo) {
  const marca = txtMarca.value.trim();
  const modelo = txtModelo.value.trim();
  const anio = parseInt(txtAnio.value);
  const placa = txtPlaca.value.trim().toUpperCase();
  const vin = txtVin.value.trim().toUpperCase();
  const km = parseInt(txtKilometraje.value);
  const precio = parseFloat(txtPrecio.value);
  const idCat = parseInt(selCategoria.value);
  const idAg = parseInt(selAgencia.value);
  const idComb = parseInt(selCombustible.value);
  const idTrans = parseInt(selTransmision.value);
  const fotoUrl = ""; // luego se integrará Cloudinary

  if (!marca || !modelo || !anio || !placa || !vin) {
    return mostrarMsg("⚠️ Completa todos los campos obligatorios.", "warning");
  }

  const hoy = new Date().toISOString();
  const fin = new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString();

  const metodo = idVehiculo ? "ActualizarVehiculo" : "InsertarVehiculo";
  const soapBody = `
    <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
      <soap:Body>
        <${metodo} xmlns="${SOAP_NS}">
          ${idVehiculo ? `<idVehiculo>${idVehiculo}</idVehiculo>` : ""}
          <marca>${marca}</marca>
          <modelo>${modelo}</modelo>
          <anio>${anio}</anio>
          <placa>${placa}</placa>
          <vin>${vin}</vin>
          <kilometraje>${km}</kilometraje>
          <idCategoria>${idCat}</idCategoria>
          <idAgencia>${idAg}</idAgencia>
          <idCombustible>${idComb}</idCombustible>
          <idTransmision>${idTrans}</idTransmision>
          <fotoUrl>${fotoUrl}</fotoUrl>
          <precioBaseDia>${precio}</precioBaseDia>
          <vigenciaDesde>${hoy}</vigenciaDesde>
          <vigenciaHasta>${fin}</vigenciaHasta>
        </${metodo}>
      </soap:Body>
    </soap:Envelope>`;

  try {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
        "SOAPAction": `${SOAP_NS}/${metodo}`,
      },
      body: soapBody,
    });

    const text = await res.text();
    if (text.includes("OK")) {
      mostrarMsg("✅ Vehículo guardado correctamente.", "success");
      setTimeout(() => (window.location.href = "vehiculos_admin.html"), 2000);
    } else {
      mostrarMsg("❌ Error al guardar el vehículo.", "danger");
    }
  } catch (err) {
    console.error("Error:", err);
    mostrarMsg("❌ Error al conectar con el servicio.", "danger");
  }
}

// ==================================================
// 📋 Cargar catálogos
// ==================================================
async function cargarAgencias() {
  await cargarCombo("ListarAgencias", "selAgencia", "IdAgencia", "Nombre");
}
async function cargarCategorias() {
  await cargarCombo("ListarCategorias", "selCategoria", "IdCategoria", "Descripcion");
}
async function cargarCombustibles() {
  await cargarCombo("ListarCombustibles", "selCombustible", "IdCombustible", "Descripcion");
}
async function cargarTransmisiones() {
  await cargarCombo("ListarTransmisiones", "selTransmision", "IdTransmision", "Descripcion");
}

async function cargarCombo(metodo, idSelect, idCampo, textoCampo) {
  const soapBody = `
    <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
      <soap:Body>
        <${metodo} xmlns="${SOAP_NS}" />
      </soap:Body>
    </soap:Envelope>`;

  const res = await fetch(baseUrl, {
    method: "POST",
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      "SOAPAction": `${SOAP_NS}/${metodo}`,
    },
    body: soapBody,
  });

  const text = await res.text();
  const xml = new DOMParser().parseFromString(text, "text/xml");
  const nodos = xml.getElementsByTagName(
    textoCampo === "Nombre"
      ? "AgenciaDTO"
      : metodo.replace("Listar", "").slice(0, -1) + "DTO"
  );

  const select = document.getElementById(idSelect);
  select.innerHTML = `<option value="">Seleccione...</option>`;

  for (let i = 0; i < nodos.length; i++) {
    const id = nodos[i].getElementsByTagName(idCampo)[0]?.textContent || "";
    const texto = nodos[i].getElementsByTagName(textoCampo)[0]?.textContent || "";
    select.innerHTML += `<option value="${id}">${texto}</option>`;
  }
}

// ==================================================
// 💬 Mostrar mensajes en pantalla
// ==================================================
function mostrarMsg(texto, tipo) {
  const div = document.getElementById("msg");
  div.innerHTML = `<div class="alert alert-${tipo}">${texto}</div>`;
}
