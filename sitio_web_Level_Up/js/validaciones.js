
// === Datos en memoria (admin) ===
let ADMIN_PRODUCTOS = [];
let ADMIN_USUARIOS = [];
function adminGetProductos(){ return ADMIN_PRODUCTOS; }
function adminSetProductos(arr){ ADMIN_PRODUCTOS = arr; renderTablaProductos(); }
function adminGetUsuarios(){ return ADMIN_USUARIOS; }
function adminSetUsuarios(arr){ ADMIN_USUARIOS = arr; renderTablaUsuarios(); }



const CATEGORIAS = [
  "Juegos de Mesa","Accesorios","Consolas","Computadores Gamers",
  "Sillas Gamers","Mouse","Mousepad","Poleras Personalizadas","Polerones Gamers Personalizados"
];

const PRODUCTOS = [
  {codigo:"JM001", categoria:"Juegos de Mesa", nombre:"Catan", precio:29990, img:"img/catan.jpg"},
  {codigo:"JM002", categoria:"Juegos de Mesa", nombre:"Carcassonne", precio:24990, img:"img/carcassonne.jpg"},
  {codigo:"AC001", categoria:"Accesorios", nombre:"Control Xbox Series X", precio:59990, img:"img/control_xbox.jpg"},
  {codigo:"AC002", categoria:"Accesorios", nombre:"HyperX Cloud II", precio:79990, img:"img/hyperx_cloud_ii.jpg"},
  {codigo:"CO001", categoria:"Consolas", nombre:"PlayStation 5", precio:549990, img:"img/ps5.jpg"},
  {codigo:"CG001", categoria:"Computadores Gamers", nombre:"PC ASUS ROG Strix", precio:1299990, img:"img/asus_rog_strix.jpg"},
  {codigo:"SG001", categoria:"Sillas Gamers", nombre:"Secretlab Titan", precio:349990, img:"img/secretlab_titan.jpg"},
  {codigo:"MS001", categoria:"Mouse", nombre:"Logitech G502 HERO", precio:49990, img:"img/logitech_g502.jpg"},
  {codigo:"MP001", categoria:"Mousepad", nombre:"Razer Goliathus", precio:29990, img:"img/razer_goliathus.jpg"},
  {codigo:"PP001", categoria:"Poleras Personalizadas", nombre:"Polera 'Level-Up'", precio:14990, img:"img/polera_levelup.jpg"}
];

const REGIONES = {
  "Región Metropolitana": ["Santiago","Providencia","Maipú"],
  "Valparaíso": ["Valparaíso","Viña del Mar","Quilpué"],
  "Biobío": ["Concepción","Talcahuano","Chiguayante"]
};

function qs(s){return document.querySelector(s)}
function qsa(s){return Array.from(document.querySelectorAll(s))}
function CLP(n){return Number(n||0).toLocaleString("es-CL",{style:"currency",currency:"CLP"})}


let CART = []; // sólo vive mientras la página está abierta
function getCart(){ return CART; }
function setCart(c){ CART = c; pintarCart(); }

function addToCart(codigo){
  const cart = getCart();
  const it = cart.find(i=>i.codigo===codigo);
  if(it) it.cantidad += 1; else cart.push({codigo, cantidad:1});
  setCart(cart);
}
function vaciarCart(){ setCart([]) }
function quitarDeCart(codigo){ setCart(getCart().filter(i=>i.codigo!==codigo)) }

function pintarCart(){
  const ul = qs("#cart-items"); const total = qs("#cart-total");
  if(!ul || !total) return;
  ul.innerHTML="";
  getCart().forEach(i=>{
    const p = PRODUCTOS.find(pp=>pp.codigo===i.codigo);
    if(!p) return;
    const li = document.createElement("li");
    li.innerHTML = `<span>${p.nombre} x${i.cantidad}</span> <button class="btn ghost" data-del="${i.codigo}">Quitar</button>`;
    ul.appendChild(li);
  });
  total.textContent = CLP(getCart().reduce((a,i)=>{
    const p=PRODUCTOS.find(pp=>pp.codigo===i.codigo); return a + (p?p.precio*i.cantidad:0);
  },0));
  qsa("[data-del]").forEach(b=> b.onclick = e=> quitarDeCart(e.currentTarget.getAttribute("data-del")));
  const btn = qs("#btn-vaciar"); if(btn) btn.onclick = vaciarCart;
}

function card(p){
  return `<article class="card">
    <img class="thumb" src="${p.img}" alt="${p.nombre}">
    <h3>${p.nombre}</h3>
    <p>${p.categoria}</p>
    <p><strong>${CLP(p.precio)}</strong></p>
    <p><a class="btn ghost" href="productos.html?id=${encodeURIComponent(p.codigo)}">Ver</a>
       <button class="btn" data-add="${p.codigo}">Añadir</button></p>
  </article>`;
}
function renderLista(){
  const list = qs("#lista-productos"); if(!list) return;
  list.innerHTML = PRODUCTOS.map(card).join("");
  qsa("[data-add]").forEach(b=> b.onclick = e=> addToCart(e.currentTarget.getAttribute("data-add")));
}
function renderDetalle(){
  const cont = qs("#detalle-producto"); if(!cont) return;
  const id = new URLSearchParams(location.search).get("id");
  if(!id){ cont.hidden = true; return; }
  const p = PRODUCTOS.find(x=>x.codigo===id); if(!p){ cont.hidden = true; return; }
  cont.hidden = false;
  cont.innerHTML = `<div class="grid-2">
    <img class="detail-img" src="${p.img}" alt="${p.nombre}">
    <div>
      <h2>${p.nombre}</h2>
      <p>${p.categoria}</p>
      <p><strong>${CLP(p.precio)}</strong></p>
      <button class="btn" id="add-det">Añadir al carrito</button>
    </div>
  </div>`;
  const btn = qs("#add-det"); if(btn) btn.onclick = ()=> addToCart(p.codigo);
}

function correoOK(em){
  const doms=["duoc.cl","profesor.duoc.cl","gmail.com"];
  const m = String(em||"").toLowerCase().match(/^[^@]+@([^@]+)$/);
  return !!m && doms.includes(m[1]);
}
function limpiarRun(run){return (run||"").toUpperCase().replace(/[^0-9K]/g,"")}
function dvRut(num){let M=0,S=1;for(;num;num=Math.floor(num/10))S=(S+num%10*(9-M++%6))%11;return S?String(S-1):"K"}
function validarRUN(run){
  const r=limpiarRun(run); if(r.length<7||r.length>9) return false;
  const c=r.slice(0,-1), dv=r.slice(-1); if(!/^[0-9]+$/.test(c)) return false;
  return dvRut(parseInt(c,10))===dv;
}

function poblarRegionesYComunas(idR,idC){
  const R=qs("#"+idR), C=qs("#"+idC); if(!R||!C) return;
  R.innerHTML = `<option value="">Seleccione</option>` + Object.keys(REGIONES).map(r=>`<option>${r}</option>`).join("");
  R.onchange = ()=>{
    const arr = REGIONES[R.value]||[];
    C.innerHTML = `<option value="">Seleccione</option>` + arr.map(c=>`<option>${c}</option>`).join("");
  };
}

function onRegistro(e){
  e.preventDefault();
  const run=qs("#run"), nom=qs("#nombre"), ape=qs("#apellidos"), cor=qs("#correo");
  const reg=qs("#region"), com=qs("#comuna"), dir=qs("#direccion");
  let ok=true;
  if(!validarRUN(run.value)){ ok=false; qs("#err-run").textContent="RUN inválido"; } else qs("#err-run").textContent="";
  if(!nom.value.trim()){ ok=false; qs("#err-nombre").textContent="Requerido"; } else qs("#err-nombre").textContent="";
  if(!ape.value.trim()){ ok=false; qs("#err-apellidos").textContent="Requerido"; } else qs("#err-apellidos").textContent="";
  if(!correoOK(cor.value)){ ok=false; qs("#err-correo").textContent="Dominio no permitido"; } else qs("#err-correo").textContent="";
  if(!reg.value){ ok=false; qs("#err-region").textContent="Seleccione región"; } else qs("#err-region").textContent="";
  if(!com.value){ ok=false; qs("#err-comuna").textContent="Seleccione comuna"; } else qs("#err-comuna").textContent="";
  if(!dir.value.trim()){ ok=false; qs("#err-direccion").textContent="Requerido"; } else qs("#err-direccion").textContent="";
  if(ok){ alert("Validado (simulado)"); e.target.reset(); }
}

function onLogin(e){
  e.preventDefault();
  const cor=qs("#login-correo"), pass=qs("#login-pass");
  let ok=true;
  if(!correoOK(cor.value)){ ok=false; qs("#err-login-correo").textContent="Correo inválido"; } else qs("#err-login-correo").textContent="";
  if(String(pass.value).length<4||String(pass.value).length>10){ ok=false; qs("#err-login-pass").textContent="4 a 10"; } else qs("#err-login-pass").textContent="";
  if(ok){ alert("Login OK (simulado)"); }
}

function onContacto(e){
  e.preventDefault();
  const n=qs("#c-nombre"), c=qs("#c-correo"), m=qs("#c-comentario");
  let ok=true;
  if(!n.value.trim()){ ok=false; qs("#err-c-nombre").textContent="Requerido"; } else qs("#err-c-nombre").textContent="";
  if(c.value && !correoOK(c.value)){ ok=false; qs("#err-c-correo").textContent="Correo inválido"; } else qs("#err-c-correo").textContent="";
  if(!m.value.trim()){ ok=false; qs("#err-c-comentario").textContent="Requerido"; } else if(m.value.length>500){ ok=false; qs("#err-c-comentario").textContent="Máx. 500"; } else qs("#err-c-comentario").textContent="";
  if(ok){ alert("Enviado (simulado)"); e.target.reset(); }
}

document.addEventListener("DOMContentLoaded", ()=>{
  renderLista(); renderDetalle(); pintarCart();
  const btnVac=qs("#btn-vaciar"); if(btnVac) btnVac.onclick = vaciarCart;
  const fr = qs("#form-registro"); if(fr){ poblarRegionesYComunas("region","comuna"); fr.addEventListener("submit", onRegistro); }
  const flog = qs("#form-login"); if(flog){ flog.addEventListener("submit", onLogin); }
  const fcont = qs("#form-contacto"); if(fcont){ fcont.addEventListener("submit", onContacto); }
});


// ====== ADMIN BÁSICO ======

function renderTablaProductos(){
  const tb = qs("#tabla-productos tbody"); if(!tb) return;
  const arr = adminGetProductos();
  tb.innerHTML = arr.map(p=>`<tr><td>${p.codigo}</td><td>${p.nombre}</td><td>${CLP(p.precio)}</td><td>${p.stock}</td><td>${p.categoria}</td><td><button class="btn ghost" data-delp="${p.codigo}">Eliminar</button></td></tr>`).join("");
  tb.querySelectorAll("[data-delp]").forEach(btn=> btn.onclick = ()=>{
    const code = btn.getAttribute("data-delp");
    const rest = lsArray("admin_productos").filter(x=>x.codigo!==code);
    adminSetProductos(rest);
  });
}

function renderTablaUsuarios(){
  const tb = qs("#tabla-usuarios tbody"); if(!tb) return;
  const arr = adminGetUsuarios();
  tb.innerHTML = arr.map(u=>`<tr><td>${u.run}</td><td>${u.nombre} ${u.apellidos}</td><td>${u.correo}</td><td>${u.tipo}</td><td><button class="btn ghost" data-delu="${u.run}">Eliminar</button></td></tr>`).join("");
  tb.querySelectorAll("[data-delu]").forEach(btn=> btn.onclick = ()=>{
    const run = btn.getAttribute("data-delu");
    const rest = lsArray("admin_usuarios").filter(x=>x.run!==run);
    adminSetUsuarios(rest);
  });
}

function onNuevoProducto(e){
  e.preventDefault();
  const codigo=qs("#p-codigo"), nombre=qs("#p-nombre"), desc=qs("#p-desc"), precio=qs("#p-precio"), stock=qs("#p-stock"), crit=qs("#p-critico"), cat=qs("#p-categoria");
  let ok=true;
  if(!codigo.value || codigo.value.length<3){ ok=false; qs("#err-p-codigo").textContent="Min 3"; } else qs("#err-p-codigo").textContent="";
  if(!nombre.value || nombre.value.length>100){ ok=false; }
  if(precio.value==="" || Number(precio.value)<0){ ok=false; }
  if(stock.value==="" || Number(stock.value)<0 || !Number.isInteger(Number(stock.value))){ ok=false; }
  if(crit.value!=="" && (Number(crit.value)<0 || !Number.isInteger(Number(crit.value)))){ ok=false; }
  if(!cat.value){ ok=false; }
  if(!ok) return;

  const nuevo = {
    codigo: codigo.value.trim(),
    nombre: nombre.value.trim(),
    descripcion: (desc?.value||"").trim().slice(0,500),
    precio: Number(precio.value),
    stock: Number(stock.value),
    stockCritico: crit.value===""? null : Number(crit.value),
    categoria: cat.value,
    imagen: "" 
  };
  adminSetProductos(adminGetProductos().concat([nuevo]));
  e.target.reset();
  renderTablaProductos();
  alert("Producto guardado (simulado).");
}

function onNuevoUsuario(e){
  e.preventDefault();
  const run=qs("#u-run"), nombre=qs("#u-nombre"), ap=qs("#u-apellidos"), correo=qs("#u-correo"), tipo=qs("#u-tipo"), region=qs("#u-region"), comuna=qs("#u-comuna"), dir=qs("#u-direccion");
  let ok=true;
  if(!validarRUN(run.value)){ ok=false; qs("#err-u-run").textContent="RUN inválido"; } else qs("#err-u-run").textContent="";
  if(!nombre.value || nombre.value.length>50){ ok=false; }
  if(!ap.value || ap.value.length>100){ ok=false; }
  if(!correoOK(correo.value) || correo.value.length>100){ ok=false; }
  if(!tipo.value){ ok=false; }
  if(!region.value || !comuna.value){ ok=false; }
  if(!dir.value || dir.value.length>300){ ok=false; }
  if(!ok) return;

  const nuevo = {
    run: limpiarRun(run.value),
    nombre: nombre.value.trim(),
    apellidos: ap.value.trim(),
    correo: correo.value.trim().toLowerCase(),
    tipo: tipo.value,
    region: region.value,
    comuna: comuna.value,
    direccion: dir.value.trim()
  };
  adminSetUsuarios(adminGetUsuarios().concat([nuevo]));
  e.target.reset();
  renderTablaUsuarios();
  alert("Usuario guardado (simulado).");
}

document.addEventListener("DOMContentLoaded", ()=>{
  const fp = qs("#form-producto"); if(fp){ fp.addEventListener("submit", onNuevoProducto); renderTablaProductos(); }
  const fu = qs("#form-usuario"); if(fu){ poblarRegionesYComunas("u-region","u-comuna"); fu.addEventListener("submit", onNuevoUsuario); renderTablaUsuarios(); }
});