'use strict';

const CONTENIDO = {
  apodo: 'Corazón',
  carta: {
    saludo: 'Hola, amor:',
    parrafos: [
      'Feliz cumpleaños número 26. Qué alegría tan grande es estar junto a ti y verte crecer, año con año.',
      'Ha pasado el tiempo y yo te sigo viendo con los mismos ojos: tan bella y tan maravillosa como el primer día que te volví a ver, en aquel parque.',
      'Eres lo más hermoso que me ha pasado en la vida, y agradezco cada segundo que paso a tu lado.',
      'Gracias también por darme esta familia, que tanto amo y que es mi mayor tesoro.',
      'Hoy celebramos tu vida, y yo celebro la suerte de compartirla contigo.'
    ],
    despedida: 'Con todo mi amor,',
    firma: 'Tu esposo, tu compañero y tu mejor amigo.'
  },
  recuerdos: [
    { foto: 'fotos/foto1.jpeg', frase: 'Tú y yo' },
    { foto: 'fotos/foto2.jpeg', frase: 'Esa sonrisa' },
    { foto: 'fotos/foto3.jpeg', frase: 'La mejor navidad' },
    { foto: 'fotos/foto4.jpeg', frase: 'Siempre juntos' },
    { foto: 'fotos/foto5.jpeg', frase: 'Mi favorita' },
    { foto: 'fotos/foto6.jpeg', frase: 'Y los que faltan' }
  ],
  tituloFinal: 'Feliz cumpleaños, Corazón',
  mensajeFinal: 'Que se cumpla todo lo que pediste. Te amo.',
  cancion: 'musica/cancion.mp3',
  volumen: 0.6,
  segundosPorPalabra: 0.16,
  animacionesSiempre: true
};

const POSICION_VELAS = [[37.05, 14.56], [43.42, 13.14], [50, 15.35], [56.58, 13.14], [62.95, 14.56]];
const PETALOS = ['img/petalo-1.webp', 'img/petalo-2.webp', 'img/petalo-3.webp'];
const sinMovimiento = !CONTENIDO.animacionesSiempre && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const porId = (id) => document.getElementById(id);
const aleatorio = (minimo, maximo) => minimo + Math.random() * (maximo - minimo);
const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];

function crearElemento(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function cargarImagen(ruta) {
  const imagen = new Image();
  imagen.src = ruta;
  return imagen;
}

function colocarTextos() {
  const textos = {
    apodo: CONTENIDO.apodo,
    saludo: CONTENIDO.carta.saludo,
    tituloFinal: CONTENIDO.tituloFinal,
    mensajeFinal: CONTENIDO.mensajeFinal
  };
  document.querySelectorAll('[data-texto]').forEach((elemento) => {
    elemento.textContent = textos[elemento.dataset.texto];
  });
}

const jardin = (() => {
  const contenedor = porId('jardin');
  const niveles = { sobre: 44, carta: 30, recuerdos: 18, pastel: 26, final: 0 };

  function crearFlor(indice, cantidad, fondo) {
    const flor = crearElemento('img', fondo ? 'flor flor--fondo' : 'flor');
    const posicion = ((indice + (fondo ? 0 : 0.5)) / cantidad) * 100;
    flor.src = `img/tulipan-${((indice * 2 + (fondo ? 1 : 0)) % 5) + 1}.webp`;
    flor.alt = '';
    flor.style.setProperty('--x', `${(posicion + aleatorio(-2, 2)).toFixed(1)}%`);
    flor.style.setProperty('--alto', aleatorio(fondo ? 0.86 : 0.66, fondo ? 1 : 0.9).toFixed(2));
    gsap.set(flor, { rotation: aleatorio(-6, 6), scaleX: Math.random() > 0.5 ? 1 : -1, yPercent: 100 });
    if (!sinMovimiento) {
      gsap.to(flor, {
        rotation: `+=${aleatorio(2.5, 5)}`,
        duration: aleatorio(2.6, 4.4),
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: aleatorio(-4, 0)
      });
    }
    return flor;
  }

  function crecer(etapa) {
    gsap.to(contenedor.children, {
      yPercent: () => niveles[etapa] + aleatorio(-5, 5),
      duration: 2,
      ease: 'back.out(1.3)',
      stagger: { amount: 0.9, from: 'random' },
      overwrite: false
    });
  }

  function plantar() {
    const cantidad = Math.min(20, Math.max(7, Math.round(window.innerWidth / 62)));
    gsap.killTweensOf(contenedor.children);
    contenedor.replaceChildren(
      ...Array.from({ length: cantidad + 1 }, (_, indice) => crearFlor(indice, cantidad, true)),
      ...Array.from({ length: cantidad }, (_, indice) => crearFlor(indice, cantidad, false))
    );
    crecer(document.body.dataset.etapa);
  }

  return { plantar, crecer };
})();

function prepararLienzo(id) {
  const lienzo = porId(id);
  const pincel = lienzo.getContext('2d');
  const medidas = { ancho: 0, alto: 0 };
  const ajustar = () => {
    const densidad = Math.min(window.devicePixelRatio || 1, 2);
    medidas.ancho = window.innerWidth;
    medidas.alto = window.innerHeight;
    lienzo.width = medidas.ancho * densidad;
    lienzo.height = medidas.alto * densidad;
    pincel.setTransform(densidad, 0, 0, densidad, 0, 0);
  };
  ajustar();
  return { pincel, medidas, ajustar };
}

function dibujarGirado(pincel, pieza, pintar) {
  pincel.save();
  pincel.translate(pieza.x, pieza.y);
  pincel.rotate(pieza.giro);
  pincel.scale(Math.cos(pieza.volteo), 1);
  pintar();
  pincel.restore();
}

const ambiente = (() => {
  const { pincel, medidas, ajustar } = prepararLienzo('luces');
  const sprites = PETALOS.map(cargarImagen);
  const tonos = ['255,244,236', '255,214,196', '255,188,208'];
  let luces = [];
  let petalos = [];

  function crearLuz() {
    return {
      x: Math.random(),
      y: aleatorio(0.02, 0.85),
      radio: aleatorio(10, 52),
      tono: elegir(tonos),
      fase: aleatorio(0, 6),
      ritmo: aleatorio(0.2, 0.6)
    };
  }

  function crearPetalo(y) {
    const cercania = aleatorio(0.4, 1.15);
    return {
      x: aleatorio(-40, medidas.ancho),
      y,
      tamano: 50 * cercania,
      vx: aleatorio(4, 22) * cercania,
      vy: aleatorio(26, 46) * cercania,
      giro: aleatorio(0, 6),
      velocidadGiro: aleatorio(-0.7, 0.7),
      volteo: aleatorio(0, 6),
      velocidadVolteo: aleatorio(0.5, 1.5),
      sprite: elegir(sprites)
    };
  }

  function pintarLuz(luz, tiempo) {
    const x = luz.x * medidas.ancho + Math.sin(tiempo * luz.ritmo * 0.5 + luz.fase) * 24;
    const y = luz.y * medidas.alto + Math.cos(tiempo * luz.ritmo * 0.4 + luz.fase) * 18;
    const fuerza = 0.2 + 0.16 * Math.sin(tiempo * luz.ritmo + luz.fase);
    const degradado = pincel.createRadialGradient(x, y, 0, x, y, luz.radio);
    degradado.addColorStop(0, `rgba(${luz.tono},${fuerza * 0.75})`);
    degradado.addColorStop(0.82, `rgba(${luz.tono},${fuerza})`);
    degradado.addColorStop(1, `rgba(${luz.tono},0)`);
    pincel.fillStyle = degradado;
    pincel.beginPath();
    pincel.arc(x, y, luz.radio, 0, Math.PI * 2);
    pincel.fill();
  }

  function pintarPetalo(petalo) {
    if (!petalo.sprite.complete || !petalo.sprite.naturalWidth) return;
    dibujarGirado(pincel, petalo, () => {
      pincel.drawImage(petalo.sprite, -petalo.tamano / 2, -petalo.tamano / 2, petalo.tamano, petalo.tamano);
    });
  }

  function animar(tiempo, intervalo) {
    const segundos = Math.min(intervalo / 1000, 0.05);
    pincel.clearRect(0, 0, medidas.ancho, medidas.alto);
    luces.forEach((luz) => pintarLuz(luz, tiempo));
    petalos = petalos.map((petalo) => {
      petalo.x += (petalo.vx + Math.sin(petalo.volteo) * 14) * segundos;
      petalo.y += petalo.vy * segundos;
      petalo.giro += petalo.velocidadGiro * segundos;
      petalo.volteo += petalo.velocidadVolteo * segundos;
      pintarPetalo(petalo);
      return petalo.y > medidas.alto + 50 ? crearPetalo(-50) : petalo;
    });
  }

  function iniciar() {
    luces = Array.from({ length: 22 }, crearLuz);
    petalos = sinMovimiento ? [] : Array.from({ length: 13 }, () => crearPetalo(aleatorio(-medidas.alto, medidas.alto)));
    if (sinMovimiento) luces.forEach((luz) => pintarLuz(luz, 0));
    else gsap.ticker.add(animar);
  }

  return { iniciar, ajustar };
})();

const celebracion = (() => {
  const { pincel, medidas, ajustar } = prepararLienzo('celebracion');
  const sprites = PETALOS.map(cargarImagen);
  const laminas = [['#FFE3B8', '#C98A4B'], ['#FFD0DC', '#E6306B'], ['#FFF8F2', '#EBC4C9']];
  let piezas = [];

  function crearPieza(origenX, origenY, direccion) {
    const angulo = direccion + aleatorio(-0.55, 0.55);
    const fuerza = aleatorio(420, 1250);
    const esPetalo = Math.random() < 0.38;
    return {
      x: origenX,
      y: origenY,
      vx: Math.cos(angulo) * fuerza,
      vy: Math.sin(angulo) * fuerza,
      giro: aleatorio(0, 6),
      velocidadGiro: aleatorio(-4, 4),
      volteo: aleatorio(0, 6),
      velocidadVolteo: aleatorio(3, 10),
      tamano: esPetalo ? aleatorio(26, 46) : aleatorio(6, 12),
      sprite: esPetalo ? elegir(sprites) : null,
      lamina: elegir(laminas)
    };
  }

  function pintar(pieza) {
    const { tamano, sprite, lamina } = pieza;
    dibujarGirado(pincel, pieza, () => {
      if (sprite) {
        if (sprite.naturalWidth) pincel.drawImage(sprite, -tamano / 2, -tamano / 2, tamano, tamano);
        return;
      }
      pincel.fillStyle = Math.cos(pieza.volteo) > 0 ? lamina[0] : lamina[1];
      pincel.fillRect(-tamano / 2, -tamano * 0.8, tamano, tamano * 1.6);
    });
  }

  function animar(tiempo, intervalo) {
    const segundos = Math.min(intervalo / 1000, 0.05);
    pincel.clearRect(0, 0, medidas.ancho, medidas.alto);
    piezas.forEach((pieza) => {
      pieza.vx *= 1 - 1.7 * segundos;
      pieza.vy = pieza.vy * (1 - 1.9 * segundos) + 320 * segundos;
      pieza.x += (pieza.vx + Math.sin(pieza.volteo * 0.6) * 26) * segundos;
      pieza.y += pieza.vy * segundos;
      pieza.giro += pieza.velocidadGiro * segundos;
      pieza.volteo += pieza.velocidadVolteo * segundos;
      pintar(pieza);
    });
    piezas = piezas.filter((pieza) => pieza.y < medidas.alto + 60);
    if (!piezas.length) gsap.ticker.remove(animar);
  }

  function lanzar(cantidad = 90) {
    if (sinMovimiento) return;
    const { ancho, alto } = medidas;
    piezas.push(
      ...Array.from({ length: cantidad }, () => crearPieza(-10, alto * 0.72, -Math.PI * 0.32)),
      ...Array.from({ length: cantidad }, () => crearPieza(ancho + 10, alto * 0.72, -Math.PI * 0.68))
    );
    gsap.ticker.remove(animar);
    gsap.ticker.add(animar);
  }

  return { lanzar, ajustar };
})();

const cajaMusical = (() => {
  const PULSO = 0.58;
  const DURACION_VUELTA = 27;
  const FRECUENCIAS = {
    F3: 174.61, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63,
    G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
  };
  const MELODIA = [
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 1],
    ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2]
  ];
  const COMPASES = [
    [1, ['C4', 'E4', 'G4']], [4, ['G3', 'B3', 'D4']], [7, ['G3', 'B3', 'D4']], [10, ['C4', 'E4', 'G4']],
    [13, ['C4', 'E4', 'G4']], [16, ['F3', 'A3', 'C4']], [19, ['C4', 'E4', 'G3']], [22, ['C4', 'E4', 'G4']]
  ];
  const partitura = construirPartitura();
  let contexto = null;
  let salida = null;
  let reloj = null;
  let inicioVuelta = 0;
  let siguiente = 0;

  function construirPartitura() {
    let pulso = 0;
    const voz = MELODIA.map(([nota, duracion]) => {
      const evento = { pulso, nota, fuerza: 0.3 };
      pulso += duracion;
      return evento;
    });
    const acompanamiento = COMPASES.flatMap(([inicio, notas]) =>
      notas.map((nota, indice) => ({ pulso: inicio + indice, nota, fuerza: 0.1 }))
    );
    return [...voz, ...acompanamiento].sort((a, b) => a.pulso - b.pulso);
  }

  function preparar() {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto || contexto) return;
    contexto = new Contexto();
    salida = contexto.createGain();
    salida.gain.value = CONTENIDO.volumen;
    salida.connect(contexto.destination);
    contexto.resume();
  }

  function tocarNota({ nota, fuerza }, momento) {
    [[1, 1], [2, 0.35], [4, 0.12]].forEach(([multiplo, proporcion]) => {
      const oscilador = contexto.createOscillator();
      const envolvente = contexto.createGain();
      oscilador.frequency.value = FRECUENCIAS[nota] * multiplo;
      envolvente.gain.setValueAtTime(0.0001, momento);
      envolvente.gain.exponentialRampToValueAtTime(fuerza * proporcion, momento + 0.012);
      envolvente.gain.exponentialRampToValueAtTime(0.0001, momento + 1.6 / Math.sqrt(multiplo));
      oscilador.connect(envolvente).connect(salida);
      oscilador.start(momento);
      oscilador.stop(momento + 1.7);
    });
  }

  function programar() {
    const limite = contexto.currentTime + 1.5;
    while (inicioVuelta + partitura[siguiente].pulso * PULSO < limite) {
      const evento = partitura[siguiente];
      tocarNota(evento, Math.max(inicioVuelta + evento.pulso * PULSO, contexto.currentTime));
      siguiente += 1;
      if (siguiente === partitura.length) {
        siguiente = 0;
        inicioVuelta += DURACION_VUELTA * PULSO;
      }
    }
  }

  function reproducir() {
    if (!contexto) return;
    contexto.resume();
    if (reloj) return;
    if (!inicioVuelta) inicioVuelta = contexto.currentTime + 0.15;
    programar();
    reloj = setInterval(programar, 400);
  }

  function pausar() {
    if (!contexto) return;
    clearInterval(reloj);
    reloj = null;
    contexto.suspend();
  }

  return { preparar, reproducir, pausar };
})();

const musica = (() => {
  const boton = porId('boton-musica');
  const cancion = new Audio();
  let usarCaja = false;
  let sonando = false;

  function mostrarEstado() {
    boton.setAttribute('aria-pressed', String(sonando));
    boton.setAttribute('aria-label', sonando ? 'Pausar música' : 'Reproducir música');
  }

  async function reproducir() {
    sonando = true;
    mostrarEstado();
    if (usarCaja) {
      cajaMusical.reproducir();
      return;
    }
    try {
      await cancion.play();
    } catch (error) {
      if (error.name === 'AbortError') return;
      usarCaja = true;
      if (sonando) cajaMusical.reproducir();
    }
  }

  function pausar() {
    sonando = false;
    mostrarEstado();
    cancion.pause();
    cajaMusical.pausar();
  }

  function iniciar() {
    boton.hidden = false;
    cajaMusical.preparar();
    reproducir();
  }

  function atenderVisibilidad() {
    if (!sonando) return;
    if (document.hidden) {
      cancion.pause();
      cajaMusical.pausar();
    } else {
      reproducir();
    }
  }

  cancion.src = CONTENIDO.cancion;
  cancion.loop = true;
  cancion.preload = 'auto';
  cancion.volume = CONTENIDO.volumen;
  boton.addEventListener('click', () => (sonando ? pausar() : reproducir()));
  document.addEventListener('visibilitychange', atenderVisibilidad);

  return { iniciar };
})();

function irAEtapa(nombre) {
  document.querySelectorAll('[data-escena]').forEach((escena) => {
    escena.hidden = escena.dataset.escena !== nombre;
  });
  document.body.dataset.etapa = nombre;
  window.scrollTo(0, 0);
  jardin.crecer(nombre);
  gsap.to('#penumbra', { opacity: nombre === 'pastel' ? 1 : 0, duration: 1.4 });
  const escena = document.querySelector(`[data-escena="${nombre}"]`);
  escena.querySelector('[tabindex="-1"]').focus({ preventScroll: true });
}

const sobre = (() => {
  function presentar() {
    gsap.timeline()
      .from('#titulo-sobre', { opacity: 0, y: 24, filter: 'blur(8px)', duration: 1.3, ease: 'power3.out' }, 0.3)
      .from('#sobre', { opacity: 0, y: 90, rotationX: 38, scale: 0.82, duration: 1.6, ease: 'power3.out' }, 0.5)
      .from('#sello', { scale: 2.1, opacity: 0, duration: 0.55, ease: 'power4.in' }, 1.7)
      .fromTo('#sobre', { scale: 1 }, { scale: 0.975, duration: 0.09, repeat: 1, yoyo: true }, 2.22)
      .from('#indicacion-sobre', { opacity: 0, y: 12, duration: 0.8 }, 2.4);
    if (sinMovimiento) return;
    gsap.to('#sobre', { y: -9, duration: 2.8, delay: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.sello__brillo', { backgroundPositionX: '-60%', duration: 1.3, delay: 3, repeat: -1, repeatDelay: 2.2, ease: 'power2.inOut' });
  }

  function inclinar({ clientX, clientY }) {
    if (document.body.dataset.etapa !== 'sobre' || porId('sello').disabled || sinMovimiento) return;
    gsap.to('#sobre', {
      rotationY: (clientX / window.innerWidth - 0.5) * 16,
      rotationX: (0.5 - clientY / window.innerHeight) * 12,
      duration: 0.9,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }

  function abrir() {
    porId('sello').disabled = true;
    musica.iniciar();
    gsap.killTweensOf(['#sobre', '.sello__brillo']);
    gsap.timeline({ onComplete: carta.presentar })
      .to(['#titulo-sobre', '#indicacion-sobre'], { opacity: 0, y: -14, duration: 0.4 })
      .to('#sobre', { rotationX: 0, rotationY: 0, scale: 1, y: 0, duration: 0.4 }, 0)
      .to('.sello__brillo', { opacity: 0, duration: 0.1 }, 0)
      .to('#sello', { scale: 0.92, duration: 0.14, yoyo: true, repeat: 1 }, 0.1)
      .to('.sello__mitad--izquierda', { x: -70, y: 190, rotation: -75, duration: 0.95, ease: 'power2.in' }, 0.4)
      .to('.sello__mitad--derecha', { x: 76, y: 210, rotation: 68, duration: 1, ease: 'power2.in' }, 0.4)
      .to('.sello__mitad', { opacity: 0, duration: 0.3 }, 1.1)
      .to('#solapa', { rotationX: 180, duration: 1.15, ease: 'power2.inOut' }, 0.75)
      .set('#solapa', { zIndex: 0 }, 1.5)
      .to('#sobre', { y: '13vh', duration: 1.2, ease: 'power2.inOut' }, 1.5)
      .to('#sobre-hoja', { yPercent: -82, duration: 1.25, ease: 'power3.inOut' }, 1.75)
      .to('#sobre', { scale: 1.5, opacity: 0, y: '34vh', filter: 'blur(5px)', duration: 0.85, ease: 'power2.in' }, 2.85);
  }

  return { presentar, inclinar, abrir };
})();

const carta = (() => {
  const cuerpo = porId('carta-cuerpo');
  let lineaDeTiempo = null;
  let seguirTexto = true;
  let leida = false;

  function crearParrafo(texto, clase) {
    const parrafo = crearElemento('p', clase);
    texto.split(' ').forEach((palabra, indice) => {
      if (indice) parrafo.append(' ');
      parrafo.append(crearElemento('span', '', palabra));
    });
    return parrafo;
  }

  function preparar() {
    const { parrafos, despedida, firma } = CONTENIDO.carta;
    cuerpo.replaceChildren(
      ...parrafos.map((texto) => crearParrafo(texto)),
      crearParrafo(despedida, 'papel__despedida'),
      crearParrafo(firma, 'papel__firma')
    );
  }

  function acompanarLectura(palabra) {
    if (!seguirTexto) return;
    const exceso = palabra.getBoundingClientRect().bottom - window.innerHeight * 0.74;
    if (exceso > 0) window.scrollBy({ top: exceso + 50, behavior: 'smooth' });
  }

  function escribir() {
    const ritmo = CONTENIDO.segundosPorPalabra;
    const escritura = gsap.timeline();
    cuerpo.querySelectorAll('p').forEach((parrafo) => {
      parrafo.querySelectorAll('span').forEach((palabra) => {
        const pausa = /[.!?…:]$/.test(palabra.textContent) ? ritmo * 2.4 : 0;
        escritura
          .fromTo(palabra,
            { opacity: 0, filter: 'blur(5px)', y: 7 },
            { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.75, ease: 'power2.out', clearProps: 'filter,transform' },
            escritura.labels.siguiente || 0)
          .call(acompanarLectura, [palabra], escritura.labels.siguiente || 0)
          .addLabel('siguiente', (escritura.labels.siguiente || 0) + ritmo + pausa);
      });
      escritura.addLabel('siguiente', escritura.labels.siguiente + ritmo * 2);
    });
    return escritura;
  }

  function presentar() {
    irAEtapa('carta');
    seguirTexto = true;
    lineaDeTiempo = gsap.timeline({ onComplete: () => { leida = true; } })
      .from('#papel', { opacity: 0, y: 150, rotationX: -28, scale: 0.86, duration: 1.2, ease: 'power3.out', clearProps: 'transform' })
      .from('.papel__flor', { opacity: 0, x: 130, y: 70, rotation: '+=34', duration: 1.1, stagger: 0.16, ease: 'power3.out' }, 0.7)
      .from('#carta-saludo', { opacity: 0, filter: 'blur(8px)', duration: 0.9 }, 1.1)
      .add(escribir(), 1.8)
      .from('#ir-recuerdos', { autoAlpha: 0, y: 24, duration: 0.8, ease: 'back.out(1.6)' });
    if (sinMovimiento) lineaDeTiempo.progress(1);
  }

  function completar() {
    if (!leida) return;
    seguirTexto = false;
    if (lineaDeTiempo) lineaDeTiempo.timeScale(40);
  }

  function escucharDesplazamiento() {
    ['wheel', 'touchmove'].forEach((evento) => {
      window.addEventListener(evento, () => { seguirTexto = false; }, { passive: true });
    });
  }

  return { preparar, presentar, completar, escucharDesplazamiento };
})();

const recuerdos = (() => {
  const mazo = porId('mazo');
  const total = CONTENIDO.recuerdos.length;
  let fotos = [];
  let actual = 0;
  let arrastre = null;
  let ocupado = false;

  function crearFoto({ foto, frase }) {
    const tarjeta = crearElemento('figure', 'foto');
    const marco = crearElemento('div', 'foto__marco');
    const imagen = crearElemento('img');
    imagen.alt = frase;
    imagen.addEventListener('error', () => {
      imagen.className = 'foto__respaldo';
      imagen.src = 'img/ramo.webp';
    }, { once: true });
    imagen.src = foto;
    marco.append(imagen);
    tarjeta.append(marco, crearElemento('figcaption', 'foto__frase', frase));
    return tarjeta;
  }

  function reposo(profundidad) {
    const giros = [-1.5, 5, -6, 3.5, -3, 7];
    const visible = Math.min(profundidad, 4);
    return {
      x: profundidad ? Math.sin(profundidad * 2.1) * 15 : 0,
      y: visible * 5,
      rotation: giros[profundidad % giros.length],
      scale: 1 - visible * 0.018,
      zIndex: total - profundidad
    };
  }

  function acomodar(duracion = 0.6) {
    fotos.forEach((foto, indice) => {
      const { zIndex, ...destino } = reposo((indice - actual + total) % total);
      gsap.set(foto, { zIndex });
      gsap.to(foto, { ...destino, duration: duracion, ease: 'power3.out' });
      foto.setAttribute('aria-hidden', String(indice !== actual));
    });
    porId('contador').textContent = `${actual + 1} de ${total}`;
    porId('siguiente-foto').textContent = actual === total - 1 ? 'Hay algo más para ti' : 'Siguiente foto';
  }

  function pasar(sentido = 1) {
    if (ocupado) return;
    ocupado = true;
    gsap.to(fotos[actual], {
      x: sentido * window.innerWidth * 0.95,
      y: -50,
      rotation: sentido * 26,
      duration: 0.5,
      ease: 'power2.in',
      onComplete: () => {
        actual = (actual + 1) % total;
        ocupado = false;
        acomodar();
      }
    });
  }

  function avanzar() {
    if (ocupado) return;
    if (actual === total - 1) pastel.presentar();
    else pasar(1);
  }

  function tomar(evento) {
    if (ocupado) return;
    arrastre = { inicio: evento.clientX, distancia: 0 };
    mazo.setPointerCapture(evento.pointerId);
  }

  function arrastrar(evento) {
    if (!arrastre) return;
    arrastre.distancia = evento.clientX - arrastre.inicio;
    gsap.set(fotos[actual], { x: arrastre.distancia, rotation: arrastre.distancia * 0.05 });
  }

  function soltar() {
    if (!arrastre) return;
    const { distancia } = arrastre;
    arrastre = null;
    if (Math.abs(distancia) > 60) pasar(Math.sign(distancia));
    else acomodar(0.4);
  }

  function preparar() {
    fotos = CONTENIDO.recuerdos.map(crearFoto);
    mazo.replaceChildren(...fotos);
    mazo.addEventListener('pointerdown', tomar);
    mazo.addEventListener('pointermove', arrastrar);
    mazo.addEventListener('pointerup', soltar);
    mazo.addEventListener('pointercancel', soltar);
  }

  function presentar() {
    irAEtapa('recuerdos');
    actual = 0;
    ocupado = true;
    acomodar(0);
    gsap.timeline({ onComplete: () => { ocupado = false; } })
      .from('#titulo-recuerdos', { opacity: 0, y: 20, filter: 'blur(8px)', duration: 1 })
      .from([...fotos].reverse(), {
        y: -window.innerHeight,
        x: () => aleatorio(-160, 160),
        rotation: () => aleatorio(-70, 70),
        duration: 0.95,
        stagger: 0.17,
        ease: 'power3.out'
      }, 0.3)
      .from(['#contador', '#siguiente-foto'], { opacity: 0, y: 18, duration: 0.6, stagger: 0.1 }, '-=0.4');
  }

  return { preparar, presentar, avanzar };
})();

const pastel = (() => {
  const indicacion = porId('indicacion-pastel');
  const textoInicial = indicacion.textContent;
  let encendidas = 0;

  function iluminar() {
    const proporcion = encendidas / POSICION_VELAS.length;
    gsap.to('#halo', { opacity: proporcion, duration: 0.6 });
    gsap.to('#pastel-imagen', { filter: `brightness(${0.34 + proporcion * 0.52}) saturate(1.28) sepia(${proporcion * 0.16})`, duration: 0.6 });
  }

  function terminar() {
    indicacion.textContent = 'Deseo pedido';
    gsap.timeline({ onComplete: final.presentar })
      .to('#titulo-pastel', { opacity: 0, duration: 0.5 }, 0.5)
      .to('#penumbra', { opacity: 0, duration: 0.7, ease: 'power2.out' }, 1.2)
      .to('#pastel-imagen', { filter: 'brightness(1.04) saturate(1.05) sepia(0)', duration: 0.6 }, 1.2)
      .to('#pastel', { scale: 1.05, duration: 0.5, ease: 'back.out(2)' }, 1.2)
      .call(() => celebracion.lanzar(80), [], 1.25)
      .to(['#pastel', indicacion], { opacity: 0, y: 60, duration: 0.6, ease: 'power2.in' }, 3);
  }

  function apagar(vela) {
    if (vela.disabled) return;
    vela.disabled = true;
    encendidas -= 1;
    const [resplandor, llama, centro, humo] = vela.children;
    gsap.killTweensOf([llama, resplandor]);
    gsap.timeline()
      .to([llama, centro], { scaleY: 0.2, scaleX: 0.5, skewX: 38, opacity: 0, duration: 0.24, ease: 'power2.in' })
      .to(resplandor, { opacity: 0, scale: 0.4, duration: 0.3 }, 0)
      .fromTo(humo, { opacity: 0.85, y: 0, scale: 0.6 }, { opacity: 0, y: -80, x: aleatorio(-16, 16), scale: 2.6, duration: 1.7, ease: 'power1.out' }, 0.2);
    iluminar();
    if (encendidas === 0) terminar();
    else indicacion.textContent = encendidas === 1 ? 'Solo falta una' : `Faltan ${encendidas}`;
  }

  function crearVela([x, y], indice) {
    const vela = crearElemento('button', 'vela');
    vela.type = 'button';
    vela.setAttribute('aria-label', `Apagar la vela ${indice + 1}`);
    vela.style.setProperty('--x', `${x}%`);
    vela.style.setProperty('--y', `${y}%`);
    vela.append(...['resplandor', 'llama', 'centro', 'humo'].map((parte) => crearElemento('span', `vela__${parte}`)));
    return vela;
  }

  function apagarCercana(evento) {
    const teclado = evento.detail === 0 && evento.target.closest('.vela');
    if (teclado) {
      apagar(teclado);
      return;
    }
    const centro = (vela) => {
      const { left, width } = vela.getBoundingClientRect();
      return Math.abs(left + width / 2 - evento.clientX);
    };
    const [cercana] = [...document.querySelectorAll('.vela:not(:disabled)')].sort((a, b) => centro(a) - centro(b));
    if (cercana) apagar(cercana);
  }

  function encender() {
    const velas = POSICION_VELAS.map(crearVela);
    encendidas = velas.length;
    porId('velas').replaceChildren(...velas);
    if (sinMovimiento) return;
    velas.forEach((vela) => {
      const [resplandor, llama] = vela.children;
      gsap.to(llama, { scaleY: 1.14, scaleX: 0.9, skewX: aleatorio(-7, 7), duration: aleatorio(0.12, 0.2), repeat: -1, yoyo: true, repeatRefresh: true, ease: 'sine.inOut' });
      gsap.to(resplandor, { scale: 1.12, opacity: 0.8, duration: aleatorio(0.3, 0.5), repeat: -1, yoyo: true, ease: 'sine.inOut' });
    });
  }

  function preparar() {
    porId('pastel').addEventListener('click', apagarCercana);
  }

  function presentar() {
    irAEtapa('pastel');
    indicacion.textContent = textoInicial;
    encender();
    gsap.set(['#pastel', '#titulo-pastel', indicacion, '#pastel-imagen', '#halo'], { clearProps: 'all' });
    gsap.timeline()
      .from('#pastel', { opacity: 0, y: 110, scale: 0.88, duration: 1.4, ease: 'power3.out' }, 0.3)
      .from('#titulo-pastel', { opacity: 0, filter: 'blur(10px)', duration: 1.2 }, 0.8)
      .from('.vela', { opacity: 0, duration: 0.35, stagger: 0.2 }, 1.2)
      .from('#halo', { opacity: 0, duration: 1.2 }, 1.2)
      .from(indicacion, { opacity: 0, y: 14, duration: 0.7 }, 2);
  }

  return { preparar, presentar };
})();

const final = (() => {
  function presentar() {
    irAEtapa('final');
    gsap.timeline()
      .from('#ramo', { opacity: 0, y: 260, rotation: -9, scale: 0.7, duration: 1.6, ease: 'back.out(1.25)' }, 0.1)
      .from('#titulo-final', { opacity: 0, scale: 0.8, filter: 'blur(12px)', duration: 1.3, ease: 'power3.out' }, 0.7)
      .call(() => celebracion.lanzar(100), [], 0.9)
      .from('#dedicatoria', { opacity: 0, y: 34, rotation: 3, duration: 0.9, ease: 'power3.out' }, 1.7)
      .from('#releer', { opacity: 0, y: 18, duration: 0.7 }, 2.3)
      .call(() => celebracion.lanzar(50), [], 3.2);
  }

  return { presentar };
})();

function conectar() {
  let anchoAnterior = window.innerWidth;
  porId('sello').addEventListener('click', sobre.abrir, { once: true });
  porId('papel').addEventListener('click', carta.completar);
  porId('ir-recuerdos').addEventListener('click', recuerdos.presentar);
  porId('siguiente-foto').addEventListener('click', recuerdos.avanzar);
  porId('releer').addEventListener('click', carta.presentar);
  window.addEventListener('pointermove', sobre.inclinar, { passive: true });
  window.addEventListener('resize', () => {
    ambiente.ajustar();
    celebracion.ajustar();
    if (window.innerWidth === anchoAnterior) return;
    anchoAnterior = window.innerWidth;
    jardin.plantar();
  });
  carta.escucharDesplazamiento();
}

colocarTextos();
ambiente.iniciar();
jardin.plantar();
carta.preparar();
recuerdos.preparar();
pastel.preparar();
conectar();
sobre.presentar();
