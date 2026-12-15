export const PLATFORMS=Object.freeze(['Finn.no','Airbnb','Booking.com','Direkte','Privat booking']);
export function selectedPlatforms(record){
 if(Array.isArray(record?.platforms))return PLATFORMS.filter(p=>record.platforms.includes(p));
 const p=record?.platform;
 if(p==='Alle inkl. privat')return [...PLATFORMS];
 if(p==='Alle plattformer')return PLATFORMS.slice(0,4);
 return PLATFORMS.includes(p)?[p]:[];
}
export function matchesPlatform(record,platform){return selectedPlatforms(record).includes(platform);}
export function platformLabel(record){return selectedPlatforms(record).join(', ');}
