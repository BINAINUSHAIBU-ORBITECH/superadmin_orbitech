"use strict";
/* Public/open movie catalog. Country is a dashboard availability filter; it is not a territorial rights claim. */
const BTECH_PUBLIC_MOVIES = [
 {id:"bbb",name:"Big Buck Bunny",language:"English",year:2008,license:"CC BY 3.0",source:"Internet Archive / Blender Open Movie",stream:"https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4"},
 {id:"sintel",name:"Sintel",language:"English",year:2010,license:"CC BY 3.0",source:"Internet Archive / Blender Open Movie",stream:"https://archive.org/download/Sintel/sintel-2048-stereo_512kb.mp4"},
 {id:"elephants-dream",name:"Elephants Dream",language:"English",year:2006,license:"CC BY 2.5",source:"Internet Archive / Blender Open Movie",stream:"https://archive.org/download/ElephantsDream_277/elephant_dreams_640_512kb.mp4"},
 {id:"tears-of-steel",name:"Tears of Steel",language:"English",year:2012,license:"CC BY 3.0",source:"Internet Archive / Blender Open Movie",stream:"https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4"}
];
const BTECH_COUNTRIES = [
 ["NG","Nigeria","🇳🇬"],["US","USA","🇺🇸"],["GB","UK","🇬🇧"],["IN","India","🇮🇳"],["FR","France","🇫🇷"],["DE","Germany","🇩🇪"],["BR","Brazil","🇧🇷"],["ZA","South Africa","🇿🇦"],["CA","Canada","🇨🇦"],["AU","Australia","🇦🇺"],["JP","Japan","🇯🇵"],["KR","South Korea","🇰🇷"],["CN","China","🇨🇳"],["ES","Spain","🇪🇸"],["IT","Italy","🇮🇹"],["TR","Turkey","🇹🇷"],["MX","Mexico","🇲🇽"],["AE","UAE","🇦🇪"],["SA","Saudi Arabia","🇸🇦"],["EG","Egypt","🇪🇬"],["AR","Argentina","🇦🇷"],["PK","Pakistan","🇵🇰"],["ID","Indonesia","🇮🇩"],["PH","Philippines","🇵🇭"],["AL","Albania","🇦🇱"]
];
window.BTECH_AUTHORIZED_MOVIE_STREAMS=[];
for(const [countryCode,country,flag] of BTECH_COUNTRIES){
  for(const movie of BTECH_PUBLIC_MOVIES){
    window.BTECH_AUTHORIZED_MOVIE_STREAMS.push({...movie,countryCode,country,flag,name:`${flag} ${movie.name}`,category:"Movies",streamType:"mp4"});
  }
}
