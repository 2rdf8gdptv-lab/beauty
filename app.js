const cameraInput=document.getElementById('cameraInput');
const galleryInput=document.getElementById('galleryInput');
const previewSection=document.getElementById('previewSection');
const preview=document.getElementById('preview');
const recognizeBtn=document.getElementById('recognizeBtn');
const textSection=document.getElementById('textSection');
const ingredientsText=document.getElementById('ingredientsText');
const analyzeBtn=document.getElementById('analyzeBtn');
const analysisSection=document.getElementById('analysisSection');
const analysisResults=document.getElementById('analysisResults');
const progressWrap=document.getElementById('progressWrap');
const progressBar=document.getElementById('progressBar');
const progressText=document.getElementById('progressText');
let selectedFile=null;

function useFile(file){
  if(!file || !file.type.startsWith('image/')) return;
  selectedFile=file;
  preview.src=URL.createObjectURL(file);
  previewSection.classList.remove('hidden');
  textSection.classList.add('hidden');
  analysisSection.classList.add('hidden');
}
cameraInput.addEventListener('change',e=>useFile(e.target.files[0]));
galleryInput.addEventListener('change',e=>useFile(e.target.files[0]));

recognizeBtn.addEventListener('click',async()=>{
  if(!selectedFile) return;
  if(!window.Tesseract){
    alert('Не удалось загрузить распознавание текста. Проверь подключение к интернету и обнови страницу.');
    return;
  }
  recognizeBtn.disabled=true;
  progressWrap.classList.remove('hidden');
  progressBar.style.width='0%';
  progressText.textContent='Распознаём текст. Это может занять некоторое время…';
  try{
    const result=await Tesseract.recognize(selectedFile,'eng+rus',{
      logger:m=>{
        if(m.status==='recognizing text' && m.progress!=null){
          progressBar.style.width=Math.round(m.progress*100)+'%';
          progressText.textContent='Распознавание: '+Math.round(m.progress*100)+'%';
        }
      }
    });
    ingredientsText.value=(result.data.text||'').trim();
    textSection.classList.remove('hidden');
    analysisSection.classList.add('hidden');
    progressText.textContent='Готово! Проверь распознанный текст и исправь ошибки.';
  }catch(err){
    progressText.textContent='Не получилось распознать фото. Попробуй более чёткий снимок или введи состав вручную.';
  }finally{recognizeBtn.disabled=false;}
});

const glossary=[
  {names:['glycerin','glycerol'],title:'Глицерин',desc:'Увлажняющий компонент: помогает притягивать и удерживать воду в верхних слоях кожи.',tag:'Увлажнение'},
  {names:['hyaluronic acid','sodium hyaluronate'],title:'Гиалуроновая кислота',desc:'Увлажняющий компонент, который связывает воду и помогает поддерживать ощущение увлажнённости.',tag:'Увлажнение'},
  {names:['niacinamide'],title:'Ниацинамид',desc:'Форма витамина B3. Используется в уходе для поддержки кожного барьера и выравнивания внешнего вида тона.',tag:'Уход за барьером'},
  {names:['panthenol'],title:'Пантенол',desc:'Провитамин B5, часто добавляется в средства для смягчения и поддержания комфорта кожи.',tag:'Смягчение'},
  {names:['ceramide'],title:'Церамиды',desc:'Липиды, похожие на компоненты защитного барьера кожи; помогают уменьшать потерю влаги.',tag:'Барьер кожи'},
  {names:['salicylic acid'],title:'Салициловая кислота',desc:'BHA-компонент, применяемый в косметике для отшелушивания. Чувствительная кожа может реагировать на него.',tag:'Отшелушивание'},
  {names:['lactic acid'],title:'Молочная кислота',desc:'AHA-кислота, используемая для отшелушивания и в некоторых формулах — для увлажнения.',tag:'AHA-кислота'},
  {names:['parfum','fragrance'],title:'Отдушка',desc:'Компонент для аромата. У некоторых людей ароматические компоненты могут вызывать чувствительность.',tag:'Ароматизатор'},
  {names:['tocopherol'],title:'Токоферол (витамин E)',desc:'Антиоксидант, который используют для защиты формулы и ухода за кожей.',tag:'Антиоксидант'},
  {names:['zinc oxide'],title:'Оксид цинка',desc:'Минеральный УФ-фильтр, также используется в защитных и успокаивающих формулах.',tag:'Минеральный фильтр'},
  {names:['titanium dioxide'],title:'Диоксид титана',desc:'Минеральный пигмент и УФ-фильтр в косметических формулах.',tag:'Минеральный фильтр'},
  {names:['dimethicone'],title:'Диметикон',desc:'Силиконовый компонент, который смягчает кожу и помогает создать гладкое скольжение.',tag:'Смягчение'},
  {names:['alcohol denat','denatured alcohol'],title:'Alcohol denat.',desc:'Денатурированный спирт. Его роль зависит от формулы и концентрации; у некоторых людей может усиливать сухость или раздражение.',tag:'Особенности формулы'},
  {names:['shea butter','butyrospermum parkii'],title:'Масло ши',desc:'Смягчающий растительный компонент, богатый липидами.',tag:'Смягчение'}
];
function splitIngredients(text){
  return text.replace(/\n/g,',').split(/[,;•]+/).map(s=>s.trim()).filter(s=>s.length>1);
}
analyzeBtn.addEventListener('click',()=>{
  const parts=splitIngredients(ingredientsText.value);
  if(!parts.length){alert('Добавь или распознай текст состава.');return;}
  const lower=ingredientsText.value.toLowerCase();
  const found=glossary.filter(item=>item.names.some(n=>lower.includes(n)));
  analysisResults.innerHTML='';
  if(found.length){
    found.forEach(item=>{
      const el=document.createElement('div');el.className='ingredient';
      const tag=document.createElement('span');tag.className='tag';tag.textContent=item.tag;
      const title=document.createElement('strong');title.textContent=item.title;
      const desc=document.createElement('p');desc.textContent=item.desc;
      el.append(tag,title,desc);analysisResults.append(el);
    });
  }else{
    const p=document.createElement('p');p.className='muted';p.textContent='Пока не удалось найти знакомые компоненты в небольшом встроенном словаре. Проверь написание или дополни список ингредиентов вручную.';analysisResults.append(p);
  }
  const note=document.createElement('p');note.className='muted small';note.style.marginTop='12px';
  note.textContent='Распознано фрагментов текста: '+parts.length+'. Словарь пока небольшой, поэтому это не полный анализ состава.';
  analysisResults.append(note);
  analysisSection.classList.remove('hidden');
});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
