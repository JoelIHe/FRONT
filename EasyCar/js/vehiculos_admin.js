// ==================================================
// 🚗 Vehículos Admin JS
// ==================================================
console.log("✅ vehiculos_admin.js cargado correctamente");

const baseUrl = "http://easycar.tryasp.net/VehiculoService.asmx";
const SOAP_NS = "http://rentaautos.ec/gestion";

// ==================================================
// 📦 Función principal: cargar vehículos
// ==================================================
async function cargarVehiculos() {
  const contenedor = document.getElementById("tbVehiculos");
  if (!contenedor) {
    console.error("❌ No existe un elemento con id='tbVehiculos'");
    return;
  }

  contenedor.innerHTML = `
    <tr>
      <td colspan="8" class="text-center text-muted py-4">Cargando vehículos...</td>
    </tr>`;

  try {
    // 📤 Construcción del body SOAP
    const soapBody = `
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
        <soap:Body>
          <ListarVehiculos xmlns="${SOAP_NS}" />
        </soap:Body>
      </soap:Envelope>`;

    // 📡 Envío de la solicitud
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
        "SOAPAction": `${SOAP_NS}/ListarVehiculos`,
      },
      body: soapBody,
    });

    const text = await res.text();
    console.log("🛰️ Respuesta SOAP recibida");
    const xml = new DOMParser().parseFromString(text, "text/xml");
    const nodes = xml.getElementsByTagName("VehiculoDTO");

    if (!nodes.length) {
      contenedor.innerHTML = `
        <tr><td colspan="8" class="text-center text-muted py-4">No hay vehículos registrados.</td></tr>`;
      return;
    }

    // 🔄 Limpia la tabla
    contenedor.innerHTML = "";

    // 🚘 Recorre cada vehículo
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const id = n.getElementsByTagName("IdVehiculo")[0]?.textContent || "";
      const marca = n.getElementsByTagName("Marca")[0]?.textContent || "";
      const modelo = n.getElementsByTagName("Modelo")[0]?.textContent || "";
      const placa = n.getElementsByTagName("Placa")[0]?.textContent || "";
      const agencia = n.getElementsByTagName("Agencia")[0]?.textContent || "";
      const combustible = n.getElementsByTagName("Combustible")[0]?.textContent || "";
      const transmision = n.getElementsByTagName("Transmision")[0]?.textContent || "";
      const precio = n.getElementsByTagName("PrecioBaseDia")[0]?.textContent || "—";
      const fotoUrl = n.getElementsByTagName("FotoUrl")[0]?.textContent || "";
      const enReserva = n.getElementsByTagName("EnReserva")[0]?.textContent === "true";

      const img = fotoUrl
        ? `<img src="${fotoUrl}" class="rounded" style="width:70px;height:50px;object-fit:cover;">`
        : `<div class="bg-light border rounded" style="width:70px;height:50px;"></div>`;

      contenedor.innerHTML += `
        <tr>
          <td>${img}</td>
          <td><strong>${marca} ${modelo}</strong><br><small>${placa}</small></td>
          <td>${agencia}</td>
          <td>${combustible}</td>
          <td>${transmision}</td>
          <td class="text-center">$${precio}</td>
          <td class="text-center">${enReserva ? "🔒 En reserva" : "✅ Libre"}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary" onclick="editarVehiculo(${id})">✏️</button>
            <button class="btn btn-sm btn-outline-danger" ${enReserva ? "disabled" : ""} onclick="eliminarVehiculo(${id})">🗑</button>
          </td>
        </tr>`;
    }
  } catch (err) {
    console.error("❌ Error al cargar vehículos:", err);
    contenedor.innerHTML = `
      <tr><td colspan="8" class="text-center text-danger py-4">
        Error al conectar con el servicio.
      </td></tr>`;
  }
}

// ==================================================
// ✏️ Función para redirigir al modo edición
// ==================================================
function editarVehiculo(id) {
  // Redirige a la vista de agregar, pasando el id por parámetro
  window.location.href = `../views/agregarVehiculo.html?id=${id}`;
}


function eliminarVehiculo(id) {
  if (!confirm("¿Seguro que deseas eliminar este vehículo?")) return;
  alert(`🚗 Eliminar vehículo con ID: ${id} (falta implementar en backend)`);
}

// ==================================================
// 🚀 Al cargar la página
// ==================================================
document.addEventListener("DOMContentLoaded", () => {
  console.log("✅ DOM listo, cargando vehículos...");
  cargarVehiculos();
});
