// Registro de uso de IA: estructura y funciones desarrolladas con asistencia de ChatGPT.
let contactos = [];
let eventos = [];
const STORAGE_KEY = "agenda-datos";

const $ = (id) => document.getElementById(id);
const hoy = () => new Date().toISOString().slice(0,10);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()+Math.random()));

function guardarDatos(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify({contactos, eventos}));
}
function cargarDatos(){
  try {
    const guardado = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (guardado) {
      contactos = Array.isArray(guardado.contactos) ? guardado.contactos : [];
      eventos = Array.isArray(guardado.eventos) ? guardado.eventos : [];
    }
  } catch(error) { contactos=[]; eventos=[]; }
}
function escapar(valor=""){
  return String(valor).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function avisar(mensaje){
  const toast=$("toast"); toast.textContent=mensaje; toast.classList.add("show");
  clearTimeout(avisar.timer); avisar.timer=setTimeout(()=>toast.classList.remove("show"),2400);
}
function fechaBonita(fecha){
  if(!fecha) return "";
  return new Date(fecha+"T12:00:00").toLocaleDateString("es-AR",{weekday:"short",day:"2-digit",month:"short",year:"numeric"});
}
function contactoNombre(id){
  return contactos.find(c=>c.id===id)?.nombre || "Alumno sin asignar";
}
function consulta(){
  return $("buscador").value.trim().toLocaleLowerCase("es");
}
function actualizarResumen(){
  $("total-contactos").textContent=contactos.length;
  const deHoy=eventos.filter(e=>e.fecha===hoy()).length;
  $("eventos-hoy").textContent=deHoy;
  const proximo=eventos.filter(e=>(e.fecha+"T"+e.hora)>=new Date().toISOString().slice(0,16)).sort(ordenEventos)[0];
  $("proximo-evento").textContent=proximo ? `${proximo.hora} · ${contactoNombre(proximo.contactoId)}` : "Sin sesiones";
  $("texto-hoy").textContent=deHoy ? `Tenés ${deHoy} sesión(es) programada(s) para hoy.` : "Todavía no tenés sesiones programadas para hoy.";
}
function mostrarContactos(){
  const q=consulta();
  const lista=contactos.filter(c=>[c.nombre,c.telefono,c.email,c.notas].join(" ").toLocaleLowerCase("es").includes(q));
  $("cantidad-contactos").textContent=`${lista.length} alumno(s)`;
  $("lista-contactos").innerHTML=lista.length ? lista.map(c=>`
    <article class="item-card"><div class="item-main"><h4>👤 ${escapar(c.nombre)}</h4>
    ${c.telefono?`<p>☎ ${escapar(c.telefono)}</p>`:""}${c.email?`<p>✉ ${escapar(c.email)}</p>`:""}
    ${c.notas?`<p class="notes">🎯 ${escapar(c.notas)}</p>`:""}</div>
    <div class="item-actions"><button class="mini-btn" data-editar-contacto="${c.id}">✏ Editar</button><button class="mini-btn delete" data-borrar-contacto="${c.id}">Borrar</button></div></article>`).join("") : `<div class="empty">Todavía no hay alumnos para mostrar.</div>`;
  llenarSelect(); actualizarResumen();
}
function ordenEventos(a,b){return (a.fecha+a.hora).localeCompare(b.fecha+b.hora);}
function mostrarEventos(){
  const q=consulta();
  const lista=[...eventos].sort(ordenEventos).filter(e=>[e.titulo,e.fecha,e.hora,e.lugar,contactoNombre(e.contactoId)].join(" ").toLocaleLowerCase("es").includes(q));
  $("cantidad-eventos").textContent=`${lista.length} sesión(es)`;
  $("lista-eventos").innerHTML=lista.length ? lista.map(e=>`
    <article class="item-card"><div class="item-main"><span class="event-date">${fechaBonita(e.fecha)} · ${escapar(e.hora)}</span>
    <h4>🏋️ ${escapar(e.titulo)}</h4><p>👤 ${escapar(contactoNombre(e.contactoId))}</p>${e.lugar?`<p>📍 ${escapar(e.lugar)}</p>`:""}</div>
    <div class="item-actions"><button class="mini-btn" data-editar-evento="${e.id}">✏ Editar</button><button class="mini-btn delete" data-borrar-evento="${e.id}">Borrar</button></div></article>`).join("") : `<div class="empty">No hay sesiones para mostrar. ¡Agendá la primera!</div>`;
  actualizarResumen();
}
function llenarSelect(){
  const select=$("evento-contacto"), actual=select.value;
  select.innerHTML='<option value="">Sin alumno asignado</option>'+contactos.map(c=>`<option value="${c.id}">${escapar(c.nombre)}</option>`).join("");
  if(contactos.some(c=>c.id===actual)) select.value=actual;
}
function limpiarContacto(){
  $("form-contacto").reset(); $("contacto-id").value="";
  $("titulo-form-contacto").textContent="Nuevo alumno"; $("guardar-contacto").textContent="＋ Guardar alumno"; $("cancelar-contacto").hidden=true;
}
function limpiarEvento(){
  $("form-evento").reset(); $("evento-id").value=""; $("evento-fecha").value=hoy();
  $("titulo-form-evento").textContent="Nueva sesión"; $("guardar-evento").textContent="＋ Guardar sesión"; $("cancelar-evento").hidden=true;
}
$("form-contacto").addEventListener("submit",e=>{
  e.preventDefault();
  const id=$("contacto-id").value;
  const datos={nombre:$("contacto-nombre").value.trim(),telefono:$("contacto-telefono").value.trim(),email:$("contacto-email").value.trim(),notas:$("contacto-notas").value.trim()};
  if(!datos.nombre) return;
  if(id){Object.assign(contactos.find(c=>c.id===id),datos);avisar("Alumno actualizado.");}
  else {contactos.push({id:uid(),...datos});avisar("Alumno agregado.");}
  guardarDatos();limpiarContacto();mostrarContactos();mostrarEventos();
});
$("form-evento").addEventListener("submit",e=>{
  e.preventDefault();
  const id=$("evento-id").value;
  const datos={titulo:$("evento-titulo").value,fecha:$("evento-fecha").value,hora:$("evento-hora").value,lugar:$("evento-lugar").value.trim(),contactoId:$("evento-contacto").value};
  if(!datos.titulo||!datos.fecha||!datos.hora) return;
  if(id){Object.assign(eventos.find(x=>x.id===id),datos);avisar("Sesión actualizada.");}
  else {eventos.push({id:uid(),...datos});avisar("Sesión agendada.");}
  guardarDatos();limpiarEvento();mostrarEventos();
});
$("lista-contactos").addEventListener("click",e=>{
  const edit=e.target.closest("[data-editar-contacto]"), del=e.target.closest("[data-borrar-contacto]");
  if(edit){const c=contactos.find(x=>x.id===edit.dataset.editarContacto);if(!c)return;
    $("contacto-id").value=c.id;$("contacto-nombre").value=c.nombre;$("contacto-telefono").value=c.telefono;$("contacto-email").value=c.email;$("contacto-notas").value=c.notas;
    $("titulo-form-contacto").textContent="Editar alumno";$("guardar-contacto").textContent="Guardar cambios";$("cancelar-contacto").hidden=false;$("form-contacto").scrollIntoView({behavior:"smooth",block:"start"});
  }
  if(del){const id=del.dataset.borrarContacto;if(confirm("¿Borrar este alumno? Las sesiones asociadas quedarán sin alumno asignado.")){contactos=contactos.filter(c=>c.id!==id);eventos.forEach(ev=>{if(ev.contactoId===id)ev.contactoId="";});guardarDatos();mostrarContactos();mostrarEventos();avisar("Alumno eliminado.");}}
});
$("lista-eventos").addEventListener("click",e=>{
  const edit=e.target.closest("[data-editar-evento]"),del=e.target.closest("[data-borrar-evento]");
  if(edit){const ev=eventos.find(x=>x.id===edit.dataset.editarEvento);if(!ev)return;
    $("evento-id").value=ev.id;$("evento-titulo").value=ev.titulo;$("evento-fecha").value=ev.fecha;$("evento-hora").value=ev.hora;$("evento-lugar").value=ev.lugar;llenarSelect();$("evento-contacto").value=ev.contactoId;
    $("titulo-form-evento").textContent="Editar sesión";$("guardar-evento").textContent="Guardar cambios";$("cancelar-evento").hidden=false;$("form-evento").scrollIntoView({behavior:"smooth",block:"start"});
  }
  if(del&&confirm("¿Querés borrar esta sesión?")){eventos=eventos.filter(x=>x.id!==del.dataset.borrarEvento);guardarDatos();mostrarEventos();avisar("Sesión eliminada.");}
});
$("cancelar-contacto").addEventListener("click",limpiarContacto);
$("cancelar-evento").addEventListener("click",limpiarEvento);
$("buscador").addEventListener("input",()=>{mostrarContactos();mostrarEventos();});
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===btn));
  document.querySelectorAll(".panel").forEach(x=>x.classList.toggle("active",x.id==="panel-"+btn.dataset.tab));
}));
$("ir-hoy").addEventListener("click",()=>{$("buscador").value="";mostrarEventos();});
$("exportar").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({contactos,eventos},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="agenda-fit.json";a.click();URL.revokeObjectURL(url);avisar("Agenda exportada.");
});
$("importar").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const data=JSON.parse(await file.text());if(!Array.isArray(data.contactos)||!Array.isArray(data.eventos))throw new Error();
    if(confirm("La importación reemplazará los datos actuales. ¿Continuar?")){contactos=data.contactos;eventos=data.eventos;guardarDatos();mostrarContactos();mostrarEventos();avisar("Agenda importada.");}
  }catch{alert("El archivo no tiene el formato de una agenda válida.");}e.target.value="";
});
cargarDatos();limpiarEvento();mostrarContactos();mostrarEventos();
