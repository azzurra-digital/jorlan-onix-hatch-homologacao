if(!new URL(location.href).searchParams.has("mapa")){const u=new URL(location.href);u.searchParams.set("mapa","isometrico");history.replaceState(history.state,"",u)}
const previewJson=document.getElementById('jorlan-veiculos-data');const previewData=JSON.parse(previewJson.textContent);previewData.base=new URL('./',location.href).href;previewJson.textContent=JSON.stringify(previewData);
(()=>{function block(e){e.preventDefault();e.stopImmediatePropagation()}
document.addEventListener('submit',e=>{if(e.target.matches('.jc-form'))e.preventDefault();else block(e)},true);
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&/^(https?:|mailto:|tel:)/i.test(a.getAttribute('href')))block(e)},true)})();
