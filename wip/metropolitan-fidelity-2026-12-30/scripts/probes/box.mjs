const R='file:///home/claude/veyra-burning/';
const {DISTRICTS}=await import(R+'js/districts.js').catch(()=>({}));
console.log(!!DISTRICTS);
