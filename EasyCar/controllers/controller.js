import { listarVehiculos } from "../services/service.js";

document.addEventListener("DOMContentLoaded", async () => {
  const contenedor = document.getElementById("vehiculosContainer");

  try {
    const vehiculos = await listarVehiculos();

    if (!vehiculos.length) {
      contenedor.innerHTML = `
        <div class="text-center text-muted">
          <h5>No hay vehículos disponibles en este momento 😔</h5>
        </div>`;
      return;
    }

    contenedor.innerHTML = vehiculos.map(v => `
      <div class="col-md-4 col-lg-3">
        <div class="card shadow-lg border-0 rounded-4 overflow-hidden hover-card">
          <img src="${v.foto}" class="card-img-top" alt="${v.marca} ${v.modelo}"
               style="height:220px; object-fit:cover;">
          <div class="card-body text-center">
            <h5 class="card-title fw-bold text-success">${v.marca} ${v.modelo}</h5>
            <p class="card-text text-muted mb-1">${v.anio} • ${v.transmision}</p>
            <p class="card-text text-secondary">${v.combustible} | ${v.agencia}</p>
            <p class="fw-bold text-dark mb-3">
              ${v.precio == "0" ? "<span class='text-muted'>Consultar precio</span>" : `$${v.precio}/día`}
            </p>
            <a href="#" 
              class="btn btn-success w-100 rounded-pill shadow-sm btn-reservar"
              data-id="${v.idVehiculo}">
              Reservar
            </a>

          </div>
        </div>
      </div>
    `).join('');
  } catch (e) {
    contenedor.innerHTML = `
      <div class="text-center text-danger">
        <h5>Error al cargar los vehículos 😢</h5>
      </div>`;
    console.error(e);
  }
});
