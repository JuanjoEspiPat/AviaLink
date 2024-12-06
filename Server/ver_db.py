from database import SessionLocal  # Importa tu sesión de base de datos
import models  # Asegúrate de importar los modelos correctamente
import services

# Crear una instancia de la sesión
db = SessionLocal()

try:
    tiquete = db.query(models.Tiquetes).filter(models.Tiquetes.usuario_id == 2, models.Tiquetes.vuelo_id == "8VLU8J", models.Tiquetes.estado == "Comprado", models.Tiquetes.clase == "PrimeraClase").first()


    reserva = db.query(models.Reserva).filter(
        models.Reserva.usuario_id == 2,
        models.Reserva.vuelo_id == "8VLU8J",
        models.Reserva.clase == "PrimeraClase"
    ).first()

    tiquetes_reserva = reserva.tiquetes

    #Devolver los datos de todos los pasajeros de ese vuelo, con la clase del tiquete y del usuario
    pasajeros = db.query(models.Pasajero).filter(models.Pasajero.vuelo_id == "8VLU8J", models.Pasajero.usuario_id == 2).all()
    lista_pasajeros = []

    for pasajero in pasajeros:
        tiquete_pasajero = db.query(models.Tiquetes).filter(models.Tiquetes.id == pasajero.tiquete_id).first()
        
        #Buscar en la lista de tiquetes de la reserva si se encuentra el id de este tiquete
        for id_tiquete in tiquetes_reserva:
            id_tiquete = int(id_tiquete)
            if id_tiquete == tiquete_pasajero.id:
                continue #No se puede cambiar de silla si está en la lista de tiquetes de la reserva
            else:
                lista_pasajeros.append(pasajero) #Se puede cambiar de silla si no está en la lista de tiquetes de la reserva

        if tiquete_pasajero.clase != tiquete.clase and tiquete_pasajero in lista_pasajeros:
            lista_pasajeros.remove(pasajero)

    for pasajero in lista_pasajeros:
        print(pasajero.id, pasajero.nombre, pasajero.apellido, pasajero.vuelo_id, pasajero.usuario_id)

except Exception as e:
    print(f"Error: {e}")
finally:
    # Cierra la sesión
    db.close()


'''
import pandas as pd
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import models  # Asegúrate de que el módulo 'models' contiene las clases de tus tablas

# Configura tu conexión a la base de datos
engine = create_engine('sqlite:///database.db')  # Cambia esto si usas otra base de datos
Session = sessionmaker(bind=engine)
session = Session()

# Lista de modelos que deseas importar
clases_a_importar = [
    models.UsuarioGeneral,
    models.Usuario,
    models.Root,
    models.Cliente,
    models.Administrador,
    models.Asiento,
    models.Vuelo,
    models.Tarjeta,
    models.Credito,
    models.Debito,
    models.CorreosSuscritos,
    models.Compra,
    models.EnCarrito,
    models.Promociones,
    models.Maleta,
    models.Chat,
    models.Mensaje,

]

def importar_data():
    for modelo in clases_a_importar:
        # Usa el nombre de la tabla para leer el archivo CSV
        table_name = modelo.__tablename__
        file_name = f'{table_name}.csv'
        try:
            # Carga los datos desde el archivo CSV
            df = pd.read_csv(file_name)

            # Inserta los datos en la tabla correspondiente
            df.to_sql(table_name, engine, if_exists='append', index=False)
            print(f'Datos importados a la tabla {table_name} desde {file_name}')
        except Exception as e:
            print(f'Error importando {file_name}: {e}')

# Ejecuta la función de importación
importar_data()'''

'''
import pandas as pd
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import models  # Asegúrate de que el módulo se llama 'models.py'

# Configura tu conexión a la base de datos
engine = create_engine('sqlite:///database.db')  # Cambia esto si usas otra base de datos
Session = sessionmaker(bind=engine)
session = Session()

# Lista de clases que deseas exportar
clases_a_exportar = [
    models.UsuarioGeneral,
    models.Usuario,
    models.Root,
    models.Cliente,
    models.Administrador,
    models.Asiento,
    models.Vuelo,
    models.Tiquetes,
    models.Pasajero,
    models.Tarjeta,
    models.Credito,
    models.Debito,
    models.CorreosSuscritos,
    models.Compra,
    models.EnCarrito,
    models.Promociones,
    models.Maleta,
    models.Chat,
    models.Mensaje,

    # No incluyas Tarjeta, Credito, y Debito
]

def export_data():
    for modelo in clases_a_exportar:
        # Usa el nombre de la tabla para leer los datos
        table_name = modelo.__tablename__
        # Lee la tabla en un DataFrame
        df = pd.read_sql_table(table_name, engine)
        # Exporta a CSV
        df.to_csv(f'{table_name}.csv', index=False)
        print(f'Exportado: {table_name}.csv')

# Ejecuta la función de exportación
export_data()
'''