from database import SessionLocal  # Importa tu sesión de base de datos
import models  # Asegúrate de importar los modelos correctamente
import services

# Crear una instancia de la sesión
db = SessionLocal()

try:
    # Todos los tiquetes
    tiquetes = db.query(models.Tiquetes).all()
    for tiquete in tiquetes:
        print(tiquete.id, tiquete.vuelo_id, tiquete.asiento_id, tiquete.pasajero_id, tiquete.estado, tiquete.numeroAsiento)

    # Reservas
    reservas = db.query(models.Reserva).all()
    for reserva in reservas:
        print(reserva.id, reserva.vuelo_id)

    reserva = db.query(models.Reserva).filter(
        models.Reserva.usuario_id == 2,
        models.Reserva.vuelo_id == "8VLU8J",
        models.Reserva.clase == "PrimeraClase"
    ).first()

    print(reserva.id, reserva.vuelo_id, reserva.usuario_id, reserva.clase)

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