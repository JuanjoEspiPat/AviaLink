import { useState, useEffect, useContext } from 'react';
import Grid from '@mui/material/Grid2';
import '../styles/CardNews.css';

const CardNews = ({ vuelo }) => {
    const [destino, setDestino] = useState('');
    const [imagen, setImagen] = useState('');

    useEffect(() => {
        setImagen(`/img/${vuelo.ciudadDestino.replace(/ /g, '%20')}.png`);
    }, [vuelo.ciudadDestino]);

    useEffect(() => {
        setDestino(vuelo.ciudadDestino);
    }, [vuelo.ciudadDestino]);

    return (
        <Grid item xs={12} sm={6} md={4} lg={3} xl={2} className='image-wrapper'>
            <img src={imagen} alt={destino} className='card-img'/>
            <div className='image-container-news'> 
                <div className='card-info'>
                    <p className='roboto-bold card-info-text1'>{vuelo.ciudadOrigen} - {destino}</p>
                    <div className='card-info-text'>
                        <p className='roboto card-info-text2'>Por trayecto desde</p>  
                        <div className='card-info-text'>
                            <p className='roboto-bold card-info-text3'>COP</p>
                            <p className='roboto-bold card-info-text4'>{Number(vuelo.costoClaseEconomica).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>    
                        </div>
                    </div> 
                </div>
            </div>
        </Grid>
    );

};

export default CardNews;