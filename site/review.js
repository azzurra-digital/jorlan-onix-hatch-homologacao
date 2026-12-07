if(!new URL(location.href).searchParams.has("mapa")){const u=new URL(location.href);u.searchParams.set("mapa","isometrico");history.replaceState(history.state,"",u)}
const previewJson=document.getElementById('jorlan-veiculos-data');const previewData=JSON.parse(previewJson.textContent);previewData.base=new URL('./',location.href).href;previewJson.textContent=JSON.stringify(previewData);
(()=>{function block(e){e.preventDefault();e.stopImmediatePropagation()}
document.addEventListener('submit',e=>{if(e.target.matches('.jc-form,.jc-wa-contact-form'))e.preventDefault();else block(e)},true);
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||!/^(https?:|mailto:|tel:)/i.test(a.getAttribute('href')))return;const url=new URL(a.href);if(a.matches('dialog.jc-whatsapp[open] .jc-wa-actions a.jc-green')&&url.origin==='https://wa.me'&&url.pathname==='/'+previewData.phone)return;block(e)},true)})();
