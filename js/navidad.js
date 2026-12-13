(() => {
  /* ============ ✏️ PERSONALIZA AQUÍ ============ */
  // Esferas del árbol: x, y = posición sobre el dibujo (300 x 370) · c = color
  const esferas = [
    {x:150, y:92,  c:'#ff4d5e', n:'Tu sonrisa',  f:'Tu sonrisa ilumina más que todas las luces de Navidad 💖'},
    {x:125, y:142, c:'#ffc93c', n:'Tu fuerza',   f:'Eres más fuerte de lo que crees y más capaz de lo que imaginas 💫'},
    {x:181, y:204, c:'#4db8ff', n:'Tu camino',   f:'Pequeños pasos también te llevan muy lejos ✨'},
    {x:108, y:222, c:'#c77dff', n:'Tu corazón',  f:'Tu corazón es enorme: no dejes que nadie lo haga pequeño ❤️'},
    {x:92,  y:292, c:'#ff8a3d', n:'Tu momento',  f:'Cada estrella brilla a su tiempo, y tu momento está llegando 🌟'},
    {x:205, y:288, c:'#ff5fa8', n:'Tu fe',       f:'Cree en ti, como yo creo en ti 🌙'}
  ];
  // Regalos bajo el árbol: c = caja · l = lazo
  const regalos = [
    {c:'#d7263d', l:'#ffe08a', n:'Valentía',  f:'Lo que hoy te da miedo, mañana será la historia de lo valiente que fuiste 🔥'},
    {c:'#1f9d63', l:'#ffffff', n:'Paciencia', f:'Está bien ir despacio. Lo más bonito toma su tiempo 🕯️'},
    {c:'#2f6fe0', l:'#ffd1ec', n:'Sueños',    f:'Nunca dejes de soñar en grande: lo que viene puede sorprenderte 🎇'},
    {c:'#8e44c9', l:'#7fe7ff', n:'Esperanza', f:'No te rindas: lo difícil de hoy será tu orgullo mañana 🎄'}
  ];
  const mensajeFinal = {
    titulo:'Mi deseo de Navidad',
    frase:'Andrea, si pudiera pedir un deseo esta Navidad, sería verte feliz. No me olvido de ti, y siempre vas a tener un lugar en mi corazón 💜'
  };
  /* ============================================= */

  const $ = id => document.getElementById(id);
  const total = esferas.length + regalos.length;
  $('total').textContent = total;
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let vistos = new Set();
  try { vistos = new Set(JSON.parse(localStorage.getItem('andrea_navidad') || '[]')); } catch(e){}
  const guardar = () => { try { localStorage.setItem('andrea_navidad', JSON.stringify([...vistos])); } catch(e){} };
  function actualizarCuenta(){
    $('cuenta').textContent = vistos.size;
    const completo = vistos.size >= total;
    $('btnSecreto').style.display = completo ? 'block' : 'none';
    $('estrella').classList.toggle('lista', completo);
  }

  /* ---- Luces del árbol y del techo ---- */
  const colores = ['#ff4d5e','#ffd84d','#4db8ff','#5dff9b','#ff7ac6'];
  const hilos = [ // curvas de las guirnaldas: inicio, control, fin
    [108,118, 150,148, 193,114], [84,190, 150,232, 218,186], [58,272, 150,326, 244,268]
  ];
  let n = 0;
  hilos.forEach(([x0,y0,x1,y1,x2,y2]) => {
    for (let k = 0; k <= 7; k++, n++){
      const t = k / 7, u = 1 - t;
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      l.setAttribute('cx', u*u*x0 + 2*u*t*x1 + t*t*x2);
      l.setAttribute('cy', u*u*y0 + 2*u*t*y1 + t*t*y2);
      l.setAttribute('r', 4);
      l.setAttribute('fill', colores[n % colores.length]);
      l.style.animationDelay = (n % 5) * -.32 + 's';
      $('lucesArbol').appendChild(l);
    }
  });
  for (let k = 0; k < 14; k++){
    const i = document.createElement('i');
    i.style.cssText = `--c:${colores[k % colores.length]};animation-delay:${(k % 4) * -.4}s;margin-top:${k % 2 ? 7 : 0}px`;
    $('lucesTecho').appendChild(i);
  }

  /* ---- Esferas y regalos ---- */
  const objs = [];
  function crear(tipo, d, k, padre){
    const b = document.createElement('button');
    const o = {el:b, tipo, d, id:tipo + k};
    b.setAttribute('aria-label', (tipo === 'e' ? 'Esfera: ' : 'Regalo: ') + d.n);
    if (tipo === 'e'){
      b.className = 'esfera';
      b.style.cssText = `left:${d.x / 3}%;top:${d.y / 3.7}%;--c:${d.c};animation-delay:${k * -.45}s`;
    } else {
      b.className = 'regalo';
      b.style.cssText = `--c:${d.c};--l:${d.l};animation-delay:${k * -.7}s`;
      b.innerHTML = '<span class="tapa"></span><span class="caja"></span>';
    }
    if (vistos.has(o.id)) b.classList.add('visto');
    b.addEventListener('click', () => tocar(o));
    padre.appendChild(b);
    objs.push(o);
  }
  esferas.forEach((d, k) => crear('e', d, k, $('arbol')));
  regalos.forEach((d, k) => crear('r', d, k, $('regalos')));
  actualizarCuenta();

  /* ---- Nieve y confeti (un solo lienzo y un solo ciclo) ---- */
  const lienzo = $('nieve'), ctx = lienzo.getContext('2d');
  let W = 0, H = 0, copos = [], confeti = [], viento = 0, vientoObj = 0, cuadroId = 0, antes = 0;

  const copo = document.createElement('canvas'); // se dibuja una vez y se reutiliza
  copo.width = copo.height = 24;
  const g = copo.getContext('2d'), deg = g.createRadialGradient(12,12,0, 12,12,12);
  deg.addColorStop(0, '#fff'); deg.addColorStop(.45, 'rgba(255,255,255,.85)'); deg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = deg; g.fillRect(0,0,24,24);

  function medir(){
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const ancho = innerWidth, alto = innerHeight;
    lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if (ancho !== W){ // la barra del navegador cambia el alto: no reiniciar la nieve
      const cant = calma ? 30 : Math.min(150, Math.round(ancho * alto / 3400));
      copos = Array.from({length:cant}, () => {
        const z = Math.random();
        return {x:Math.random() * ancho, y:Math.random() * alto, s:2 + z * z * 9,
                v:.35 + z * 1.2, f:Math.random() * 6.28, a:.35 + z * .55};
      });
    }
    W = ancho; H = alto;
  }

  function cuadro(ahora){
    const paso = Math.min(3, (ahora - antes) / 16.7 || 1); antes = ahora; // misma velocidad en 60 o 120 Hz
    viento += (vientoObj - viento) * .03 * paso;
    ctx.clearRect(0,0,W,H);
    for (const p of copos){
      p.f += .018 * paso;
      p.y += p.v * paso;
      p.x += (Math.sin(p.f) * .45 + viento * p.v) * paso;
      if (p.y > H + 10){ p.y = -10; p.x = Math.random() * W; }
      if (p.x > W + 10) p.x = -10; else if (p.x < -10) p.x = W + 10;
      ctx.globalAlpha = p.a;
      ctx.drawImage(copo, p.x, p.y, p.s, p.s);
    }
    for (let k = confeti.length - 1; k >= 0; k--){
      const c = confeti[k];
      c.vy += .16 * paso; c.vx *= .985;
      c.x += c.vx * paso; c.y += c.vy * paso; c.giro += c.vg * paso; c.vida -= .012 * paso;
      if (c.vida <= 0){ confeti.splice(k, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, c.vida * 1.6);
      ctx.translate(c.x, c.y); ctx.rotate(c.giro); ctx.fillStyle = c.col;
      if (c.estrella){ ctx.font = '16px serif'; ctx.fillText('★', -8, 6); }
      else ctx.fillRect(-4, -2.5, 8, 5 * Math.abs(Math.sin(c.giro * 2)) + 1);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    cuadroId = requestAnimationFrame(cuadro);
  }

  function explotar(x, y, cant = 60){
    if (calma) return;
    for (let k = 0; k < cant; k++){
      const a = Math.random() * 6.28, v = Math.random() * 6 + 2;
      confeti.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 3, giro:a, vg:(Math.random() - .5) * .3,
        vida:1, col:colores[k % colores.length], estrella:k % 7 === 0});
    }
  }

  function arrancar(){ cancelAnimationFrame(cuadroId); antes = 0; if (!document.hidden) cuadroId = requestAnimationFrame(cuadro); }
  document.addEventListener('visibilitychange', arrancar);
  addEventListener('resize', medir);
  // deslizar el dedo crea viento
  let x0 = null;
  addEventListener('pointerdown', e => x0 = e.clientX);
  addEventListener('pointermove', e => { if (x0 !== null) vientoObj = Math.max(-3, Math.min(3, (e.clientX - x0) / 40)); });
  const soltar = () => { x0 = null; vientoObj = 0; };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  medir(); arrancar();

  /* ---- Tarjeta ---- */
  const tarjeta = $('tarjeta'), velo = $('velo');
  let ocupado = false, pendienteSecreto = false;

  function tocar(o){
    if (ocupado) return;
    ocupado = true;
    o.el.classList.add('abriendo');
    const r = o.el.getBoundingClientRect();
    setTimeout(() => {
      explotar(r.left + r.width / 2, r.top + r.height / 2);
      if (navigator.vibrate) navigator.vibrate([15, 30, 25]);
    }, 300);
    setTimeout(() => { o.el.classList.remove('abriendo'); abrir(o); }, 650);
  }

  function abrir(o){
    const ic = $('tIcono');
    const secreto = o === 'secreto';
    if (secreto){
      ic.textContent = '🌟';
      $('tTipo').textContent = 'para ti';
      $('tTitulo').textContent = mensajeFinal.titulo;
      $('tFrase').textContent = mensajeFinal.frase;
      explotar(innerWidth / 2, innerHeight / 2, 120);
    } else {
      ic.textContent = o.tipo === 'e' ? '🎄' : '🎁';
      $('tTipo').textContent = o.tipo === 'e' ? 'esfera' : 'regalo';
      $('tTitulo').textContent = o.d.n;
      $('tFrase').textContent = o.d.f;
      const nuevo = !vistos.has(o.id);
      vistos.add(o.id); o.el.classList.add('visto'); guardar(); actualizarCuenta();
      if (nuevo && vistos.size === total){
        pendienteSecreto = true;
        $('tCerrar').textContent = '¡Encendiste la estrella! 🌟';
      }
    }
    ocupado = true;
    tarjeta.classList.add('on'); velo.classList.add('on');
    $('pista').style.opacity = 0;
  }
  function cerrar(){
    if (!tarjeta.classList.contains('on')) return;
    tarjeta.classList.remove('on'); velo.classList.remove('on');
    if (pendienteSecreto){
      pendienteSecreto = false;
      $('tCerrar').textContent = 'Seguir abriendo ✨';
      setTimeout(() => abrir('secreto'), 500);
    } else setTimeout(() => ocupado = false, 250);
  }
  $('tCerrar').addEventListener('click', cerrar);
  velo.addEventListener('click', cerrar);
  addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  $('btnSecreto').addEventListener('click', () => { if (!ocupado) abrir('secreto'); });
  $('estrella').addEventListener('click', () => {
    if (ocupado) return;
    if (vistos.size >= total) return abrir('secreto');
    const r = $('estrella').getBoundingClientRect();
    explotar(r.left + r.width / 2, r.top + r.height / 2, 30);
    $('pista').textContent = `la estrella se enciende al abrir todo: faltan ${total - vistos.size} ⭐`;
    $('pista').style.opacity = 1;
  });

  /* ---- Cuenta regresiva ---- */
  const hoy = new Date(), dia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const d = Math.round((new Date(hoy.getFullYear(), 11, 25) - dia) / 864e5);
  $('faltan').textContent =
    d === 0 ? '🎄 ¡Hoy es Navidad! 🎄' :
    d === 1 ? '¡Mañana es Navidad!' :
    d > 1 && d < 60 ? `faltan ${d} días para Navidad` : 'con todo mi cariño';
})();
