# Kevin Martinez | Portafolio

Portafolio personal con una interfaz inspirada en una terminal. Desde la portada se puede navegar por los proyectos y la información de Kevin, o abrir una terminal interactiva.

## Cómo navegar

- **Portada:** selecciona la foto del gusanito para abrir la terminal.
- **Proyectos:** abre el explorador. Selecciona una carpeta para ver los datos del proyecto en la ventana dinámica.
- **Demo:** al abrir Ajolote y Grulla se intenta reproducir el video con audio; si el navegador bloquea el autoplay audible, se prueba en silencio y quedan los controles disponibles.
- **Sobre mí y Contacto:** disponibles desde la navegación superior y desde la terminal.
- **Terminal:** escribe `help` para ver los comandos disponibles:
  - `ls`: muestra carpetas y archivos.
  - `cd programacion`, `cd ciberseguridad` o `cd redes`: entra a una carpeta; `cd ..` regresa.
  - `open ajolote-y-grulla`: abre el proyecto desde `programacion`.
  - `cat about.txt` y `cat contact.txt`: abren la información de Sobre mí y Contacto.
  - `clear`: limpia la salida.
  - `exit`: vuelve a la portada.
- **Ventanas:** minimizar crea una pestaña en la parte inferior derecha. Al restaurarla, intercambia lugar con la ventana abierta. Se permiten hasta cuatro pestañas minimizadas.
- **Persistencia:** las pestañas minimizadas sobreviven a una recarga en la misma pestaña del navegador y se restauran con su contenido. Se guardan en `sessionStorage` y no se conservan al terminar la sesión.
- **Arranque:** una pantalla breve muestra el inicio del portafolio; se puede saltar con clic o cualquier tecla y se omite si está activo `prefers-reduced-motion`.
- **CV:** abre una confirmación para descargar `assets/CV.pdf`; seleccionar **No** o pulsar Escape cierra el diálogo.

## Tecnologías

- HTML
- CSS
- JavaScript vanilla con módulos ES
- Bootstrap 5 por CDN
- GSAP y ScrollTrigger por CDN

## Ejecutar localmente

Abre la carpeta del proyecto en Visual Studio Code, instala la extensión **Live Server** si aún no está instalada y selecciona **Open with Live Server** sobre `index.html`.

## Estructura

```text
assets/                 Fotos, demo de video, CV y favicon
css/
  components/           Estilos de navbar, footer, terminal, ventanas, arranque y diálogo CV
  pages/                Estilos de la portada
  main.css              Importaciones y estilos globales
js/
  components/           Navbar, footer, terminal, ventanas, pestañas, arranque y diálogo CV
  data/portfolio.js     Datos editables de proyectos y secciones
  pages/                Render de la portada
  app.js                Punto de entrada y montaje en #app
referencias/             Capturas de los wireframes
index.html               Documento de entrada
INSTRUCCIONES.md          Guía del proyecto
DISENO.md                 Especificaciones visuales y funcionales
```

## Contacto y perfiles

- GitHub: [KevinMartinezY](https://github.com/KevinMartinezY)
- LinkedIn: [kevinmartinezy](https://www.linkedin.com/in/kevinmartinezy)
- Correo: [kevinadairmtzyanez@gmail.com](mailto:kevinadairmtzyanez@gmail.com)
- Teléfono: [+52 55 7382 7932](tel:+525573827932)

El portafolio aún no tiene una URL publicada.
