const $=id=>document.getElementById(id);
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===btn));document.querySelectorAll(".panel").forEach(x=>x.classList.toggle("active",x.id===btn.dataset.tab));}));
const ingredientInfo=[
  ["glycerin","Глицерин","увлажнитель, помогает удерживать воду"],
  ["niacinamide","Ниацинамид","поддерживает кожный барьер и помогает выравнивать тон"],
  ["hyaluronic acid","Гиалуроновая кислота","увлажняющий компонент"],
  ["sodium hyaluronate","Гиалуронат натрия","увлажняющий компонент"],
  ["panthenol","Пантенол","увлажняющий и смягчающий компонент"],
  ["ceramide","Церамиды","поддерживают защитный барьер кожи"],
  ["salicylic acid","Салициловая кислота","отшелушивающий компонент; переносимость индивидуальна"],
  ["parfum","Отдушка","может быть нежелательна для чувствительной кожи"],
  ["alcohol denat","Денатурированный спирт","может подсушивать или раздражать некоторые типы кожи"]
];
function analyze(text){const lower=text.toLowerCase();return ingredientInfo.filter(x=>lower.includes(x[0]));}
$("analyzeBtn").addEventListener("click",()=>{const name=$("productName").value.trim()||"Продукт";const raw=$("inci").value.trim();const box=$("analysisResult");box.classList.remove("hidden");if(!raw){box.textContent="Добавь список ингредиентов INCI, чтобы получить предварительный разбор.";return;}const found=analyze(raw);box.innerHTML=`<b>${escapeHtml(name)}</b><p>Найдено знакомых компонентов: ${found.length}</p>`+(found.length?found.map(x=>`<p>♡ <b>${x[1]}</b> — ${x[2]}.</p>`).join(""):"<p>В этом небольшом справочнике совпадений нет. Это не означает, что состав плохой.</p>")+`<p class="tiny">Разбор основан только на совпадениях названий. Не учитывает концентрации, порядок, всю формулу и индивидуальную переносимость.</p><button class="primary" id="saveBtn">Сохранить в избранное</button>`;$("saveBtn").addEventListener("click",()=>save(name));});
$("compareBtn").addEventListener("click",()=>{const a=$("compareA").value.trim()||"Продукт 1",b=$("compareB").value.trim()||"Продукт 2";const aa=analyze($("inciA").value),bb=analyze($("inciB").value);const box=$("compareResult");box.classList.remove("hidden");box.innerHTML=`<b>${escapeHtml(a)}</b>: найдено компонентов из справочника — ${aa.length}.<br><b>${escapeHtml(b)}</b>: найдено компонентов из справочника — ${bb.length}.<p>Количество совпадений не является рейтингом качества. Чтобы сравнить средства по-настоящему, нужны полные INCI, объём, цена и назначение.</p>`;});
$("profileBtn").addEventListener("click",()=>{const box=$("profileResult");box.classList.remove("hidden");box.innerHTML=`Профиль сохранён на этом устройстве:<br><span class="chip">${$("skin").value}</span><span class="chip">${$("goal").value}</span><span class="chip">${$("budget").value}</span><p>Подбор пока носит справочный характер. Перед покупкой проверяй состав и описание товара на сайте магазина.</p>`;localStorage.setItem("beautyProfile",JSON.stringify({skin:$("skin").value,goal:$("goal").value,budget:$("budget").value}));});
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function save(name){let arr=JSON.parse(localStorage.getItem("beautySaved")||"[]");if(!arr.includes(name))arr.push(name);localStorage.setItem("beautySaved",JSON.stringify(arr));renderSaved();alert("Сохранено в избранное");}
function renderSaved(){const arr=JSON.parse(localStorage.getItem("beautySaved")||"[]");$("savedList").innerHTML=arr.length?arr.map(x=>`<p>♡ ${escapeHtml(x)}</p>`).join(""):"Пока ничего не сохранено.";}
renderSaved();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));