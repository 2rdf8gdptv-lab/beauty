const pages = ["home","analysis","favorites","stores","profile","compare","history","chat","barcode"];
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const read = (key, fallback=[]) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
function showPage(name){
  if(!pages.includes(name)) name="home";
  $$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${name}`));
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  renderSaved();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click", e=>{
  const target=e.target.closest("[data-page]");
  if(target){e.preventDefault();showPage(target.dataset.page);}
});
const storeDomains={goldapple:"goldapple.ru",podrygka:"podrygka.ru",magnit:"magnitcosmetic.ru",letu:"letu.ru"};
let selectedStore="goldapple";
function searchStore(key){
  const q=$("#store-query").value.trim();
  if(!q){$("#store-hint").textContent="Сначала введи название товара.";$("#store-query").focus();return;}
  const domain=storeDomains[key];
  const url=`https://www.google.com/search?q=${encodeURIComponent("site:"+domain+" "+q)}`;
  window.open(url,"_blank","noopener");
  $("#store-hint").textContent="Открыт внешний поиск по сайту "+domain+". Результаты и наличие проверяй в магазине.";
}
$$("[data-store]").forEach(b=>b.addEventListener("click",()=>searchStore(b.dataset.store)));
$("#store-form").addEventListener("submit",e=>{e.preventDefault();searchStore(selectedStore);});
$("#store-query").addEventListener("input",()=>{$("#store-hint").textContent="Выбери карточку нужного магазина ниже.";});
$$("[data-store]").forEach(b=>b.addEventListener("click",()=>{selectedStore=b.dataset.store;}));

function analyzeIngredients(text){
  const t=text.toLowerCase();
  const hints=[];
  const groups=[
    [["glycerin","глицерин","hyaluronic acid","гиалурон"],"Увлажняющие компоненты: могут помогать удерживать влагу."],
    [["panthenol","пантенол","allantoin","алантоин"],"Успокаивающие компоненты: часто встречаются в средствах для комфортного ухода."],
    [["niacinamide","ниацинамид"],"Ниацинамид используют в средствах для поддержки кожного барьера и ухода за тоном кожи."],
    [["ceramide","церамид"],"Церамиды — компоненты, родственные липидам кожного барьера."],
    [["salicylic acid","салициловая кислота"],"Салициловая кислота относится к BHA. Чувствительной коже может требоваться осторожность."],
    [["parfum","fragrance","отдушка"],"Отдушка может не подходить некоторым людям с чувствительностью."]
  ];
  groups.forEach(([words,msg])=>{if(words.some(w=>t.includes(w)))hints.push("• "+msg);});
  if(!hints.length)hints.push("• По этому короткому словарю заметных совпадений не найдено. Это не означает, что состав плохой или полностью проверен.");
  hints.push("Важно: это ограниченная справочная подсказка, а не полноценная экспертная оценка и не медицинский совет.");
  return hints.join("\n\n");
}
$("#analyze-button").addEventListener("click",()=>{
  const text=$("#ingredients").value.trim();
  $("#analysis-result").textContent=text?analyzeIngredients(text):"Сначала добавь список ингредиентов.";
});
$("#save-analysis").addEventListener("click",()=>{
  const text=$("#ingredients").value.trim();
  if(!text){$("#analysis-result").textContent="Сначала добавь состав, который хочешь сохранить.";return;}
  const fav=read("beautyFavorites");
  fav.unshift({title:"Состав для разбора",note:text.slice(0,700),date:new Date().toLocaleDateString("ru-RU")});
  write("beautyFavorites",fav);$("#analysis-result").textContent="Состав сохранён в избранное.";
});
$("#photo-input").addEventListener("change",e=>{
  const file=e.target.files?.[0]; if(!file)return;
  const url=URL.createObjectURL(file);$("#photo-preview").src=url;$("#photo-preview").hidden=false;
});
$("#compare-button").addEventListener("click",()=>{
  const a=$("#compare-one").value.trim(),b=$("#compare-two").value.trim();
  $("#compare-result").textContent=(a&&b)?`Средство 1: ${a}\nСредство 2: ${b}\n\nСравни назначение, полный состав, способ применения и стоимость за одинаковый объём. Автоматическая оценка составов пока не подключена.`:"Введи оба названия средств.";
});
$("#barcode-search").addEventListener("click",()=>{
  const code=$("#barcode-input").value.replace(/\D/g,"");
  if(!code){$("#barcode-input").focus();return;}
  window.open("https://www.google.com/search?q="+encodeURIComponent(code+" косметика штрихкод"),"_blank","noopener");
});
$("#history-form").addEventListener("submit",e=>{
  e.preventDefault();
  const title=$("#history-product").value.trim(),note=$("#history-note").value.trim();
  const items=read("beautyHistory");items.unshift({title,note,date:new Date().toLocaleDateString("ru-RU")});write("beautyHistory",items);
  $("#history-product").value="";$("#history-note").value="";renderSaved();
});
$("#chat-form").addEventListener("submit",e=>{
  e.preventDefault();const input=$("#chat-input"),msg=input.value.trim();if(!msg)return;
  const user=document.createElement("div");user.className="chat-message user";user.textContent=msg;$("#chat-messages").append(user);
  const bot=document.createElement("div");bot.className="chat-message bot";
  bot.textContent="Спасибо за вопрос! Это демонстрационный чат: настоящий ИИ пока не подключён. Могу предложить проверить полный список ингредиентов и учитывать индивидуальную переносимость. Если вопрос связан с раздражением или реакцией кожи, лучше обсудить его со взрослым и специалистом.";
  $("#chat-messages").append(bot);input.value="";
});
function renderSaved(){
  const fav=read("beautyFavorites");
  $("#favorites-list").innerHTML=fav.length?fav.map(x=>`<article class="saved-item"><b>${escapeHTML(x.title)}</b><p>${escapeHTML(x.note||"")}</p><small>${escapeHTML(x.date||"")}</small></article>`).join(""):'<div class="empty-state">Пока здесь пусто. Сохрани результат анализа.</div>';
  const history=read("beautyHistory");
  $("#history-list").innerHTML=history.length?history.map(x=>`<article class="saved-item"><b>${escapeHTML(x.title)}</b><p>${escapeHTML(x.note||"Без заметки")}</p><small>${escapeHTML(x.date||"")}</small></article>`).join(""):'<div class="empty-state">История пока пуста.</div>';
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("#save-profile").addEventListener("click",()=>{
  write("beautyProfile",{skin:$("#skin-type").value,sensitivity:$("#skin-sensitivity").value,budget:$("#budget").value});
  $("#profile-status").textContent="Предпочтения сохранены на этом устройстве.";
});
const profile=read("beautyProfile",null);
if(profile){$("#skin-type").value=profile.skin;$("#skin-sensitivity").value=profile.sensitivity;$("#budget").value=profile.budget;}
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
renderSaved();
