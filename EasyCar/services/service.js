export async function listarVehiculos() {
  const SOAP_URL = "http://easycar.tryasp.net/VehiculoService.asmx";

  const soapBody = `
    <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
      <soap:Body>
        <ListarVehiculos xmlns="http://rentaautos.ec/gestion" />
      </soap:Body>
    </soap:Envelope>`;

  const response = await fetch(SOAP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      "SOAPAction": "http://rentaautos.ec/gestion/ListarVehiculos"
    },
    body: soapBody
  });

  const text = await response.text();
  const xml = new DOMParser().parseFromString(text, "text/xml");

  const nodes = xml.getElementsByTagName("VehiculoDTO");
  const vehiculos = [];

  for (let n of nodes) {
    vehiculos.push({
      id: n.getElementsByTagName("IdVehiculo")[0]?.textContent,
      marca: n.getElementsByTagName("Marca")[0]?.textContent,
      modelo: n.getElementsByTagName("Modelo")[0]?.textContent,
      anio: n.getElementsByTagName("Anio")[0]?.textContent,
      placa: n.getElementsByTagName("Placa")[0]?.textContent,
      vin: n.getElementsByTagName("Vin")[0]?.textContent,
      kilometraje: n.getElementsByTagName("Kilometraje")[0]?.textContent,
      combustible: n.getElementsByTagName("TipoCombustible")[0]?.textContent,
      transmision: n.getElementsByTagName("TipoTransmision")[0]?.textContent,
      agencia: n.getElementsByTagName("Agencia")[0]?.textContent,
      precio: n.getElementsByTagName("PrecioDia")[0]?.textContent,
      foto: n.getElementsByTagName("FotoUrl")[0]?.textContent
    });
  }

  return vehiculos;
}
