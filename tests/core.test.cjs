const assert=require("node:assert/strict");
const {calculate,valid}=require("../dist/core.js");
const doc={type:"Invoice",number:"INV-1",date:"2026-12-23",due:"2027-01-06",business:"Shop",contact:"",location:"",customer:"Customer",customerContact:"",payment:"",notes:"",discount:1000,tax:10,items:[{description:"Work",qty:2,rate:5000}]};
assert(valid(doc));
assert.deepEqual(calculate(doc),{lines:[1000000],subtotal:1000000,discount:100000,tax:90000,total:990000});
assert.equal(calculate({...doc,discount:99999999}).total,0);
assert.equal(calculate({...doc,discount:0,tax:0,items:[{qty:3,rate:0.1}]}).total,30);
assert.equal(calculate({...doc,discount:0,tax:0,items:[{qty:1.5,rate:100.25}]}).total,15038);
assert(!valid({...doc,tax:101}));
assert(!valid({...doc,items:[{description:"x",qty:-1,rate:5}]}));
assert(!valid({...doc,items:[{description:"x",qty:1,rate:"NaN"}]}));
assert(!valid({...doc,items:[]}));
assert(!valid({...doc,business:{}}));
assert(!valid({...doc,date:"invalid"}));
console.log("All calculation and backup validation checks passed.");


// Existing drafts remain valid; imported logos allow only small inline raster images.
const logo="data:image/png;base64,iVBORw0KGgo=";
assert(valid({...doc,logo}));
assert(valid({...doc,logo:""}));
for(const logo of [null,{},"https://example.com/logo.png","javascript:alert(1)",
  "data:image/svg+xml;base64,PHN2Zz4=","data:image/png;base64,abc\" onerror=\"alert(1)",
  "data:image/png;base64,"+"A".repeat(90000)])assert(!valid({...doc,logo}));
assert(valid(JSON.parse(JSON.stringify({...doc,logo}))));
console.log("Optional logo and legacy-draft checks passed.");
