(function(){
var K="mya_carrito",WA=document.body.getAttribute("data-wa"),R=document.body.getAttribute("data-raiz")||"";
// Origen de la visita: se guarda 7 días y va como "(Ref. X)" al final del mensaje de WhatsApp, para saber qué anuncio trajo la consulta.
// W2 = anuncio del catálogo optimizado a visitas (utm_content=visitas), RM = remarketing web (utm_campaign=vieron_producto),
// WA = mensaje de remarketing por WhatsApp (utm_source=whatsapp), W1 = otro clic desde Meta (fbclid, sin utm: anuncio del catálogo optimizado a clics).
var O="mya_origen";
(function(){try{var p=new URLSearchParams(location.search),s=(p.get("utm_source")||"").toLowerCase(),c=(p.get("utm_campaign")||"").toLowerCase(),ct=(p.get("utm_content")||"").toLowerCase(),r="";
  if(ct==="visitas")r="W2";else if(c==="vieron_producto")r="RM";else if(s==="whatsapp")r="WA";else if(p.get("fbclid"))r="W1";
  if(r)localStorage.setItem(O,JSON.stringify({r:r,t:Date.now()}))}catch(e){}})();
function origen(){try{var o=JSON.parse(localStorage.getItem(O));if(o&&Date.now()-o.t<7*864e5)return o.r}catch(e){}return ""}
function get(){try{return JSON.parse(localStorage.getItem(K))||[]}catch(e){return[]}}
function set(l){try{localStorage.setItem(K,JSON.stringify(l))}catch(e){}pintar()}
var btn=document.createElement("button");btn.className="cart vacio";btn.setAttribute("aria-label","Ver carrito");btn.innerHTML="🛒<span>0</span>";document.body.appendChild(btn);
var pan=document.createElement("div");pan.className="cartp";pan.hidden=true;
pan.innerHTML='<div class="bx"><div class="hd"><span>Tu carrito</span><button aria-label="Cerrar">×</button></div><ul></ul><div class="ft"><p>Mandame tu lista y te paso el precio en 18 cuotas sin interés y la disponibilidad.</p><a class="env" target="_blank" rel="noopener">Enviar por WhatsApp</a><button class="vaciar">Vaciar carrito</button></div></div>';
document.body.appendChild(pan);
var ul=pan.querySelector("ul"),env=pan.querySelector(".env");
function cerrar(){pan.hidden=true}
btn.onclick=function(){pintar();pan.hidden=false};
pan.querySelector(".hd button").onclick=cerrar;
pan.onclick=function(ev){if(ev.target===pan)cerrar()};
pan.querySelector(".vaciar").onclick=function(){set([])};
function pintar(){
  var l=get();btn.querySelector("span").textContent=l.length;btn.classList.toggle("vacio",!l.length);
  pan.querySelector(".hd span").textContent="Tu carrito ("+l.length+")";
  var bs=document.querySelectorAll(".add");
  for(var i=0;i<bs.length;i++){var b=bs[i],en=l.some(function(x){return x.c===b.getAttribute("data-c")});
    b.classList.toggle("en",en);b.textContent=en?"✓ En el carrito":(b.classList.contains("grande")?"🛒 Agregar al carrito":"🛒 Agregar")}
  ul.innerHTML="";
  if(!l.length){var v=document.createElement("li");v.className="vac";v.textContent="Todavía no agregaste productos.";ul.appendChild(v)}
  l.forEach(function(x,i){var li=document.createElement("li"),im=document.createElement("img"),d=document.createElement("div"),sm=document.createElement("small"),q=document.createElement("button");
    im.src=x.i||"";im.alt="";d.textContent=x.t;sm.textContent="COD. "+x.c;d.appendChild(sm);q.textContent="×";q.setAttribute("aria-label","Quitar");
    q.onclick=function(){var m=get();m.splice(i,1);set(m)};li.appendChild(im);li.appendChild(d);li.appendChild(q);ul.appendChild(li)});
  var txt="Hola Pablo, armé este carrito en el catálogo de M&A y quiero consultar en 18 cuotas sin interés:\n\n"+
    l.map(function(x,i){return (i+1)+". COD."+x.c+" - "+x.t}).join("\n")+"\n\n¿Me pasás info?";
  env.href="https://wa.me/"+WA+"?text="+encodeURIComponent(txt);env.classList.toggle("off",!l.length);
}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".add");if(!b)return;ev.preventDefault();
  var l=get(),c=b.getAttribute("data-c"),k=-1;l.forEach(function(x,i){if(x.c===c)k=i});
  if(k>=0)l.splice(k,1);else{l.push({c:c,t:b.getAttribute("data-t"),i:b.getAttribute("data-i")});if(window.fbq)fbq("track","AddToCart",{content_ids:["MYA-"+c],content_type:"product",content_name:b.getAttribute("data-t")});btn.classList.remove("salta");void btn.offsetWidth;btn.classList.add("salta")}
  set(l)});
window.addEventListener("storage",pintar);
// Píxel: cada clic que abre WhatsApp cuenta como contacto (el carrito manda todos sus productos).
// Analytics: el mismo clic cuenta como evento clave "consulta_whatsapp".
document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest('a[href*="wa.me"]');if(!a)return;
  var r=origen();if(r&&a.href.indexOf("Ref.%20")<0){var h=a.href,m=h.match(/([?&]text=)([^&]*)/);
    a.href=m?h.replace(m[0],m[1]+m[2]+encodeURIComponent("\n\n(Ref. "+r+")")):h+(h.indexOf("?")<0?"?":"&")+"text="+encodeURIComponent("(Ref. "+r+")")}
  // Analytics guarda de qué producto, rubro, botón y anuncio vino cada consulta (dimensiones personalizadas, tablero en Looker Studio).
  if(window.gtag){var cd=a.closest(".card"),bc=document.body.getAttribute("data-c"),ad=cd?cd.querySelector(".add"):(bc?document.querySelector('.add[data-c="'+bc+'"]'):null),
    rr=a.closest("[data-r]"),car=a.classList.contains("env"),tp=car?"carrito":cd?"tarjeta":bc?"ficha":a.closest(".nada")?"buscador":"general";
    gtag("event","consulta_whatsapp",{send_to:"G-83PGBFFTNC",producto:car?"Carrito ("+get().length+" productos)":ad?ad.getAttribute("data-c")+" - "+ad.getAttribute("data-t"):"(sin producto)",
      rubro:rr?rr.getAttribute("data-r"):"(sin rubro)",boton:tp,origen:r||"directo"})}
  if(!window.fbq)return;
  var ids=a.classList.contains("env")?get().map(function(x){return "MYA-"+x.c}):(document.body.getAttribute("data-c")?["MYA-"+document.body.getAttribute("data-c")]:[]);
  fbq("track","Contact",ids.length?{content_ids:ids,content_type:"product"}:{})},true);
pintar();
})();
