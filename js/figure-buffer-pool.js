// Immutable native figure templates often differ only in clothing colours.
// Intern exact Float32 attribute backing arrays, never BufferAttribute,
// BufferGeometry, Mesh or material objects. Full bit comparison after a
// fingerprint preserves signed zero, every colour and every triangle.
export function createFigureBufferPool(capacity=4096) {
  const slots=new Map();
  const intern=(geometry)=>{
    // Older hosts keep the original arrays; this optimization is optional.
    if(typeof WeakRef!=='function')return geometry;
    for(const name of ['position','normal','color']){
      const a=geometry.getAttribute(name),array=a?.array;
      if(!(array instanceof Float32Array)||a.isInterleavedBufferAttribute||
          array.byteOffset!==0||array.byteLength!==array.buffer.byteLength)continue;
      const bits=new Uint32Array(array.buffer,array.byteOffset,array.length);
      let hash=2166136261;
      for(let i=0;i<bits.length;i++)hash=Math.imul(hash^bits[i],16777619);
      const key=name+':'+bits.length+':'+(hash>>>0);
      let bucket=slots.get(key);
      if(bucket){
        let exact=null,keep=0;
        for(let i=0;i<bucket.length;i++){
          const prior=bucket[i].deref();
          if(!prior)continue;
          bucket[keep++]=bucket[i];
          if(exact)continue;
          const p=new Uint32Array(prior.buffer,prior.byteOffset,prior.length);
          let j=0;while(j<bits.length&&bits[j]===p[j])j++;
          if(j===bits.length)exact=prior;
        }
        bucket.length=keep;
        if(exact){a.array=exact;continue;}
      }else{
        if(slots.size>=capacity)continue;
        slots.set(key,bucket=[]);
      }
      // Bounded collision buckets; a pathological collision simply keeps
      // this template independent. Weak refs never retain an unused buffer.
      if(bucket.length<4)bucket.push(new WeakRef(array));
    }
    return geometry;
  };
  return {intern,entries:()=>slots.size};
}
