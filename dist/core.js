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
  const profileFields=["business","contact","location","payment","logo"];
  function validProfile(p){return p===null||(p&&typeof p==="object"&&!Array.isArray(p)&&Object.keys(p).every(k=>profileFields.includes(k))&&["business","contact","location","payment"].every(k=>typeof p[k]==="string"&&p[k].length<=2000)&&p.business.trim().length>0&&validLogo(p.logo))}
  function paymentSummary(doc){const total=calculate(doc).total,paid=money(doc.amountPaid||0);return {paid,balance:total-paid,status:paid>=total?"Paid":paid>0?"Part-paid":"Unpaid"}}
  function validPayment(doc){
    return (doc.amountPaid===undefined||(typeof doc.amountPaid==="string"||typeof doc.amountPaid==="number")&&Number.isFinite(Number(doc.amountPaid))&&Number(doc.amountPaid)>=0)
      && (doc.paymentDate===undefined||doc.paymentDate===""||typeof doc.paymentDate==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(doc.paymentDate)&&!isNaN(Date.parse(doc.paymentDate)))
      && (doc.paymentMethod===undefined||["","Cash","Bank transfer","Airtel Money","TNM Mpamba","Other"].includes(doc.paymentMethod))
      && (doc.type==="Quotation"?Number(doc.amountPaid||0)===0:paymentSummary(doc).balance>=0);
  }
  function valid(doc){
    return doc && typeof doc==="object" && validLogo(doc.logo) && ["Invoice","Quotation"].includes(doc.type)
      && ["number","date","due","business","contact","location","customer","customerContact","payment","notes"].every(k=>typeof doc[k]==="string"&&doc[k].length<=2000)
      && [doc.date,doc.due].every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d)))
      && Number.isFinite(Number(doc.discount))&&Number(doc.discount)>=0&&Number(doc.discount)<=1e9
      && Number.isFinite(Number(doc.tax))&&Number(doc.tax)>=0&&Number(doc.tax)<=100
      && Array.isArray(doc.items)&&doc.items.length>0&&doc.items.length<=100
      && doc.items.every(i=>i&&typeof i.description==="string"&&i.description.length<=500&&Number.isFinite(Number(i.qty))&&Number(i.qty)>0&&Number(i.qty)<=1e6&&Number.isFinite(Number(i.rate))&&Number(i.rate)>=0&&Number(i.rate)<=1e9) && validPayment(doc);
  }
  const api={calculate,valid,validLogo,validProfile,profileFields,paymentSummary};if(typeof module!=="undefined")module.exports=api;else root.InvoiceCore=api;
})(typeof window!=="undefined"?window:globalThis);
