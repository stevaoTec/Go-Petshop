const $ = (selector) => document.querySelector(selector);
const labels = {garrafa:"Garrafa de passeio",bolsa:"Bolsa passeadora",caneca:"Caneca GO PETS",bandana:"Bandana pet",pote:"Pote para passeio",coleira:"Coleira e guia"};
const storageKey="go-pets-lista-interesse-v1";
function restoreChosen(){try{const saved=JSON.parse(localStorage.getItem(storageKey)||"{}");return new Map(Object.entries(saved).filter(([id,q])=>Object.hasOwn(labels,id)&&Number.isInteger(q)&&q>0));}catch{return new Map();}}
const chosen = restoreChosen();
const count = $("#selection-count"), list = $("#selection-items"), empty = $("#selection-empty"), message = $("#selection-message"), dialog = $("#selection-dialog"), toast = $(".store-toast");
function currentMessage(){return `Olá, GO PETS! Tenho interesse nestes itens:\n${[...chosen].map(([id,n])=>`- ${labels[id]}${n>1?` (quantidade: ${n})`:""}`).join("\n")}\n\nVocê pode me informar valores e disponibilidade?`;}
function render(){const rows=[...chosen];count.textContent=rows.reduce((n,[,q])=>n+q,0);empty.hidden=rows.length>0;list.innerHTML=rows.map(([id,q])=>`<li><span>${labels[id]} · ${q}</span><button type="button" data-remove="${id}" aria-label="Remover ${labels[id]}">−</button></li>`).join("");message.hidden=!rows.length;message.value=rows.length?currentMessage():"";$("#copy-selection").disabled=!rows.length;$("#share-selection").disabled=!rows.length;try{if(rows.length)localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(rows)));else localStorage.removeItem(storageKey);}catch{}}
let toastTimer;
function notify(text){toast.textContent=text;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2500);}
document.querySelectorAll("[data-add-product]").forEach(button=>button.addEventListener("click",()=>{const id=button.dataset.addProduct;chosen.set(id,(chosen.get(id)||0)+1);render();notify(`${labels[id]} entrou na sua lista.`)}));
list.addEventListener("click",event=>{const button=event.target.closest("[data-remove]");if(!button)return;const id=button.dataset.remove,n=(chosen.get(id)||0)-1;if(n>0)chosen.set(id,n);else chosen.delete(id);render();});
$("#open-selection").addEventListener("click",()=>{render();dialog.showModal();});
$("#close-selection").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
$("#copy-selection").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(currentMessage());notify("Lista copiada. Agora é só compartilhar com a GO PETS.");}catch{message.hidden=false;message.focus();message.select();notify("Resumo selecionado para copiar.");}});
$("#share-selection").addEventListener("click",async()=>{if(navigator.share){try{await navigator.share({title:"Lista da lojinha GO PETS",text:currentMessage()});}catch(error){if(error.name!=="AbortError")notify("Você pode copiar a lista e enviar à equipe.");}}else{try{await navigator.clipboard.writeText(currentMessage());notify("Lista copiada. Agora é só compartilhar com a GO PETS.");}catch{message.hidden=false;message.focus();message.select();notify("Resumo selecionado para copiar.");}}});
const menuButton=$(".menu-toggle"), mobileMenu=$(".mobile-menu");
function closeMenu(){menuButton.setAttribute("aria-expanded","false");mobileMenu.classList.remove("open");mobileMenu.setAttribute("aria-hidden","true");}
menuButton.addEventListener("click",()=>{const opened=menuButton.getAttribute("aria-expanded")!=="true";menuButton.setAttribute("aria-expanded",String(opened));mobileMenu.classList.toggle("open",opened);mobileMenu.setAttribute("aria-hidden",String(!opened));});
mobileMenu.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));

render();
