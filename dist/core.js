/* Shared pure functions. Integer tambala arithmetic avoids floating-point money errors. */
(function(root){
  const money = value => Math.round(Number(value)*100);
  function calculate(doc){
    const lines=doc.items.map(item=>Math.round(money(item.rate)*Number(item.qty)));
    const subtotal=lines.reduce((a,b)=>a+b,0);
    const discount=Math.min(subtotal,Math.max(0,money(doc.discount||0)));
    const tax=Math.round((subtotal-discount)*Number(doc.tax||0)/100);
    return {lines,subtotal,discount,tax,total:subtotal-discount+tax};
  }
  function validLogo(logo){
    return logo === undefined || logo === "" || (typeof logo === "string" && logo.length <= 90000
      && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(logo));
  }
  function valid(doc){
    return doc && typeof doc==="object" && validLogo(doc.logo) && ["Invoice","Quotation"].includes(doc.type)
      && ["number","date","due","business","contact","location","customer","customerContact","payment","notes"].every(k=>typeof doc[k]==="string"&&doc[k].length<=2000)
      && [doc.date,doc.due].every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d)))
      && Number.isFinite(Number(doc.discount))&&Number(doc.discount)>=0&&Number(doc.discount)<=1e9
      && Number.isFinite(Number(doc.tax))&&Number(doc.tax)>=0&&Number(doc.tax)<=100
      && Array.isArray(doc.items)&&doc.items.length>0&&doc.items.length<=100
      && doc.items.every(i=>i&&typeof i.description==="string"&&i.description.length<=500&&Number.isFinite(Number(i.qty))&&Number(i.qty)>0&&Number(i.qty)<=1e6&&Number.isFinite(Number(i.rate))&&Number(i.rate)>=0&&Number(i.rate)<=1e9);
  }
  const api={calculate,valid,validLogo};if(typeof module!=="undefined")module.exports=api;else root.InvoiceCore=api;
})(typeof window!=="undefined"?window:globalThis);
