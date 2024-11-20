import VueloCardReservas from "../components/VueloCardReservas";

const MisReservas = () => {

    const handleSeleccionarReserva = (vuelo, operacion) => {
        console.log("Seleccionar tiquete", vuelo, operacion);
    };

    return (
        <section>
            <h1 className="title">Mis Reservas</h1>
            <VueloCardReservas
                vuelo={{
                        "id": "32FIYH",
                        "hora": "21:01:00",
                        "ciudadOrigen": "Pereira",
                        "costoClaseEconomica": 2500000,
                        "estado": "Programado",
                        "tiempoVuelo": "9h 33min",
                        "fecha": "2024-11-22",
                        "tipoVuelo": "Internacional",
                        "ciudadDestino": "Londres",
                        "costoPrimeraClase": 3500000,
                        "capacidad": 250
                }}
                operacion={handleSeleccionarReserva}
            />
        </section>
    );
};

export default MisReservas;