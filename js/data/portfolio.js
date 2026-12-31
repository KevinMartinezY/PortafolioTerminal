export const projectData = {
  "ajolote-y-grulla": {
    title: "Ajolote y Grulla",
    description: "Ajolote y Grulla es una tienda en línea especializada en papelería japonesa: artículos en tendencia, piezas de diseñadores independientes y productos ganadores de los Japanese Stationery Awards. La papelería japonesa es difícil de conseguir en México: muchas marcas son pequeñas empresas que no exportan, en los grandes marketplaces se pierde entre miles de resultados y comprar en sitios japoneses implica la barrera del idioma. Ajolote y Grulla acerca estos productos con un catálogo curado, fichas que explican qué hace especial a cada artículo y filtros por tipo, funcionalidad y personalidad de diseño. Público objetivo: estudiantes, diseñadores, arquitectos, creadores de contenido, coleccionistas y aficionados a la planificación creativa y los álbumes de recortes (principalmente de 15 a 35 años). Proyecto integrador del curso Desarrollador Java Full Stack de Generation México.",
    link: "https://edgodinez.github.io/Ajolote-y-Grulla/",
    linkText: "Ver proyecto",
    video: "assets/demo-ajolote-y-grulla.mp4"
  },
  doom: {
    title: "doom.exe",
    description: "Controles: W/A/S/D o flechas para moverte y girar, Ctrl para disparar, Espacio para abrir puertas, Shift para correr y Esc para el menú. En móvil se juega mejor con teclado.",
    game: "doom",
    textOnly: true
  }
};

export const desktopEntries = [
  { type: "directory", name: "programacion" },
  { type: "directory", name: "ciberseguridad" },
  { type: "directory", name: "redes" },
  { type: "directory", name: "no-abrir" },
  { type: "file", name: "about.txt", action: "about" },
  { type: "file", name: "contact.txt", action: "contact" },
  { type: "file", name: "CV.pdf", action: "cv" },
  { type: "file", name: ".env", action: "env" }
];

export const directoryEntries = {
  programacion: [{ type: "project", id: "ajolote-y-grulla" }],
  "no-abrir": [
    {
      type: "file",
      name: "portafolio-ultima-ultima-ultima-version.txt",
      action: "version"
    },
    {
      type: "file",
      name: "rolitas-para-programar.txt",
      action: "music"
    },
    {
      type: "file",
      name: "doom.exe",
      action: "doom"
    }
  ],
  ciberseguridad: [],
  redes: []
};

export const windowData = {
  work: {
    title: "Escritorio",
    description: "",
    showDesktop: true
  },
  about: {
    title: "Sobre mí",
    description: "Desarrollador júnior enfocado en backend con sólida comprensión de algoritmos y POO, y experiencia práctica construyendo lógica de negocio, APIs REST y pruebas unitarias con JUnit mediante Java y Spring Boot, junto con bases de datos relacionales en MySQL. Construyo interfaces web funcionales y responsivas con HTML, CSS, JavaScript y Bootstrap, trabajando bajo el marco Scrum y apoyándome en Git/GitHub para el flujo de trabajo y control de versiones, Postman para probar endpoints, formación actual en despliegue en AWS y Docker.",
    image: "assets/fotodeperfilgit.jpg",
    imageAlt: "Foto de perfil de Kevin"
  },
  contact: {
    title: "Contacto",
    description: "Puedes encontrarme en estos canales de contacto.",
    image: "assets/gatopulgar.webp",
    imageAlt: "Gato levantando el pulgar",
    links: [
      { label: "GitHub", href: "https://github.com/KevinMartinezY" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/kevinmartinezy" },
      { label: "Correo", href: "mailto:kevinadairmtzyanez@gmail.com" },
      { label: "Teléfono", href: "tel:+525573827932" }
    ]
  },
  env: {
    title: ".env",
    description: "PASSWORD=Kp7!mR28_Vx4",
    textOnly: true
  },
  version: {
    title: "portafolio-ultima-ultima-ultima-version.txt",
    description: "Ahora sí, esta sí es la última versión.",
    textOnly: true
  },
  music: {
    title: "rolitas-para-programar.txt",
    description: "",
    textOnly: true,
    links: [
      {
        label: "Twin Tribes - Tower of Glass: https://www.youtube.com/watch?v=_clqb26cx5A&list=RD_clqb26cx5A&start_radio=1",
        href: "https://www.youtube.com/watch?v=_clqb26cx5A&list=RD_clqb26cx5A&start_radio=1"
      },
      {
        label: "Someone To Spend Time With: https://www.youtube.com/watch?v=Xps2MU_uVps&list=RDXps2MU_uVps&start_radio=1",
        href: "https://www.youtube.com/watch?v=Xps2MU_uVps&list=RDXps2MU_uVps&start_radio=1"
      },
      {
        label: "Tricky - Out of Place (feat. Marta Złakowska): https://www.youtube.com/watch?v=7rT2jZnA6UA&list=RD7rT2jZnA6UA&start_radio=1",
        href: "https://www.youtube.com/watch?v=7rT2jZnA6UA&list=RD7rT2jZnA6UA&start_radio=1"
      }
    ]
  },
};
