# Paso 1
- Activar el Mysql del xampp
# Paso 2
- En el escritorio estan las dos carpetas proyecto_multimedia(Backend) y front_multimedia(Frontend).
- Abrir en terminales del sistema diferentes las carpetas
- En ambas terminales ejecutar el comando **npm run dev**

# Paso 3
- En la barra del navegador colocar:
http://localhost:5173/login

- Usuario: admin@gmail.com (Se puede revisar en la base de datos)
- Contraseña: 12345

# Modulos a mostrar
- Usuarios
- Dashboard nuevo
- Paquetes
- Banner 

# Funcionalidades nuevas
- Envio de mensaje por correo al registrar. Solo se puede probar por postman


Para desplegar
En front-end
Cambiar en ListSong.jsx y ContentPlayList.jsx, DetalleRespuesta localhost por 51.222.28.61
Cambiar en el .env el API

En back-end
Cambiar nodo development por production
Cambiar en index cors 

 
ssh debian@vps-3c2d4b7b.vps.ovh.ca
XBvpztDYy82U

tar -czvf back-end1.tar.gz proyecto_multimedia/
tar -czvf front-end1.tar.gz frontend_multimedia/
scp back-end1.tar.gz debian@51.222.28.61:/home/debian
scp  front-end1.tar.gz debian@51.222.28.61:/home/debian
tar -xzvf front-end1.tar.gz
tar -xzvf back-end.tar.gz
tar -xzvf back-end1.tar.gz
docker-compose up --build -d
 
Borrar el volumen documentos
Detener los contenedores
docker stop $(docker ps -aq)
Borrar los contenedores
docker rm $(docker ps -aq)
borrar el volumen
docker volume rm documentos
Volverlo a crear
docker volume create documentos




ssh root@145.223.75.85
Nuevas claves servidor :iFll*0QE|ZJ8p]C#u08   ;vKqbux7qSBMIIiu&5iC
IP 145.223.75.85
root


En back-end
Cambiar nodo development por production
Cambiar en index cors 

tar -czvf back-end1.tar.gz proyecto_multimedia/
scp back-end1.tar.gz root@145.223.75.85:/home/ubuntu

Para desplegar
En front-end
Cambiar en el .env el API

tar -czvf front-end1.tar.gz frontend_multimedia/
scp front-end1.tar.gz root@145.223.75.85:/home/ubuntu
tar -xzvf back-end1.tar.gz

docker-compose up --build -d


Toca en este servidor detener primero los servicios, comprobar que puertos no estén en uso
sudo lsof -i :8080 80 3300 3306

sudo kill -9 1256 1269 # matar los procesos


