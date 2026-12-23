const form=document.querySelector("#editor"), items=document.querySelector("#items"), preview=document.querySelector("#preview");
const key="waz-invoice-v1";let docs=[],active=null,timer,logo="",logoRequest=0,logoPending=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=c=>new Intl.NumberFormat("en-MW",{minimumFractionDigits:2,maximumFractionDigits:2}).format(c/100);
const dateText=s=>s?new Date(s+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"—";
function notice(text){document.querySelector("#status").textContent=text;clearTimeout(timer);timer=setTimeout(()=>document.querySelector("#status").textContent="",6000)}
function fresh(){const now=new Date(),due=new Date(now);due.setDate(due.getDate()+14);const local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");return {type:"Invoice",number:"INV-"+local(now).replaceAll("-","")+"-"+String(Date.now()).slice(-4),date:local(now),due:local(due),business:"",contact:"",location:"",customer:"",customerContact:"",discount:0,tax:0,payment:"",notes:"Thank you for your business.",items:[{description:"",qty:1,rate:0}]}}
function row(item){const div=document.createElement("div");div.className="item";div.innerHTML='<label>Description<input class="description" maxlength="500" placeholder="e.g. Website design" required></label><div class="item-details"><label>Quantity<input class="qty" inputmode="decimal" type="number" min="0.01" max="1000000" step="0.01" required></label><label>Rate (MWK)<input class="rate" inputmode="decimal" type="number" min="0" max="1000000000" step="0.01" required></label><button type="button" class="remove" aria-label="Remove item">×</button></div>';for(const k of ["description","qty","rate"])div.querySelector("."+k).value=item[k];div.querySelector("button").onclick=()=>{if(items.children.length===1)return notice("Keep at least one item.");div.remove();render()};items.append(div)}
function load(doc){logoRequest++;logoPending=false;setLogo(doc.logo||"");document.querySelector("#logo-upload").value="";showView("edit");for(const [k,v] of Object.entries(doc))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v;items.replaceChildren();doc.items.forEach(row);render()}
function read(){const doc=Object.fromEntries(new FormData(form));doc.logo=logo;doc.items=[...items.children].map(r=>({description:r.querySelector(".description").value,qty:r.querySelector(".qty").value,rate:r.querySelector(".rate").value}));return doc}
function render(){const d=read();if(!InvoiceCore.valid(d)){preview.innerHTML='<p>Complete valid dates, quantities and amounts to see your document.</p>';return}const t=InvoiceCore.calculate(d);preview.innerHTML=`<div class="doc-head"><div>${d.logo?`<img class="business-logo" src="${esc(d.logo)}" alt="${esc(d.business||"Business")} logo">`:'<div class="doc-logo">WAZ</div>'}<div class="doc-business">${esc(d.business||"Your business name")}</div><div class="muted">${esc(d.contact)}</div><div class="muted">${esc(d.location)}</div></div><div class="doc-title"><h2>${esc(d.type)}</h2><div class="muted"># ${esc(d.number)}</div></div></div><div class="doc-meta"><div><div class="small-label">${d.type==="Invoice"?"Bill to":"Prepared for"}</div><p><strong>${esc(d.customer||"Customer name")}</strong><br>${esc(d.customerContact)}</p></div><div class="right"><p><span class="muted">Issued</span> &nbsp; ${dateText(d.date)}<br><span class="muted">${d.type==="Invoice"?"Due":"Valid until"}</span> &nbsp; ${dateText(d.due)}</p></div></div><table><thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>${d.items.map((i,n)=>`<tr><td>${esc(i.description||"Item description")}</td><td data-label="Quantity">${esc(i.qty)}</td><td data-label="Rate (MWK)">${fmt(Math.round(i.rate*100))}</td><td data-label="Amount (MWK)">${fmt(t.lines[n])}</td></tr>`).join("")}</tbody></table><div class="totals"><div class="total-row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div><div class="total-row"><span>Discount</span><span>− ${fmt(t.discount)}</span></div><div class="total-row"><span>Tax (${esc(d.tax||0)}%)</span><span>${fmt(t.tax)}</span></div><div class="total-row grand"><span>Total</span><span>MK ${fmt(t.total)}</span></div><div class="right muted">All amounts in MWK</div></div><div class="doc-bottom">${d.payment?'<div class="small-label">Payment details</div><p class="preserve">'+esc(d.payment)+'</p>':""}${d.notes?'<div class="small-label">Notes</div><p class="preserve">'+esc(d.notes)+'</p>':""}</div><div class="doc-foot">Created with WAZ Invoice · By Wazingwa</div>`}
function persist(next=docs){try{localStorage.setItem(key,JSON.stringify(next));return true}catch{return notice("Unable to save in this browser. Download a backup to keep your work."),false}}
function list(){const box=document.querySelector("#draft-list");box.replaceChildren();if(!docs.length){box.innerHTML='<p class="hint">Your saved documents will appear here.</p>';return}docs.forEach(d=>{const div=document.createElement("div");div.className="draft";const open=document.createElement("button");open.type="button";open.textContent=d.number+" · "+(d.customer||"Unnamed customer");const small=document.createElement("small");small.textContent=d.type+" · MK "+fmt(InvoiceCore.calculate(d).total);open.append(small);open.onclick=()=>{active=d.id;load(d);showView("edit",true);notice("Draft opened.")};const del=document.createElement("button");del.type="button";del.textContent="Delete";del.onclick=()=>{if(!confirm("Delete "+d.number+" from this browser?"))return;const next=docs.filter(x=>x.id!==d.id);if(!persist(next))return;docs=next;if(active===d.id)active=null;list()};div.append(open,del);box.append(div)})}
form.addEventListener("input",render);form.addEventListener("change",render);
document.querySelector("#add").onclick=()=>{if(items.children.length>=100)return notice("Maximum 100 items per document.");row({description:"",qty:1,rate:0});render();items.lastChild.querySelector("input").focus()};
document.querySelector("#save").onclick=()=>{if(logoPending)return notice("Wait for your logo to finish loading.");if(!form.reportValidity())return;const d=read();if(!InvoiceCore.valid(d))return notice("Check the document values.");if(!active&&docs.length>=100)return notice("Download a backup and delete an old draft first (100 draft limit).");const id=active||crypto.randomUUID();const entry={...d,id};const next=[entry,...docs.filter(x=>x.id!==id)];if(!persist(next))return;docs=next;active=id;notice("Draft saved on this device.");list()};
form.onsubmit=e=>{e.preventDefault();if(logoPending)return notice("Wait for your logo to finish loading.");const d=read();if(!InvoiceCore.valid(d))return notice("Check the document values.");const old=document.title;document.title=d.type+"-"+d.number;window.print();document.title=old};
document.querySelector("#share").onclick=()=>{if(logoPending)return notice("Wait for your logo to finish loading.");if(!form.reportValidity())return;const d=read();if(!InvoiceCore.valid(d))return notice("Check the document values.");const t=InvoiceCore.calculate(d);const summary=d.type+" "+d.number+"\nFrom: "+d.business+"\nTo: "+d.customer+"\nTotal: MWK "+fmt(t.total)+"\n"+(d.type==="Invoice"?"Due: ":"Valid until: ")+dateText(d.due)+(d.payment?"\n\n"+d.payment:"");window.open("https://wa.me/?text="+encodeURIComponent(summary),"_blank","noopener,noreferrer")};
document.querySelector("#new").onclick=()=>{if(!confirm("Start a new document? Save your current draft first if needed."))return;active=null;load(fresh());showView("edit",true);notice("New document ready.")};
document.querySelector("#backup").onclick=()=>{if(logoPending)return notice("Wait for your logo to finish loading.");const current=read();if(!InvoiceCore.valid(current))return notice("Fix invalid values before backing up.");const backup={version:1,documents:docs,current};const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="waz-invoice-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice("Backup downloaded, including your current document.")};
document.querySelector("#restore").onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>24000000)throw Error();const data=JSON.parse(await file.text());if(data.version!==1||!Array.isArray(data.documents)||data.documents.length>100||!data.documents.every(InvoiceCore.valid)||!InvoiceCore.valid(data.current))throw Error();if(!confirm("Replace saved drafts with this backup? Download your existing backup first if needed."))return;const next=data.documents.map(d=>({...d,id:crypto.randomUUID()}));if(!persist(next))return;docs=next;active=null;list();load(data.current);showView("edit",true);notice("Backup restored.")}catch{notice("That is not a valid WAZ Invoice backup.")}finally{e.target.value=""}};
try{const saved=JSON.parse(localStorage.getItem(key)||"[]");if(!Array.isArray(saved)||saved.length>100||!saved.every(InvoiceCore.valid))throw Error();docs=saved.map(d=>({...d,id:typeof d.id==="string"?d.id:crypto.randomUUID()}))}catch{notice("Saved drafts could not be read. Restore a backup if available.")}
function setLogo(value){
  logo=value;
  const image=document.querySelector("#logo-image");
  if(value)image.src=value;else image.removeAttribute("src");
  document.querySelector("#logo-thumbnail").hidden=!value;
  document.querySelector("#logo-remove").hidden=!value;
}
function showView(view,scroll=false){
  document.querySelector(".workspace").dataset.view=view;
  document.querySelector("#view-edit").setAttribute("aria-pressed",String(view==="edit"));
  document.querySelector("#view-preview").setAttribute("aria-pressed",String(view==="preview"));
  if(scroll&&matchMedia("(max-width:700px)").matches)document.querySelector(".mobile-views").scrollIntoView({block:"start"});
}
document.querySelector("#view-edit").onclick=()=>showView("edit",true);
document.querySelector("#view-preview").onclick=()=>showView("preview",true);
async function prepareLogo(file){
  if(!["image/png","image/jpeg","image/webp"].includes(file.type))throw Error("Choose a PNG, JPG or WebP image.");
  if(file.size>5*1024*1024)throw Error("Choose a logo smaller than 5 MB.");
  const url=URL.createObjectURL(file),image=new Image();
  try{
    await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error("That image could not be opened. Try another PNG, JPG or WebP."));image.src=url});
    if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>50000000)throw Error("This image is too large. Choose a smaller logo.");
    let scale=Math.min(1,640/image.naturalWidth,320/image.naturalHeight);
    const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
    if(!ctx)throw Error("Your browser could not prepare this image.");
    for(let attempt=0;attempt<6;attempt++){
      canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      let result=canvas.toDataURL("image/png");
      if(result.length>90000)result=canvas.toDataURL("image/webp",0.85);
      if(InvoiceCore.validLogo(result))return result;
      scale*=0.7;
    }
    throw Error("Choose a simpler or smaller logo image.");
  }finally{URL.revokeObjectURL(url)}
}
document.querySelector("#logo-upload").onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const request=++logoRequest;logoPending=true;notice("Preparing your logo...");
  try{
    const result=await prepareLogo(file);
    if(request!==logoRequest)return;
    setLogo(result);render();notice("Logo added. Save your draft to keep it.");
  }catch(error){if(request===logoRequest)notice(error.message||"Unable to open this logo.")}
  finally{if(request===logoRequest){logoPending=false;e.target.value=""}}
};
document.querySelector("#logo-remove").onclick=()=>{logoRequest++;logoPending=false;setLogo("");render();notice("Logo removed. Save your draft to keep this change.")};
load(fresh());list();
