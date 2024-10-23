import React, { useState, useEffect } from "react";
import { Link, Navigate, useLocation } from 'react-router-dom';
import "../styles/Reintegracion.css";
import { getDataWithToken } from "../services/Api";

const ReintegracionVuelo = () => {
    const token = new URLSearchParams(location.search).get('recuperar');
    const [formData, setFormData] = useState({});

    const DatosUsuario = async () => {
        try {
            const response = await getDataWithToken("/api/usuario/yo", token);
            setFormData(response);
        } catch {
            console.error("Error al obtener datos del usuario");
        }
    }

    return(
        <section className="section-reintegrar">
            <h1 className="h1-reintegrar">MANEJO DE CANCELACIÓN DE VUELO</h1>
            <p>Lamentamos informarle que su vuelo [NÚMERO DE VUELO] con destino a [DESTINO] programado para el día [FECHA] ha sido cancelado debido a [CAUSA DE LA CANCELACIÓN]. <br></br><br></br>Entendemos que esto puede ocasionar inconvenientes en sus planes de viaje y estamos trabajando para ofrecerle las mejores soluciones posibles. A continuación, le ofrecemos las siguientes opciones:</p>
            <div className="container-reintegrar">
                <button className="button-reintegrar roboto-bold">REEMBOLSO DE DINERO</button>
                <button className="button-reintegrar roboto-bold">REUBICACIÓN DE VUELO</button>
            </div>
        </section>
    );
};

export default ReintegracionVuelo;