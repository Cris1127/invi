const CONFIG = {
  // 1. Pega aquí tu Access Key gratuita de https://web3forms.com/
  web3formsAccessKey: "f5bdea56-e494-4542-be50-acb906f49438",

  // 2. Asunto con el que te llegará el correo cuando ella confirme
  emailSubject: "💖 ¡Dijo que SÍ! Confirmación de cita",

  // 3. Textos principales (puedes editarlos a tu gusto)
  textos: {
    tituloPrincipal: "¿Quieres salir?",
    subtituloPrincipal: "Estaría cool escuchar tu voz en persona y ver tus gestos JAJAJA",
    botonSi: "¡SÍ, OBVIO! ",
    botonNoInicial: "No 😢",

    tituloPaso2: "Ya ves que tenía razón? JAJAJA 😜",
    subtituloPaso2: "Qué día y hora te queda mejor?",

    tituloPaso3: "Podriamos ir a comer algo tu dime?",
    subtituloPaso3: "O hacer algo que tu quieras?, alla abajito puedes decirme :)",

    tituloFinal: "Salida Confirmada! 🏍️💨",
    mensajeFinal: "Llegaré por ti entonces 😊",

    botonSalir: "Listo, salir",
    badgeDespedida: "", // Déjalo en "" para que no salga etiqueta arriba
    tituloDespedida: "Misión cumplida JAJAJA",
    mensajeDespedida: "Hasta Pocoyó se puso contento que dijiste que si JAJAJA, ya puedes cerrar esta ventana ",
    gifDespedida: "assets/mision-cumplida.gif", // Guarda tu GIF ahí o pega una URL directa de Giphy
    altGifDespedida: "Misión cumplida"
  },

  // 4. Stickers de las 4 esquinas (puedes poner URLs de GIFs o rutas locales como "assets/gatito1.gif")
  stickers: {
    arribaIzquierda: "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExMmlydXZ2ZnI4a2d4eWUyMzJuYzlhbnRubjViaHlqbjVlNWEyNmd4NiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/KNoRxXlAvISxtAuGhz/giphy.gif",
    arribaDerecha: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHJ6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3oriO0OEd9QIDdllqo/giphy.gif",
    abajoIzquierda: "https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXZsNmNmZGJtYndnMjJoeThtYWFkc2F3cW5qcnlucHoxZnFmNDlyaiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/UuzwffmvtBNGjYyEUe/giphy.gif",
    abajoDerecha: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOXJ6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6Z3B6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/mlvseq9yvZhba/giphy.gif"
  },

  // Botón inicial: usa { tipo: "texto" } o { tipo: "gif" }
  botonNoInicial: { tipo: "texto", valor: "No 😢" },
  // Si quieres que desde el principio sea SOLO un GIF, reemplaza la línea de arriba por:
  // botonNoInicial: { tipo: "gif", valor: "assets/no-inicio.gif", alt: "No" },

  // 5. Frases o GIFs cuando intente tocar el botón "No"
  frasesBotonNo: [
    "¿Segura?",
    { tipo: "gif", valor: "assets/no-1.gif", alt: "No" },
    "Niña Necia deja el NO JAJAJA",
    "No habrán mariscos JAJA",
    "Piénsalo otra vez 👀",
    "El botón verde es el mero mero JAJA",
    { tipo: "gif", valor: "assets/no-2.gif", alt: "No" },
    "Ella Jura que dirá que no 🗣️",
    "No voy a loquear manejando JAJAJA"
  ],

  // 6. Horarios rápidos (ella también podrá elegir hora exacta si toca "Tú dime la hora")
  horarios: [
    { label: "Por la tarde (4:00 PM)", hora: "16:00" },
    { label: "Al atardecer (6:00 PM)", hora: "18:00" },
    { label: "Por la noche (8:00 PM)", hora: "20:00" },
    { label: "Tú dime la hora ⏰", hora: null }
  ],

  // 7. Opciones de comida (edita, agrega o quita las que quieras)
  comidas: [
    { emoji: "🍕", nombre: "Pizza" },
    { emoji: "🌮", nombre: "Tacos (de pastor no Obvio JAJA" },
    { emoji: "🍔", nombre: "Hamburguesas" },
    { emoji: "🍝", nombre: "Pasta / Lasagna" },
    { emoji: "🍦", nombre: "Helado" },
    { emoji: "☕", nombre: "Café" },
    { emoji: "🍗", nombre: "Alitas" },
    { emoji: "🧇", nombre: "Crepas" }
  ],

  // 8. Pantalla anterior a "¿Quieres salir?"
  intro: {
    mostrarStickers: false,       // Cambia a true si quieres los 4 stickers también aquí
    badge: "",                    // Déjalo en "" si solo quieres el título, imagen y botón
    titulo: "Antes que nada mi amigo Joan pasa a saludarte",
    texto: "Y a desearte que pases un bonito dia/noche ☺️ (Porque sino luego dicen que uno no es educado :v JAJAJA)",
    imagen: "assets/portada.jpg", // Guarda tu imagen en assets/ (cuida mayúsculas/minúsculas)
    altImagen: "Portada de la invitación",
    botonContinuar: "Continuar ➡️"
  }
};