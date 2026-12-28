// Published legacy anchor. A future relocation needs a separately surveyed
// north/south road segment, matching rail cuts and explicit old-save recovery.
// Keep this transform independent of renderer, gameplay and merchant registry.
export const GLASSWAY_ANCHOR=Object.freeze([1920,48,0]);
const [cx,cy,cz]=GLASSWAY_ANCHOR;
export const gx=x=>cx+x, gz=z=>cz+z, localZ=z=>z-cz;
export const glasswayY=z=>cy-localZ(z)*24/1280;
export const glasswayPoint=(x,z)=>[gx(x),glasswayY(gz(z)),gz(z)];
export const GLASSWAY=Object.freeze({x0:gx(-48),x1:gx(48),z0:gz(-100),z1:gz(100),cx,cz});
export const GLASSWAY_RAMP=Object.freeze({from:glasswayPoint(34,23),to:[gx(34),glasswayY(gz(23))+4,gz(-17)],end:[gx(34),glasswayY(gz(23))+4,gz(-32)],width:6});
export const GLASSWAY_SHOP=Object.freeze({id:'s_glassway_provisions',point:glasswayPoint(-32,-11.5)});
// Legacy merchant map registration has a different y from the interaction
// point; preserve its prior value rather than silently changing saved routing.
export const GLASSWAY_MERCHANT_SPOT=[gx(-32),cy+.215625,gz(-11.5)];
export const GLASSWAY_HATCH=glasswayPoint(-24.5,-12);
export const GLASSWAY_PARKING=glasswayPoint(-24,0);
export const GLASSWAY_TERRACE=[gx(34),GLASSWAY_RAMP.end[1],gz(-31)];
