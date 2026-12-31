# Portafolio v2 terminal — Diseño

Referencia visual: wireframes de Kevin en Figma, archivo Portafolio Kevin, Interface v2. Capturas en la carpeta referencias/.
Estilo: oscuro siempre, sin modo claro. Limpio, fluido, moderno, no saturado. Azul apagado, verde solo como acento chico. Animaciones suaves y visibles al cambiar de sección. Evitar aspecto genérico de IA.

## Frame 1 — Página principal (Interface v2 - 1)
- Fondo negro.
- Logo `k` blanco arriba a la izquierda.
- Arriba a la derecha, en una fila: CV, Work, About, Contact.
- Centro: foto circular de perfil. A su izquierda, flecha curva con texto inclinado "Click here to enter to terminal !!!" apuntando al perfil.
- Debajo del perfil: "Kevin Martinez" grande, "Java Full Stack Developer" más chico.
- Abajo a la izquierda: iconos GitHub, LinkedIn, correo, teléfono.
- CV conserva `href="#"` y abre una confirmación visual para descargar `assets/CV.pdf`, con opciones **Sí** y **No**.

## Frame 2 — Terminal (Interface v2 - 6)
- Fondo negro, redes y teléfono abajo a la izquierda se mantienen.
- Ventana centrada: barra superior delgada con logo `k` a la izquierda y botones minimizar, maximizar, cerrar a la derecha.
- Cuerpo de la terminal: rectángulo grande de esquinas muy redondeadas, borde claro fino, fondo negro.
- Adentro: "Welcome, to get some help, type /help", luego prompt `kev@terminal:~$` con cursor.
- Sin Work, About ni Contact dentro de la terminal.

## Frame 3 — Ventana emergente dinámica (Interface v2 - 7)
- Misma barra superior que la terminal: logo `k` izquierda, Título centrado, botones minimizar, maximizar, cerrar derecha.
- Cuerpo redondeado oscuro igual que la terminal.
- Izquierda: Descripción arriba, Link abajo.
- Derecha: Video demo en rectángulo redondeado.
- Es una plantilla: la función llena Título, Descripción, Link y Video según lo que abra el usuario. Ejemplo ya probado en wireframe: Ajolote y Grulla con su descripción, video demo y link.

## Flujo
Principal → clic en perfil → terminal → `help`, `ls`, `cd proyectos`, `open ajolote-y-grulla` → ventana emergente con demo y link en vivo → cerrar regresa a la terminal → cerrar o minimizar la terminal regresa a la principal.
About se abre como `cat about.txt` en la misma ventana emergente. Contact igual, con correo y redes.
Easter egg al final: comando oculto `doom`, solo desde la terminal.
