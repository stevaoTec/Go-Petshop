const $ = (selector) => document.querySelector(selector);
const labels = {garrafa:"Garrafa térmica GO PETS",bolsa:"Ecobag passeadora GO PETS",caneca:"Caneca GO PETS",bandana:"Bandana GO PETS",pote:"Pote pet GO PETS",coleira:"Coleira e guia GO PETS",brinquedo:"Brinquedo de corda GO PETS",tapete:"Tapete de alimentação GO PETS","porta-petiscos":"Porta-petiscos GO PETS",tag:"Plaquinha GO PETS",camiseta:"Camiseta GO PETS",bone:"Boné GO PETS","duo-camiseta":"Camiseta Duo Travesso","gato-cosmico":"Moletom Gato Cósmico","adesivos-turma":"Kit de adesivos Turma Travessa","capinha-gato":"Capinha Gato Sorridente","ecobag-duo":"Ecobag Clube Travesso","bandana-travessura":"Bandana Pet Modo Travessura","pins-bigodes":"Pins metálicos Patas & Bigodes","poster-orbita":"Pôster Gatos Fora de Órbita","chaveiros-duo":"Chaveiro pelúcia Duo Bagunceiro","comedouro-duplo":"Estação Duo Alimentação GO PETS","garrafa-pingo":"Garrafa Pingo de Passeio GO PETS","caderneta-pet":"Caderneta Meu Pet GO PETS","bola-puxa-puxa":"Bola Puxa-Puxa GO PETS","caixa-boas-vindas":"Caixa Boas-vindas GO PETS","mochila-pet":"Mochila Trilha de Patas GO PETS","capa-banco-carro":"Capa Carona Feliz GO PETS","capa-chuva":"Capa de Chuva Chuva de Patas GO PETS","peitoral-neon":"Peitoral Noite Neon GO PETS","botinhas-pet":"Botinhas Patas de Chuva GO PETS","arranhador-modular":"Arranhador Casa em Camadas GO PETS","rede-janela":"Rede Janela VIP GO PETS","manta-reversivel":"Manta Dois Mundos GO PETS","tapete-lamber":"Tapete Flor de Petisco GO PETS","jardim-farejador":"Jardim Farejador GO PETS","tunel-loop":"Túnel Loop Felino GO PETS","toca-campestre":"Toca Acampamento GO PETS","necessaire-cuidados":"Estojo de Cuidados de Aventura GO PETS","cesto-brinquedos":"Cesto Desarruma Tudo GO PETS","luminaria-patinha":"Luz de Patinha GO PETS","deskmat-ronrom":"Desk Mat Ronrom Cósmico GO PETS","jaqueta-varsity":"Jaqueta Varsity GO PETS","meias-patadas":"Meias Passos Travessos GO PETS","capa-notebook":"Capa Botânica para Notebook GO PETS","cabide-casinha":"Casinha Deixa a Guia Aqui GO PETS"};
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

const products=[...document.querySelectorAll(".store-product")];
const dropCollection=$("#colecao-travessa");
const routineCollection=$("#colecao-rotina");
const atelierCollection=$("#colecao-atelier");
const searchInput=$("#catalog-search"), resultCount=$("#catalog-result-count"), emptyState=$("#catalog-empty"), filterButtons=[...document.querySelectorAll("[data-filter]")];
let activeFilter="todos";
const normalizeText=value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR");
function filterCatalog(){
  const query=normalizeText((searchInput.value||"").trim());
  let visible=0;
  products.forEach(card=>{
    const matchesCategory=activeFilter==="todos"||card.dataset.category.split(" ").includes(activeFilter);
    const matchesQuery=!query||normalizeText(`${card.dataset.search} ${card.querySelector("h3").textContent}`).includes(query);
    const show=matchesCategory&&matchesQuery;
    card.hidden=!show;
    if(show)visible+=1;
  });
  if(dropCollection)dropCollection.hidden=!products.some(card=>dropCollection.contains(card)&&!card.hidden);
  if(routineCollection)routineCollection.hidden=!products.some(card=>routineCollection.contains(card)&&!card.hidden);
  if(atelierCollection)atelierCollection.hidden=!products.some(card=>atelierCollection.contains(card)&&!card.hidden);
  resultCount.textContent=`${visible} ${visible===1?"ideia encontrada":"ideias encontradas"}`;
  emptyState.hidden=visible!==0;
}
filterButtons.forEach(button=>button.addEventListener("click",()=>{
  activeFilter=button.dataset.filter;
  filterButtons.forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
  filterCatalog();
}));
searchInput.addEventListener("input",filterCatalog);
document.addEventListener("keydown",event=>{
  if(event.key==="/"&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
    event.preventDefault();searchInput.focus();
  }
});
filterCatalog();
