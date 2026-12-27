// Original owner-approved catalogue. Existing VEH prices/IDs and garage
// model indices 0–4 are unchanged. New atmospheric models are garage cars,
// never interplanetary hulls; new ground ownership uses vehicle-state.js.
const yards=(...facilities)=>({facilities});
const PUBLIC=['city/halden','city/anchorage','space/cinder','space/zenith','kharuun-orbit/dry-measure','chandra-orbit/chandra-parallax','habes-orbit/marrowlight-exchange','elyndra-orbit/open-water-station'];
const flight=(name,kind,tier,price,r,max,boost,accel,turn,hull,shield,cam,rest,guns,engines,extra)=>({
 name,kind,tier,price,r,max,boost,accel,turn,hull,shield,cam,rest,guns,engines,space: true,missiles:0,seatY:0,desc:'',...extra
});
export const TIER_FLIGHT={
 vanguard:flight('Vanguard','Starfighter',2,22000,7,105,255,2.45,1.50,165,135,24,2.35,[[-3.8,.05,-4.7],[3.8,.05,-4.7]],[[-3.35,0,5.65,.52],[3.35,0,5.65,.52]],{missiles:10,seatY:.55,hold:1,sale:yards(...PUBLIC),desc:'Armoured escort and long-range charter patrol; stronger protection, less agile than a racer.'}),
 atlas:flight('Atlas','Freighter',2,26000,8.4,73,165,1.25,.9,285,170,30,2.9,[],[[-4.4,-.05,6.5,.76],[4.4,-.05,6.5,.76],[0,.2,5.95,.55]],{hold:18,seatY:.8,boostTime:6,sale:yards(...PUBLIC),desc:'Modular commercial hauler with large cargo capacity and slow turns; independent traders welcome.'}),
 phantom:flight('Phantom','Racer',2,18000,5.7,127,295,3.1,2.0,73,55,19,2.05,[],[[-1.7,0,5.45,.52],[1.7,0,5.45,.52]],{seatY:.25,boostTime:3.6,sale:yards(...PUBLIC),desc:'A quick two-pod competition racer with a fragile hull, small hold and no mounted guns.'}),
 meridian:flight('Meridian','Skycar',2,15500,2.9,80,145,2.4,1.55,86,32,12,1.05,[],[[-.78,0,2.95,.25],[.78,0,2.95,.25]],{space:false,seatY:.4,half:[1.48,3.1],desc:'Enclosed city commuter with extra protection and comfortable visibility; city garage only.'}),
 viper:flight('Viper','Hoverbike',2,12500,1.95,78,155,3.4,2.35,47,15,8,0.90,[],[[-.42,0,1.85,.19],[.42,0,1.85,.19]],{space:false,seatY:.65,half:[.76,2.1],desc:'Light single-rider street bike, agile and fast, with exposed protection; city garage only.'})
};
// Numeric garage indices are permanent save data; append, never reorder.
export const TIER_AIRCARS=Object.freeze(['meridian','viper']);
export const TIER_GROUND={
 nomad:{name:'Nomad',kind:'Ground rover',tier:2,price:18000,r:3.1,half:[1.48,2.7],rest:.74,cam:7.7,seatY:1.48,max:38,boost:53,boostTime:4,accel:7.0,turn:2.12,hull:110,regen:.19,roll:1.1,missiles:0,guns:[],engines:[],hold:0,space:false,patch:0,parkHeight:3.2,desc:'Four-wheel survey rover. Fast on long tracks, less nimble in tight settlements.'}
};
