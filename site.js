(() => {
'use strict';
const $ = (q, scope = document) => scope.querySelector(q);
const all = (q, scope = document) => [...scope.querySelectorAll(q)];
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const instagram = 'https://www.instagram.com/steelseriesdoors/?hl=ru';
const models = [
  {name:'Ритм', kind:'Для частного дома', finish:'Графит', detail:'Вертикальный рельеф', fixture:'Чёрная ручка на планке',
   text:'Узкие рёбра ловят свет от уличного фонаря. На их фоне выделяются гладкая полоса и матовая чёрная ручка.',
   blurb:'Тонкие вертикальные линии на графитовом полотне меняют оттенок при повороте.'},
  {name:'Контур', kind:'Для квартиры', finish:'Тёмный металл', detail:'Пять вставок', fixture:'Белая панель с зеркалом',
   text:'Снаружи — тёмная фактурная поверхность с пятью металлическими линиями. Внутри — белая панель с высоким зеркалом.',
   blurb:'Поверните дверь, чтобы увидеть белую панель с зеркалом со стороны прихожей.'}
];
const images = ['rhythm','contour','mirror'];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const header = $('header'), burger = $('.burger'), menu = $('#mobile-menu'), hero = $('.hero');
function showMenu(open) {
  menu.hidden = !open;
  burger.setAttribute('aria-expanded',String(open));
  burger.innerHTML = icon(open?'cross':'menu');
  header.classList.toggle('menu-open',open);
}
burger.addEventListener('click', () => showMenu(menu.hidden));
document.addEventListener('click', e => {
  if(!menu.hidden && (!e.composedPath().includes(header) || e.target.closest('a'))) showMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && !menu.hidden) {showMenu(false);burger.focus()}
});
function pinHeader() {
  header.classList.toggle('pinned',window.scrollY > hero.offsetHeight-76);
}
addEventListener('scroll',pinHeader,{passive:true});
addEventListener('resize',()=>{if(innerWidth>940)showMenu(false);pinHeader()});
pinHeader();
if(!reduced.matches && 'IntersectionObserver' in window) {
  const appear = new IntersectionObserver(entries => entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.remove('wait');appear.unobserve(e.target)}
  }),{rootMargin:'0px 0px -4% 0px'});
  all('.reveal').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight){el.classList.add('wait');appear.observe(el)}
  });
}
// Gallery has no automatic timer, so visitors can study a finish.
let scene = 0;
const shots = all('.scene'), previews = all('.preview');
function changeScene(next){
  scene = (next + shots.length) % shots.length;
  shots.forEach((shot,i)=>{
    shot.classList.toggle('current',i===scene);
    previews[i].setAttribute('aria-pressed',String(i===scene));
  });
  $('.progress span').textContent = '0'+(scene+1);
  $('.progress i').style.transform = 'translateX('+(scene*100)+'%)';
  $('#announcement').textContent = previews[scene].getAttribute('aria-label');
  const label = models[scene?1:0].name;
  $('.spot-name').textContent = label;
  $('.spot').setAttribute('aria-label','Подробнее о модели '+label);
  hero.dataset.scene=scene;
}
$('#previous').onclick=()=>changeScene(scene-1);
$('#following').onclick=()=>changeScene(scene+1);
previews.forEach((b,i)=>b.onclick=()=>changeScene(i));
hero.addEventListener('keydown',e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();
    changeScene(scene+(e.key==='ArrowRight'?1:-1));
    if(e.target.closest('.preview'))previews[scene].focus({preventScroll:true});
  }
});
let start;
hero.addEventListener('touchstart',e=>{
  start=e.touches.length===1?e.touches[0]:null;
},{passive:true});
hero.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX;
  if(Math.abs(dx)>52 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)*1.5) changeScene(scene+(dx<0?1:-1));
  start=null;
},{passive:true});
// Product, selection and request dialogs.
const popup=$('#popup'), inside=$('#inside');
$('.close').onclick=()=>popup.close();
popup.addEventListener('click',e=>{
  if(e.target!==popup)return;
  const r=popup.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close();
});
function show(content,wide=false){
  popup.classList.toggle('wide',wide);
  inside.innerHTML=content;
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
function details(index,insideView=false,fromQuiz=false){
  const m=models[index], photo=index && insideView?2:index;
  const row=(key,value)=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>';
  show(`<div class="popup-photo"><img src="assets/${images[photo]}.webp" alt="${previews[photo].getAttribute('aria-label')}"></div>
    <div class="popup-copy">
      <p class="kicker">${m.kind}</p><h2 id="popup-title">${m.name}</h2>
      <p>${m.text}</p>
      <dl>${row('Снаружи',m.finish)}${row('Рисунок',m.detail)}${row(index?'Изнутри':'Фурнитура',m.fixture)}</dl>
      ${index?'<button class="text-link side">Показать '+(insideView?'снаружи':'изнутри')+'</button>':''}
      <div class="popup-actions">
        <button class="pill primary inquiry">Узнать цену</button>
        <button class="pill outline model-view">${icon('cube')}Смотреть в 3D</button>
      </div>
      ${fromQuiz?'<button type="button" class="text-link again">Повторить подбор</button>':''}
    </div>`,true);
  $('.inquiry').onclick=()=>order(index,true,insideView);
  $('.model-view').onclick=()=>{popup.close();choose(index,insideView);location.hash='studio';$('#studio').scrollIntoView();};
  if(index) $('.side').onclick=()=>details(index,!insideView,fromQuiz);
  if(fromQuiz) $('.again').onclick=pick;
}
function pick(){
  show(`<div class="popup-copy">
    <p class="kicker">Подбор модели</p>
    <h2 id="popup-title">Куда нужна дверь?</h2>
    <div class="choice">
      <button class="option">${icon('door')}<span>В частный дом<small>Для входа с улицы</small></span></button>
      <button class="option">${icon('grid')}<span>В квартиру<small>Для входа из подъезда</small></span></button>
    </div>
  </div>`);
  all('.option').forEach((b,i)=>b.onclick=()=>details(i,false,true));
}
function order(index,back=false,insideView=false){
  const m=models[index];
  show(`<div class="popup-copy">
    <p class="kicker">Узнать цену</p><h2 id="popup-title">Модель «${m.name}»</h2>
    <p>Добавьте город и размеры проёма, если они известны. Скопируйте текст и отправьте его в сообщения @steelseriesdoors.</p>
    <label for="request">Ваше сообщение</label>
    <textarea rows="4" id="request">Здравствуйте! Меня интересует входная дверь SteelSeries «${m.name}» ${m.kind.toLowerCase()}. Подскажите, пожалуйста, стоимость и сроки изготовления.</textarea>
    <div class="popup-actions"><button class="pill outline copy">${icon('copy')}Скопировать</button>
    <a class="pill primary" href="${instagram}" target="_blank" rel="noopener noreferrer">${icon('inst')}В Instagram</a></div>
    <span class="order-status" role="status"></span>
    ${back?'<button class="text-link back">К модели</button>':''}
  </div>`);
  const field=$('#request'),copy=$('.copy'),status=$('.order-status');
  if(back) $('.back').onclick=()=>details(index,insideView);
  field.addEventListener('input',()=>{
    status.textContent='';copy.innerHTML=icon('copy')+'Скопировать';
    copy.disabled=!field.value.trim();
  });
  copy.onclick=async()=>{
    let done=false;
    try {await navigator.clipboard.writeText(field.value);done=true}
    catch {
      field.select();
      try {done=document.execCommand('copy')} catch {}
    }
    if(done)copy.innerHTML=icon('tick')+'Скопировано';
    status.textContent=done?'Текст скопирован. Вставьте его в чат в Instagram.':'Текст выделен. Скопируйте его через меню браузера.';
  };
}
all('[data-details]').forEach(b=>b.onclick=()=>details(+b.dataset.details));
$('.spot').onclick=()=>details(scene?1:0,scene===2);
$('[data-quiz]').onclick=pick;
// Load the 3D engine only near the viewer.
let selected=0,reverse=false,viewer,loading=false;
const stage=$('#view');
function openLabel(isOpen) {
  const b=$('[data-control=open]');
  b.setAttribute('aria-pressed',String(isOpen));
  $('span',b).textContent=isOpen?'Закрыть дверь':'Открыть дверь';
}
function choose(index,flip=false){
  selected=index;reverse=flip;
  all('[data-choose]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  $('.scene-blurb h3').textContent=models[index].name;
  $('.scene-blurb p').textContent=models[index].blurb;
  openLabel(false);
  if(viewer)viewer.setModel(index,reverse);
  else load3d();
}
function load3d(){
  if(loading)return;
  loading=true;
  const start=()=>{
    try {viewer=window.SteelViewer(stage,openLabel,reduced)}
    catch {viewer=cssViewer(stage,openLabel)}
    viewer.setModel(selected,reverse);
  };
  if(window.SteelViewer)start();
  else {
    const script=document.createElement('script');
    script.src='viewer.js';script.onload=start;script.onerror=start;
    document.body.append(script);
  }
}
all('[data-choose]').forEach((b,i)=>b.onclick=()=>choose(i));
$('.viewHero').onclick=()=>choose(scene?1:0,scene===2);
$('.ask').onclick=()=>order(selected);
all('[data-control]').forEach(b=>b.onclick=()=>viewer?.control(b.dataset.control));
stage.addEventListener('keydown',e=>{
  const command={ArrowLeft:'left',ArrowRight:'right','+':'in','=':'in','-':'out',Enter:'open',Home:'reset'}[e.key];
  if(command){e.preventDefault();viewer?.control(command)}
});
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){load3d();io.disconnect()}
  },{rootMargin:'480px'});
  io.observe(stage);
}else load3d();
function cssViewer(el,setOpen){
  el.innerHTML='<div class="css-object"><div class="css-panel"><div class="front"></div><div class="reverse"></div></div></div>';
  const obj=$('.css-object'),panel=$('.css-panel');
  let yaw,zoom,opened,model,pointer;
  const draw=()=>{
    obj.style.transform='rotateY('+yaw+'deg) scale('+zoom+')';
    panel.style.transform='rotateY('+(opened?(model?74:-74):0)+'deg)';
    setOpen(opened);
  };
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pointer=e.clientX};
  el.onpointermove=e=>{if(pointer!=null){yaw+=(e.clientX-pointer)*.75;pointer=e.clientX;draw()}};
  el.onlostpointercapture=()=>pointer=null;
  return {
    setModel(i,back){model=i;obj.classList.toggle('second',!!i);zoom=1;yaw=back?185:10;opened=false;draw()},
    control(key){
      if(key==='flip')yaw+=180;
      if(key==='open')opened=!opened;
      if(key==='in'||key==='out')zoom=Math.min(1.75,Math.max(.72,zoom+(key==='in'?.18:-.18)));
      if(key==='left'||key==='right')yaw+=key==='left'?-20:20;
      if(key==='reset'){yaw=10;zoom=1;opened=false}
      draw();
    }
  };
}
})();

