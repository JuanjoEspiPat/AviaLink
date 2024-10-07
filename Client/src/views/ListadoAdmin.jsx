import React, { useState } from "react";
import { Link } from "react-router-dom";
import PropTypes from 'prop-types';
import { 
  Tabs, 
  Tab, 
  Box, 
  Avatar, 
  useMediaQuery, 
  useTheme 
} from "@mui/material";

import Grid from '@mui/material/Grid2';

import '../styles/ListadoAdmin.css';

const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

const a11yProps = (index) => {
  return {
    id: `tab-${index}`,
    'aria-controls': `tabpanel-${index}`,
  };
};

const administradores = [
  {
    id: 1,
    nombre: "Juan",
    apellido: "Pérez",
    email: "juanespi@gmail.com",
    dni: "12345678",
    direccion: "Calle Falsa 123",
    genero: "Masculino",
    foto: "",
  },
  {
    id: 2,
    nombre: "María",
    apellido: "Gómez",
    email: "maria@gmail.com",
    dni: "87654321",
    direccion: "Calle Falsa 456",
    genero: "Femenino",
    foto: "",
  },
];

const ListadoAdmin = () => {
  const [value, setValue] = useState(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const handleDelete = (id) => {
    console.log(`Borrar administrador con ID: ${id}`);
  };

  return (
    <section className="section-listado-admin">
      <h1 className="title">ADMINISTRADORES</h1>
      <div className="container">
        <Link to="/crear-administrador" className="roboto-bold btn-password button-submit">
            CREAR ADMINISTRADOR <img src="icons/add.svg" alt="Crear" />
        </Link>
        <Box 
            sx={{ 
            flexGrow: 1, 
            display: 'flex', 
            flexDirection: isMobile ? 'column' : 'row',
            height: isMobile ? 'auto' : 400,
            alignItems: isMobile ? 'center' : 'flex-start',
            justifyContent: isMobile ? 'center' : 'flex-start',
            marginTop: 2,
            }}
        >
            <Tabs
                orientation={isMobile ? 'horizontal' : 'vertical'}
                variant="scrollable"
                value={value}
                onChange={handleChange}
                aria-label="Responsive tabs"
                sx={{ 
                    borderRight: isMobile ? 0 : 1, 
                    borderBottom: isMobile ? 1 : 0, 
                    borderColor: 'divider',
                    width: 'auto',
                    '& .Mui-selected': {
                    color: '#EF233C',
                    },
                    '& .MuiTabs-indicator': {
                    backgroundColor: '#EF233C'
                    },
                    backgroundColor: '#EDF2F4',
                    borderRadius: '5px',
                    border: '1px solid #8D99AE',
                    maxHeight: '400px',
                    maxWidth: '600px',
                }}
            >
            {administradores.map((admin, index) => (
                <Tab
                key={admin.id}
                label={
                    <div className="select-admin">
                    <Avatar 
                        alt={admin.nombre}
                        src={admin.foto}
                        sx={{ width: 30, height: 30, marginRight: '10px' }}
                    />
                    <span style={{color: value === index ? '#EF233C' : 'inherit', fontFamily:'roboto' }}>
                        {admin.id} - {admin.nombre} {admin.apellido}
                    </span>
                    </div>
                } 
                {...a11yProps(index)} 
                />
            ))}
            </Tabs>
            {administradores.map((admin, index) => (
            <TabPanel
                value={value} 
                index={index} 
                key={admin.id}
            >
                <Box
                className="content-admin"
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: isMobile ? '100%' : 'auto',
                    textAlign: isMobile ? 'center' : 'left',
                }}
                >
                    <Box 
                        sx={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        justifyContent: 'center', 
                        mb: 2 
                        }}
                    >
                        <Avatar 
                        alt={admin.nombre}
                        src={admin.foto}
                        sx={{ width: 50, height: 50, marginBottom: '10px' }}
                        />
                        <p className="Roboto-bold title-item-admin">ADM - {admin.id}</p>
                        <p className="Roboto-bold title-item-admin">{admin.nombre} {admin.apellido}</p>
                    </Box>
                    <Grid container rowSpacing={3} columnSpacing={1}>
                        {[
                        { label: "Correo Electrónico", value: admin.email },
                        { label: "DNI", value: admin.dni },
                        { label: "Dirección", value: admin.direccion },
                        { label: "Género", value: admin.genero },
                        ].map((item, idx) => (
                        <React.Fragment key={idx}>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <p className="Roboto-bold title-item-admin">{item.label}</p>
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <p className="Roboto-bold text-item-admin">{item.value}</p>
                            </Grid>
                        </React.Fragment>
                        ))}
                        <Grid size={12}>
                            <button 
                                type="button"
                                onClick={() => handleDelete(admin.id)}
                                className="roboto-bold btn-admin btn-cancel button-submit"
                            >
                                BORRAR ADMINISTRADOR <img src="icons/trash.svg" alt="borrar" />
                            </button>
                        </Grid>
                    </Grid>
                </Box>
            </TabPanel>
            ))}
        </Box>
      </div>
    </section>
  );
};

export default ListadoAdmin;