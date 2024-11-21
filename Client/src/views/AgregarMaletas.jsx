import Grid from '@mui/material/Grid2';
import '../styles/AgregarMaletas.css';
import { useState } from 'react';


const Tiquete = [
        {
            id: 1,
            Nombre: 'Juan Jose',
            Apellido: 'Espinosa Mendez',
            DNI: '123456789',
        },
        {
            id: 2,
            Nombre: 'Maria',
            Apellido: 'Perez',
            DNI: '987654321',
        },
        {
            id: 3,
            Nombre: 'Pedro',
            Apellido: 'Gomez',
            DNI: '456789123',
        }
    ]
const AgregarMaletas = () => {
    const [precioBoleto, setPrecioBoleto] = useState(350000);
    const [precioMaletas, setPrecioMaletas] = useState(100000);

    return (
        <section className='section-agregar-maletas'>
            <h1 className="title">Agregar equipaje adicional</h1>
            {
                Tiquete.map((tiquete, index) => (
                    <Grid container rowSpacing={1} columnSpacing={1} key={tiquete.id} className="tiquete">
                        <Grid size={12} className="tiquete-titulo">
                            <img src="/icons/user_black.svg" alt="pasajero" />
                            <h3 className='roboto-bold'>Pasajero {index + 1} - Tiquete: {tiquete.id}</h3>
                        </Grid>
                        <Grid size={12} className="tiquete-contenido">
                            <p className='roboto-medium tiquete-dni'>DNI: {tiquete.DNI}</p>
                            <p className='roboto-medium tiquete-nombre'>Nombre completo: {tiquete.Nombre} {tiquete.Apellido}</p>
                            <div className="maletas">
                                <div className="maleta roboto-bold">
                                    <label htmlFor="maleta1">Equipaje Mediano</label>
                                    <select id="maleta1" className="maleta-select">
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                        <option value="5">5</option>
                                    </select>
                                </div>
                                <div className="maleta roboto-bold">
                                    <label htmlFor="maleta1">Equipaje Grande</label>
                                    <select id="maleta1" className="maleta-select2">
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                        <option value="5">5</option>
                                    </select>
                                </div>
                            </div>
                        </Grid>
                    </Grid>
                ))
            }
            <div className="precio-maletas">
                <div className="precio">
                    <h3>Total de la compra: </h3>
                    <div className="precio-container">
                        <p className='precio-tipo'>COP</p>
                        <p className='precio-valor'>{precioBoleto} + {precioMaletas}</p>
                    </div>
                </div>
                <button className="button-submit roboto-bold">ACEPTAR</button>
            </div>
        </section>
    );
}

export default AgregarMaletas;