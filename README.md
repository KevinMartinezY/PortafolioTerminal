# Kevin Martinez | Portafolio

Portafolio personal con una interfaz inspirada en PixelitOS, un escritorio y una terminal interactiva.

## Cómo navegar

- **Portada:** selecciona la foto del gusanito para abrir la terminal.
- **Escritorio:** abre las carpetas `programacion/`, `ciberseguridad/`, `redes/` y `no-abrir/`, además de `about.txt`, `contact.txt`, `CV.pdf` y `.env`. Entra a una carpeta y usa **← Escritorio** para regresar.
- **Proyecto:** dentro de `programacion/`, abre `ajolote-y-grulla` para ver su información, video y enlace.
- **Archivos:** `about.txt` y `contact.txt` abren sus ventanas; `CV.pdf` muestra la confirmación de descarga; `no-abrir/` contiene el archivo de versiones, `rolitas-para-programar.txt` y `doom.exe`.
- **DOOM:** abre `doom.exe` desde `no-abrir/` en el Escritorio o escribe `cd no-abrir` y luego `doom` o `./doom.exe` en la terminal. El comando `doom` es un easter egg y no aparece en `help`. Usa W/A/S/D o las flechas para moverte y girar; Ctrl dispara, Espacio abre puertas, Shift corre y Esc abre el menú. Al minimizar, el emulador se pausa; al cerrar, se detiene y libera. En móvil se recomienda teclado.
- **Contenido de DOOM:** solo se incluye el shareware v1.9 de id Software. El archivo original `doom19s.zip` del [mirror idgames de gamers.org](https://www.gamers.org/pub/idgames/idstuff/doom/doom19s.zip) se verificó con 2,450,688 bytes y MD5 `244d181457c9be5f28b91b488e67e042`. Como el ZIP distribuye un instalador dividido, los archivos del bundle se tomaron del paquete DOSBox compañero de esa distribución. El WAD (`DOOM1.WAD`, 4,196,020 bytes) tiene el SHA-256 verificado `1d7d43be501e67d927e415e0b8f3e29c3bf33075e859721816f652a526cac771`. El bundle `assets/doom-shareware.jsdos` contiene `DOOM.EXE`, `DOOM1.WAD`, `DEFAULT.CFG` y configuración de DOSBox.
- **Audio de DOOM:** `DEFAULT.CFG` activa Sound Blaster para efectos y música, con volumen 8/15. DOSBox usa SB16 y mixer activos; js-dos fija el volumen de salida en 1. Haz clic en el juego para activar el sonido desde el propio emulador.
- **Carga de DOOM:** js-dos se descarga desde su CDN únicamente al abrir el juego; no se carga en la portada.
- **Demo:** al abrir Ajolote y Grulla se intenta reproducir el video con audio en loop; si el navegador bloquea el autoplay audible, se prueba en silencio y quedan los controles de volumen disponibles.
- **Sobre mí y Contacto:** disponibles desde la navegación superior y desde la terminal.
- **Terminal:** escribe `help` para ver los comandos disponibles. Pulsa Tab para autocompletar comandos, carpetas, archivos y proyectos. Los resultados de `ls` son texto; interactúa con ellos escribiendo comandos:
  - `ls`: muestra carpetas y archivos.
  - `cd programacion`, `cd ciberseguridad`, `cd redes` o `cd no-abrir`: entra a una carpeta; `cd ..` regresa al directorio principal.
  - `open ajolote-y-grulla`: abre el proyecto desde `programacion`.
  - `cat about.txt` y `cat contact.txt`: abren la información de Sobre mí y Contacto.
  - `cat portafolio-ultima-ultima-ultima-version.txt`: abre el archivo de versiones desde `no-abrir`.
  - `cat rolitas-para-programar.txt`: abre los enlaces musicales desde `no-abrir`.
  - `clear`: limpia la salida.
  - `exit`: vuelve a la portada.
- **Ventanas:** las vistas abiertas desde la portada no muestran regreso; las abiertas desde el Escritorio tienen **← Escritorio** y desde la terminal, **← Terminal**. Minimizar crea una pestaña en la parte inferior derecha. Al restaurarla, intercambia lugar con la ventana abierta. Se permiten hasta cuatro pestañas minimizadas.
- **Persistencia:** las pestañas minimizadas sobreviven a una recarga en la misma pestaña del navegador y se restauran con su contenido. Se guardan en `sessionStorage` y no se conservan al terminar la sesión.
- **Arranque:** PixelitOS muestra una pantalla breve de inicio; se puede saltar con clic o cualquier tecla. Las animaciones están forzadas incluso con `prefers-reduced-motion`; el indicador `FORZAR_ANIMACIONES` en `js/animations.js` permite volver a respetar esa preferencia.
- **CV:** abre una confirmación para descargar `assets/CV.pdf`; seleccionar **No** o pulsar Escape cierra el diálogo.

## Tecnologías

- HTML
- CSS
- JavaScript vanilla con módulos ES
- Bootstrap 5 por CDN
- GSAP y ScrollTrigger por CDN
- js-dos 8 por CDN, con carga diferida para el easter egg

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
  animations.js         Animaciones GSAP opcionales y su fallback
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
