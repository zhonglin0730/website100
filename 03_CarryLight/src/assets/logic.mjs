export function validateTrip(value){
  return !!value&&Number.isInteger(value.days)&&value.days>=1&&value.days<=30&&['mild','warm','cool','rainy'].includes(value.weather)&&['none','3','5'].includes(value.laundry);
}
export function packingList(trip){
  const cycle=trip.laundry==='none'?trip.days:Math.min(trip.days,Number(trip.laundry));
  const items=[
    {id:'tops',label:'Everyday tops',quantity:Math.ceil(cycle/2),group:'Clothing'},
    {id:'bottoms',label:'Everyday bottoms',quantity:Math.max(1,Math.ceil(cycle/3)),group:'Clothing'},
    {id:'underwear',label:'Underwear',quantity:cycle+1,group:'Clothing'},
    {id:'socks',label:'Pairs of socks',quantity:cycle+1,group:'Clothing'},
    {id:'sleep',label:'Sleepwear',quantity:1,group:'Clothing'},
    {id:'shoes',label:'Comfortable shoes (including worn pair)',quantity:1,group:'Clothing'},
    {id:'toiletries',label:'Your personal-care essentials',quantity:1,group:'Essentials'},
    {id:'charger',label:'Phone and charging cable',quantity:1,group:'Essentials'},
    {id:'documents',label:'Required travel documents and bookings',quantity:1,group:'Essentials'},
    {id:'water',label:'Refillable bottle, where permitted',quantity:1,group:'Essentials'},
    {id:'bag',label:'Reusable bag for laundry',quantity:1,group:'Essentials'}
  ];
  if(trip.weather==='cool')items.push({id:'warm-layer',label:'Warm layer',quantity:1,group:'For your weather'});
  if(trip.weather==='rainy')items.push({id:'rain-layer',label:'Rain layer',quantity:1,group:'For your weather'});
  if(trip.weather==='warm')items.push({id:'hat',label:'Sun hat',quantity:1,group:'For your weather'});
  return items;
}
