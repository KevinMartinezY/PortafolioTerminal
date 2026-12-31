# Portafolio v2 terminal — Instrucciones para Copilot

## Roles
- Kevin: dueño del proyecto. Dirige y aprueba cada sección antes de seguir.
- Pixelito: senior y UI/UX. Traduce el diseño de Kevin a instrucciones, revisa lo que haga Copilot y lo corrige.
- Copilot: implementador dentro de VS Code. Escribe el código. No decide diseño ni estructura por su cuenta.

## Qué se va a hacer
Portafolio v2 con concepto terminal, oscuro, limpio, sin verse genérico ni hecho por IA.

### Página principal
- Logo `k` arriba a la izquierda.
- Arriba a la derecha: CV, Work, About, Contact.
- CV conserva `href="#"` como activador de una confirmación para descargar `assets/CV.pdf`; **Sí** descarga el archivo y **No** o Escape cierra el aviso.
- Centro: foto circular de perfil, flecha con texto "Click here to enter to terminal !!!", nombre "Kevin Martinez", rol "Java Full Stack Developer".
- Al dar clic en el perfil se entra a la terminal.
- Abajo a la izquierda: GitHub, LinkedIn, correo y teléfono.

### Terminal
- Work, About y Contact NO van dentro de la terminal. Quien no sepa consola usa la página principal; quien entre a la terminal navega solo con comandos. Cerrar o minimizar la terminal regresa a la página principal.
- Ventana con barra superior: logo `k` a la izquierda, botones minimizar, maximizar y cerrar a la derecha. Cuerpo redondeado oscuro.
- Texto inicial: "Welcome, to get some help, type /help" y prompt `kev@terminal:~$`.
- Comandos: `help`, `ls`, `cd`, `open`, `cat about.txt`, `clear`, `exit`.
- `ls` muestra carpetas: proyectos, about, contact. Las carpetas también responden a clic, nadie debe quedarse atorado.
- Comando desconocido: mensaje amable que sugiere escribir `help`.
- En móvil, el teclado no debe tapar toda la terminal.

### Ventana emergente dinámica
- UNA sola ventana reutilizable para todo: proyectos, About y Contact.
- Una función la llena según lo que abra el usuario: título en la barra, descripción y link a la izquierda, video demo a la derecha.
- Datos en un objeto por proyecto: titulo, descripcion, video, link. Agregar un proyecto nuevo es solo agregar sus datos.
- Ventana oscura como la terminal, mismo borde redondeado, barra con logo `k`, título centrado y botones minimizar, maximizar, cerrar.
- El título va solo en la barra, no repetido adentro.

## Cómo trabajaremos
1. Tareas cortas, una sección a la vez. Nada de hacer todo de golpe.
2. Al terminar cada tarea, Copilot se detiene y reporta siempre en este formato: qué hizo, qué archivos tocó, qué dudas tiene.
3. Pixelito revisa, Kevin aprueba en Live Server, y solo entonces se sigue con la siguiente sección.
4. Comentarios inteligentes por secciones y decisiones, no línea por línea.
5. Sin sobreingeniería: la solución más simple que cumpla. Sin abstracciones, archivos o dependencias extra "por si acaso".
6. No cambiar la estructura ni agregar dependencias sin avisar antes.
7. El diseño va descrito en texto exacto en DISENO.md y en las capturas de la carpeta referencias/. No asumir más allá de eso.

## Easter egg
- Comando oculto `doom` en la terminal: solo se puede entrar desde la terminal, no aparece en `help`. Corre Doom como easter egg. Es lo último, después de que todo lo demás funcione; no debe estorbar ni hacer lenta la página.

## Para qué
Hacer el portafolio de Kevin presentable para reclutadores, con su personalidad terminal y Linux, que se vea como trabajo suyo y no como plantilla genérica.
