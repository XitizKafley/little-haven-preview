
const money=n=>'\u20b9'+Number(n).toLocaleString('en-IN');
const itemsEl=document.getElementById('items');
if(itemsEl){
  const data=JSON.parse(document.getElementById('items-data').textContent);
  const qty=new Map();let cat='All';
  const tabs=document.getElementById('tabs'),search=document.getElementById('search'),
        nights=document.getElementById('nights'),totalEl=document.getElementById('total'),
        wa=document.getElementById('wa-enquiry'),biz=itemsEl.dataset.business,
        waNum=itemsEl.dataset.whatsapp;
  [...new Set(['All',...data.map(i=>i.category)])].forEach(c=>{
    const b=document.createElement('button');b.className='btn tab';b.textContent=c;
    b.setAttribute('aria-pressed',c==='All');
    b.onclick=()=>{cat=c;tabs.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-pressed',t===b));render()};
    tabs.appendChild(b)});
  function render(){
    const q=(search.value||'').toLowerCase();itemsEl.innerHTML='';
    data.filter(i=>(cat==='All'||i.category===cat)&&(i.name+' '+i.desc).toLowerCase().includes(q))
    .forEach(i=>{const card=document.createElement('article');
      const n=qty.get(i.name)||0;card.className='card room-card'+(n?' selected':'');
      card.innerHTML=`<span class="pill"></span><h3></h3><p class="muted"></p>
        <p class="price">${money(i.price)} <small>/ ${i.unit}</small></p>
        <div class="qty"><button aria-label="Remove one ${i.name}">\u2212</button><strong aria-live="polite">${n}</strong>
        <button aria-label="Add one ${i.name}">+</button></div>`;
      card.querySelector('.pill').textContent=i.category;
      card.querySelector('h3').textContent=i.name;
      card.querySelector('.muted').textContent=i.desc||'Sample price, owner confirms.';
      const[minus,plus]=card.querySelectorAll('button');
      minus.onclick=()=>{qty.set(i.name,Math.max(0,n-1));render()};
      plus.onclick=()=>{qty.set(i.name,n+1);render()};
      itemsEl.appendChild(card)});
    update()}
  function update(){
    const stay=nights?Math.max(1,Number(nights.value)||1):1;let total=0;const lines=[];
    data.forEach(i=>{const n=qty.get(i.name)||0;if(!n)return;
      const mult=i.unit==='night'?stay:1;total+=i.price*n*mult;
      lines.push(`${i.name} x ${n}${i.unit==='night'?` x ${stay} night(s)`:''} = ${money(i.price*n*mult)}`)});
    totalEl.textContent=lines.length?`Sample total: ${money(total)}`:'Pick items to see a sample total';
    const msg=lines.length?`Hi ${biz}, I saw your preview.\n${lines.join('\n')}\nSample total: ${money(total)}. Please confirm real price and availability.`
                          :`Hi ${biz}, I saw your preview and want details.`;
    wa.href=`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`}
  search.oninput=render;if(nights)nights.oninput=update;
  document.getElementById('clear').onclick=()=>{qty.clear();render()};
  render();
}
const form=document.getElementById('book-form');
if(form){
  const params=new URLSearchParams(location.search);
  if(params.get('offer'))form.elements.note.value='Offer: '+params.get('offer');
  form.addEventListener('submit',e=>{e.preventDefault();
    const f=new FormData(form);
    const msg=`Hi ${form.dataset.business}, enquiry from your preview.\nName: ${f.get('name')}\nDate: ${f.get('date')||'flexible'}\nPeople/quantity: ${f.get('people')||'-'}\nNote: ${f.get('note')||'-'}`;
    location.href=`https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(msg)}`});
}
const dlg=document.getElementById('lightbox');
if(dlg){document.querySelectorAll('figure img').forEach(img=>img.onclick=()=>{
  dlg.querySelector('img').src=img.src;dlg.querySelector('img').alt=img.alt;dlg.showModal()});
  dlg.querySelector('button').onclick=()=>dlg.close()}
// Gentle reveal, fully off for reduced-motion users.
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealEls=document.querySelectorAll('.reveal');
if(reduced||!('IntersectionObserver' in window)){revealEls.forEach(el=>el.classList.add('in'))}
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  revealEls.forEach(el=>io.observe(el))}
// Book form: earliest sensible date is today.
const dateInput=document.querySelector('input[type="date"]');
if(dateInput)dateInput.min=new Date().toISOString().slice(0,10);
