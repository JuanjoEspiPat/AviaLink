import Grid from '@mui/material/Grid2';
import { useContext, useEffect, useState } from "react";
import Cards from 'react-credit-cards-2';
import 'react-credit-cards-2/dist/es/styles-compiled.css';
import '../styles/AgregarTarjeta.css';
import { Link } from 'react-router-dom';
import Alertas from '../components/Alertas';
import { getDataWithToken, putDataWithToken } from '../services/Api';
import { UserContext } from '../context/UserContext';

const EditarTarjeta = () => {
    const { token } = useContext(UserContext);
    const [minDate, setMinDate] = useState('');
    const [maxDate, setMaxDate] = useState('');
    const [success, setSuccess] = useState('');

    const id = new URLSearchParams(location.search).get('id');

    const [tarjeta, setTarjeta] = useState({
        number: '',
        expiry: '',
        cvc: '',
        name: '',
        direccionTitular: '',
        tipoTarjeta: '',
        issuer: '',
    });

    const [errors, setErrors] = useState({
        number: '',
        expiry: '',
        cvc: '',
        name: '',
        direccionTitular: '',
        tipoTarjeta: '',
        error: '',
    });

    const regex = {
        nombres: /^[A-Za-zÁÉÍÓÚáéíóúñÑ]+([ '-][A-Za-zÁÉÍÓÚáéíóúñÑ]+)*$/,
        direccion: /^(Calle |Carrera |Diagonal |Avenida )[A-Za-z0-9ÁÉÍÓÚáéíóúñÑ#.,\-º\s][A-Za-z0-9ÁÉÍÓÚáéíóúñÑ#.,\-º\s]*$/,
    };

    useEffect(() => {
        const today = new Date();
        
        const min = new Date(Date.now() + 86400000).toISOString().split('T')[0] 
        setMinDate(min);
        
        const max = new Date();
        max.setFullYear(today.getFullYear() + 10);
        setMaxDate(max.toISOString().split("T")[0]);

        const getTarjetas = async () => {
            try {
                const response = await getDataWithToken(`/api/tarjeta?id=${id}`, token);
                setTarjeta({
                    number: response.numeroTarjeta,
                    expiry: response.fechaVencimiento,
                    cvc: response.codigoSeguridad,
                    name: response.nombreTitular,
                    direccionTitular: response.direccionTitular,
                    tipoTarjeta: response.tipoTarjeta,
                })
            }
            catch (error) {
                console.error('Error al obtener tarjetas:', error);
            }
        };
        getTarjetas();

    }, []);

    useEffect(() => {
        if ((tarjeta.number.length >= 14|| tarjeta.number.length == 0) && tarjeta.issuer != 'unknown') {
            setErrors((prev) => ({ ...prev, number: '' }));
        } else if (tarjeta.issuer == 'unknown') {
            setErrors((prev) => ({ ...prev, number: 'Número de tarjeta inválido' }));
        } else {
            setErrors((prev) => ({ ...prev, number: 'Número de tarjeta inválido' }));
        }
    }, [tarjeta.number, tarjeta.issuer]);

    const handleInputChange = (evt) => {
        const { name, value } = evt.target;
        setErrors((prev) => ({ ...prev, error: '' }));
        setTarjeta((prev) => ({ ...prev, [name]: value }));

        if (name === 'expiry') {
            let today = new Date();
            let expiry = new Date(value);
            if (expiry < today) {
                setErrors((prev) => ({ ...prev, expiry: 'La tarjeta está expirada' }));
            } else {
                setErrors((prev) => ({ ...prev, expiry: '' }));
            }
        }

        if (name === 'cvc') {
            if (value.length < 3 || value.length >3) {
                setErrors((prev) => ({ ...prev, cvc: 'Valor CVC incorrecto' }));
            } else {
                setErrors((prev) => ({ ...prev, cvc: '' }));
            }
        }

        if (name === 'tipoTarjeta') {
            if (value === '') {
                setErrors((prev) => ({ ...prev, tipoTarjeta: 'Seleccione el tipo de tarjeta' }));
            } else {
                setErrors((prev) => ({ ...prev, tipoTarjeta: '' }));
            }
        }

        if (name === 'name') {
            if (!regex.nombres.test(value)) {
                setErrors((prev) => ({ ...prev, name: 'Nombre inválido' }));
            } else {
                setErrors((prev) => ({ ...prev, name: '' }));
            }
        }

        if (name === 'direccionTitular') {
            if (!regex.direccion.test(value)) {
                setErrors((prev) => ({ ...prev, direccionTitular: 'Dirección inválida' }));
            } else {
                setErrors((prev) => ({ ...prev, direccionTitular: '' }));
            }
        }

    }

    const handleInputFocus = (evt) => {
        setTarjeta((prev) => ({ ...prev, focus: evt.target.name }));
    }

    const handleCallback = ({ issuer }, isValid) => {
        if (isValid) {
            setTarjeta((prev) => ({ ...prev, issuer: issuer }));
        }
    };

    const submitTarjeta = async () => {
        const data = {
            "id": id,
            "nombreTitular": tarjeta.name,
            "numeroTarjeta": tarjeta.number,
            "fechaVencimiento": tarjeta.expiry,
            "codigoSeguridad": tarjeta.cvc,
            "tipoTarjeta": tarjeta.tipoTarjeta,
            "direccionTitular": tarjeta.direccionTitular,
        };
        try {
            const response = await putDataWithToken(`/api/editar_tarjeta`, data, token);
            if (response) {
                setSuccess('Tarjeta agregada exitosamente');
            }
        } catch (error) {
            if (error.response.data.detail === 'Ya tienes una tarjeta de debito con ese número') {
                setErrors((prev) => ({ ...prev, error: 'Ya tienes una tarjeta de debito con ese número' }));
            } else if (error.response.data.detail === 'Ya tienes una tarjeta de credito con ese número'){
                setErrors((prev) => ({ ...prev, error: 'Ya tienes una tarjeta de credito con ese número' }));
            }else {
                console.error('Error al editar tarjeta:', error);
                setErrors((prev) => ({ ...prev, error: 'Error al editar tarjeta' }));
            }
        }
    }

    const handleSubmit = (evt) => {
        evt.preventDefault();
        
        if (errors.number === '' && errors.expiry === '' && errors.cvc === '' && errors.name === '' && errors.direccionTitular === '' && errors.tipoTarjeta === '') {
            submitTarjeta();
        } else {
            setErrors((prev) => ({ ...prev, error: 'Por favor, corrija los errores' }));
        }
    }

    return (
        <section className="section-agregar-tarjeta">
            <h1 className='title'>Editar Tarjeta</h1>
            <Cards
                number={tarjeta.number}
                expiry={tarjeta.expiry.slice(5, 7) + '/' + tarjeta.expiry.slice(2, 4)}
                cvc={tarjeta.cvc}
                name={tarjeta.name}
                focused={tarjeta.focus}
                placeholders={{name: 'NOMBRE COMPLETO'}}
                locale={{valid: 'VÁLIDO HASTA'}}
                callback={handleCallback}
            />
            
            <form  onSubmit={handleSubmit}>
                <Grid container spacing={2} className='container-agregar-tarjeta'>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-password">Tipo de tarjeta *</label>
                        <select
                            type="text"
                            name="tipoTarjeta"
                            placeholder="Tipo de tarjeta"
                            className="select-vuelo"
                            value={tarjeta.tipoTarjeta}
                            onChange={handleInputChange}
                            onFocus={handleInputFocus}
                            required
                        >
                            <option value="">Tipo de tarjeta</option>
                            <option value="Credito">Credito</option>
                            <option value="Debito">Debito</option>
                        </select>
                        {errors.tipoTarjeta && <p className="roboto-bold error-message message-password">{errors.tipoTarjeta}</p>}
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-password">Numero de tarjeta *</label>
                        <input
                            type="number"
                            name="number"
                            placeholder="Numero de tarjeta"
                            className="input-password"
                            value={tarjeta.number}
                            required
                            onChange={(e) => {
                                if (e.target.value.length <= 19) {
                                    handleInputChange(e);
                                }
                            }}
                            onFocus={handleInputFocus}
                        />
                        {errors.number && <p className="roboto-bold error-message message-password">{errors.number}</p>}
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-password">Nombre titular *</label>
                        <input
                            type="text"
                            name="name"
                            maxLength={40}
                            required
                            placeholder="Nombre del titular de la tarjeta"
                            className="input-password"
                            value={tarjeta.name}
                            onChange={handleInputChange}
                            onFocus={handleInputFocus}
                        />
                        {errors.name && <p className="roboto-bold error-message message-password">{errors.name}</p>}
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-password">Fecha de expiración *</label>
                        <input
                            type="date"
                            name="expiry"
                            placeholder="MM/YY"
                            className="input-password"
                            required
                            value={tarjeta.expiry}
                            onChange={handleInputChange}
                            onFocus={handleInputFocus}
                            min={minDate}
                            max={maxDate}
                        />
                        {errors.expiry && <p className="roboto-bold error-message message-password">{errors.expiry}</p>}
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-password">Codigo de seguridad CVC *</label>
                        <input
                            required
                            type="number"
                            name="cvc"
                            placeholder="CVC"
                            className="input-password"
                            value={tarjeta.cvc}
                            onChange={(e) => {
                                if (e.target.value.length <= 3) {
                                    handleInputChange(e);
                                }
                            }}
                            onFocus={handleInputFocus}
                        />
                        {errors.cvc && <p className="roboto-bold error-message message-password">{errors.cvc}</p>}
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <label className="roboto-bold label-password">Dirección del titular *</label>
                        <input
                            required
                            type="text"
                            name="direccionTitular"
                            placeholder="Dirección del titular de la tarjeta"
                            className="input-password"
                            value={tarjeta.direccionTitular}
                            onChange={handleInputChange}
                            onFocus={handleInputFocus}
                        />
                        {errors.direccionTitular && <p className="roboto-bold error-message message-password">{errors.direccionTitular}</p>}
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                        <button className="button-submit row roboto-bold" type="submit">
                            Editar Tarjeta
                        </button>
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                        <Link to="/metodos_pago" className="button-submit btn-cancel roboto-bold"> Cancelar </Link>
                    </Grid>
                </Grid>
                {errors.error && <p className="roboto-bold error-message message-password">{errors.error}</p>}
                
            </form>
            {success !== "" && <Alertas mensaje={success} redirige={true} link="/metodos_pago" />}
            {errors.error && <Alertas mensaje={errors.error} />}
        </section>
    )
}

export default EditarTarjeta;