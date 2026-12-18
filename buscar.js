(function(){
var box=document.querySelector(".busca");if(!box||!window.MYA_PROD)return;
var inp=box.querySelector("input"),res=box.querySelector(".res"),R=document.body.getAttribute("data-raiz")||"",WA=document.body.getAttribute("data-wa");
function norm(x){return (x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim()}
var P=window.MYA_PROD.map(function(p){return {c:p[0],t:p[1],i:p[2],s:p[3],w:norm(p[0]+" "+p[1]).split(" "),k:norm(p[4]||"").split(" ")}});
// Una palabra buscada coincide con una del producto si: la del producto empieza con ella ("336" -> 33618),
// es una abreviatura de ella ("electrico" -> "elect"), o solo cambia la terminación ("electrico" -> "electrica", "heladeras").
function coincide(w,t){if(t.indexOf(w)===0)return true;if(t.length>=4&&w.indexOf(t)===0)return true;
  if(w.length>=5&&t.length>=5){var n=Math.min(w.length,t.length)-1;return w.slice(0,n)===t.slice(0,n)&&Math.abs(w.length-t.length)<=2}return false}
function enCarrito(){try{return (JSON.parse(localStorage.getItem("mya_carrito"))||[]).map(function(x){return x.c})}catch(e){return[]}}
function esc(x){var d=document.createElement("div");d.textContent=x;return d.innerHTML}
function buscar(){
  var q=norm(inp.value);if(!q){res.hidden=true;res.innerHTML="";return}
  var ws=q.split(" "),qc=q.replace(/ /g,"");
  function en(lista,w){return lista.some(function(t){return coincide(w,t)})}
  var hits=P.filter(function(p){p.n=ws.every(function(w){return en(p.w,w)});return p.n||ws.every(function(w){return en(p.w,w)||en(p.k,w)})});
  // Orden: código exacto, código que empieza igual, coincide con el nombre, disponible.
  hits.sort(function(a,b){function sc(p){return (p.c===qc?0:p.c.indexOf(qc)===0?1:2)*4+(p.n?0:2)+(p.s?0:1)}return sc(a)-sc(b)});
  if(window.fbq&&q.length>2){clearTimeout(window._fbs);window._fbs=setTimeout(function(){fbq("track","Search",{search_string:inp.value})},1500)}
  var cc=enCarrito(),h="";
  hits.slice(0,40).forEach(function(p){var en=cc.indexOf(p.c)>=0;
    h+='<div class="it"><a class="lk" href="'+R+'p/'+esc(p.c)+'.html"><img loading="lazy" src="'+esc(p.i)+'" alt=""><span><b>'+esc(p.t)+'</b><small>COD. '+esc(p.c)+(p.s?' · <i>Disponible</i>':' · Consultá disponibilidad')+'</small></span></a>'+
       '<button class="add'+(en?' en':'')+'" data-c="'+esc(p.c)+'" data-t="'+esc(p.t)+'" data-i="'+esc(p.i)+'">'+(en?'✓':'🛒 Agregar')+'</button></div>'});
  if(hits.length>40)h+='<div class="mas">Mostrando 40 de '+hits.length+'. Escribí algo más para afinar.</div>';
  if(!hits.length)h='<div class="nada">No encontré "'+esc(inp.value)+'". <a target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent("Hola Pablo, estoy buscando: "+inp.value+". ¿Lo tenés?")+'">Preguntale a Pablo por WhatsApp</a></div>';
  res.innerHTML=h;res.hidden=false;
}
inp.addEventListener("input",buscar);inp.addEventListener("focus",buscar);
document.addEventListener("click",function(ev){if(!box.contains(ev.target))res.hidden=true;
  else if(ev.target.closest(".add"))setTimeout(buscar,0)});
inp.addEventListener("keydown",function(ev){if(ev.key==="Escape"){inp.value="";buscar();inp.blur()}
  if(ev.key==="Enter"){var a=res.querySelector("a.lk");if(a)location.href=a.href}});
})();
