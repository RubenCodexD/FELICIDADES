(() => {
  /* ============ ✏️ CANCIONES (suenan en este orden) ============ */
  // Cambia cada frase para que hable de la letra de su canción.
  const canciones = [
    {src:'musica/1.mp3', frase:'Hay canciones que me devuelven a ti: no te he sacado de mi mente.'},
    {src:'musica/2.mp3', frase:'Aunque pasen los días, sigues presente en cada cosa que recuerdo.'},
    {src:'musica/3.mp3', frase:'Te caíste, te levantaste y seguiste, incluso cuando nadie te sostenía.'},
    {src:'musica/4.mp3', frase:'Llega la Navidad y lo bueno viene en camino. Estoy orgulloso de ti.'}
  ];
  /* ============================================================ */

  const $ = id => document.getElementById(id);
  const audio = $('audio'), play = $('btnPlay');
  let actual = 0;

  function cargar(i){
    actual = (i + canciones.length) % canciones.length;
    audio.src = canciones[actual].src;
    $('cancionNum').textContent = `Canción ${actual + 1} de ${canciones.length}`;
    $('cancionFrase').textContent = canciones[actual].frase;
    $('avance').style.width = 0;
  }
  function sonar(){ audio.play().catch(() => {}); }
  function ir(i){ cargar(i); sonar(); }

  function pintarBoton(){
    play.textContent = audio.paused ? '▶' : '⏸';
    play.setAttribute('aria-label', audio.paused ? 'Reproducir' : 'Pausar');
  }
  audio.addEventListener('play', pintarBoton);
  audio.addEventListener('pause', pintarBoton);
  audio.addEventListener('ended', () => ir(actual + 1)); // después de la 4 vuelve a la 1
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) $('avance').style.width = audio.currentTime / audio.duration * 100 + '%';
  });
  play.addEventListener('click', () => audio.paused ? sonar() : audio.pause());
  $('btnSiguiente').addEventListener('click', () => ir(actual + 1));
  $('btnAtras').addEventListener('click', () => ir(actual - 1));

  /* ---- Carta ---- */
  const carta = $('carta');
  function mostrarCarta(ver){
    carta.hidden = !ver;
    document.body.classList.toggle('leyendo', ver);
    if (ver) carta.scrollTop = 0;
  }
  $('btnCarta').addEventListener('click', () => mostrarCarta(true));
  $('btnCerrarCarta').addEventListener('click', () => mostrarCarta(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') mostrarCarta(false); });
  $('btnEmpezar').addEventListener('click', () => {
    $('inicio').hidden = true;
    mostrarCarta(true);
    sonar();
  });

  // Días que faltan para el 31 de diciembre
  const hoy = new Date();
  const dias = Math.round((new Date(hoy.getFullYear(), 11, 31) - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 864e5);
  if (hoy.getMonth() === 11 && dias > 0)
    $('dias').textContent = dias === 1 ? 'y falta solo un día' : `y faltan solo ${dias} días`;

  cargar(0);
})();
