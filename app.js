const products=[
{id:'p1',name:'Увлажняющий крем',brand:'Beauty demo',category:'Уход за лицом',price:'890 ₽',description:'Демо-карточка крема для примера'},
{id:'p2',name:'Нежный гель для умывания',brand:'Beauty demo',category:'Очищение',price:'590 ₽',description:'Демо-карточка средства для умывания'},
{id:'p3',name:'Увлажняющий бальзам для губ',brand:'Beauty demo',category:'Уход за губами',price:'350 ₽',description:'Демо-карточка бальзама'},
{id:'p4',name:'Тушь для ресниц',brand:'Beauty demo',category:'Макияж',price:'720 ₽',description:'Демо-карточка туши'},
{id:'p5',name:'Солнцезащитный крем SPF',brand:'Beauty demo',category:'Защита от солнца',price:'990 ₽',description:'Демо-карточка SPF-средства'}
];
const dupes=[['Увлажняющий крем','Лёгкий крем из масс-маркета','Сравни состав, тип кожи и объём перед покупкой'],['Тушь для ресниц','Бюджетная тушь с похожим эффектом','Смотри на щёточку и заявленный результат'],['Бальзам для губ','Простой увлажняющий бальзам','Проверь ароматизаторы и индивидуальную переносимость']];
const $=s=>document.querySelector(s);
let favorites=JSON.parse(localStorage.getItem('beautyFavorites')||'[]');
let compare=JSON.parse(localStorage.getItem('beautyCompare')||'[]');
function save(){localStorage.setItem('beautyFavorites',JSON.stringify(favorites));localStorage.setItem('beautyCompare',JSON.stringify(compare))}
function go(id){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('[data-go]').forEach(b=>b.classList.toggle('active',b.classList.contains('nav-item')&&b.dataset.go===id));if(id==='favorites')renderFavorites();if(id==='compare')renderCompare();if(id==='search')renderProducts($('#searchInput').value)}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
function productCard(p){return `<article class="product-card"><div class="product-head"><div><h3>${p.name}</h3><p>${p.brand} · ${p.category}</p></div><div class="price">${p.price}</div></div><p>${p.description}</p><div class="actions"><button data-fav="${p.id}">${favorites.includes(p.id)?'♥ В избранном':'♡ В избранное'}</button><button data-compare="${p.id}">${compare.includes(p.id)?'✓ В сравнении':'⚖ Сравнить'}</button></div></article>`}
function bindCards(root){root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>{let id=b.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save();renderProducts($('#searchInput')?.value||'');renderFavorites()});root.querySelectorAll('[data-compare]').forEach(b=>b.onclick=()=>{let id=b.dataset.compare;if(compare.includes(id))compare=compare.filter(x=>x!==id);else if(compare.length<2)compare.push(id);else alert('Можно сравнить не больше двух продуктов.');save();renderProducts($('#searchInput')?.value||'');renderCompare()})}
function renderProducts(q=''){let list=products.filter(p=>(p.name+' '+p.category+' '+p.brand).toLowerCase().includes(q.toLowerCase()));$('#productList').innerHTML=list.length?list.map(productCard).join(''):'<p class="muted">Ничего не найдено. Попробуй другое слово.</p>';bindCards($('#productList'))}
function renderFavorites(){let list=products.filter(p=>favorites.includes(p.id));$('#favoritesList').innerHTML=list.length?list.map(productCard).join(''):'<p class="muted">Пока здесь пусто. Добавляй продукты в избранное через поиск.</p>';bindCards($('#favoritesList'))}
function renderCompare(){let list=products.filter(p=>compare.includes(p.id));$('#compareList').innerHTML=list.length?list.map(productCard).join(''):'<p class="muted">Пока нет продуктов для сравнения. Найди их в разделе «Поиск».</p>';bindCards($('#compareList'))}
$('#searchInput').addEventListener('input',e=>renderProducts(e.target.value));renderProducts();
function searchGoldApple(){
  const query=$('#searchInput').value.trim();
  if(!query){$('#searchInput').focus();$('#searchInput').placeholder='Сначала напиши название товара';return}
  const url='https://www.google.com/search?q='+encodeURIComponent('site:goldapple.ru '+query);
  window.open(url,'_blank','noopener');
}
$('#goldAppleSearchBtn').addEventListener('click',searchGoldApple);
$('#searchInput').addEventListener('keydown',e=>{if(e.key==='Enter')searchGoldApple()});
$('#dupeList').innerHTML=dupes.map(d=>`<article class="product-card"><h3>${d[0]}</h3><p><b>Идея аналога:</b> ${d[1]}</p><p>${d[2]}</p></article>`).join('');
$('#clearData').onclick=()=>{if(confirm('Очистить избранное и сравнение?')){favorites=[];compare=[];save();renderFavorites();renderCompare();alert('Готово')}}; 

async function readImage(file){if(!file)return;$('#preview').src=URL.createObjectURL(file);$('#previewWrap').classList.remove('hidden');$('#ocrStatus').textContent='Распознаю текст… Это может занять немного времени.';$('#ingredients').value='';try{if(!window.Tesseract)throw new Error('Библиотека распознавания не загрузилась. Проверь интернет и попробуй ещё раз.');let result=await Tesseract.recognize(file,'eng+rus');$('#ingredients').value=result.data.text.trim();$('#ocrStatus').textContent='Готово! Проверь распознанный текст — возможны ошибки.'}catch(e){$('#ocrStatus').textContent=e.message||'Не удалось распознать текст. Можно ввести состав вручную.'}}
$('#cameraInput').addEventListener('change',e=>readImage(e.target.files[0]));$('#galleryInput').addEventListener('change',e=>readImage(e.target.files[0]));
$('#analyzeBtn').onclick=()=>{let text=$('#ingredients').value.toLowerCase();if(!text.trim()){ $('#analysisResult').classList.remove('hidden');$('#analysisResult').textContent='Сначала сфотографируй состав или вставь его в поле выше.';return}let notes=[];if(/parfum|fragrance|ароматизатор/.test(text))notes.push('Есть обозначение отдушки/ароматизатора. У некоторых людей такие компоненты могут вызывать чувствительность.');if(/glycerin|глицерин/.test(text))notes.push('Найден глицерин — распространённый увлажняющий компонент.');if(/niacinamide|ниацинамид/.test(text))notes.push('Найден ниацинамид — компонент, который часто используют в уходе за кожей.');if(/salicylic acid|салициловая кислота/.test(text))notes.push('Найдена салициловая кислота — компонент, часто используемый в средствах для кожи.');if(!notes.length)notes.push('В небольшом встроенном словаре не нашлось знакомых компонентов. Это не означает, что состав плохой или безопасный.');$('#analysisResult').innerHTML='<b>Что удалось заметить:</b><ul>'+notes.map(n=>'<li>'+n+'</li>').join('')+'</ul><small>Это очень ограниченная демонстрационная проверка, не полный анализ состава.</small>';$('#analysisResult').classList.remove('hidden')};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
