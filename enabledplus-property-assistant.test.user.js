// ==UserScript==
// @name         Enabled+ Property Assistant TEST
// @namespace    sixx.enabledplus.tools.test
// @version      0.7.47
// @description  Combined history, contract-ready updates, historic/property checks, duplicates and Canadian distances.
// @author       Montana (Sixx)
// @match        https://www.enabledplus.com/Lead*
// @match        https://www.enabledplus.com/WebForms/AppointmentCalendar.aspx*
// @match        https://www.redfin.ca/*/home/*
// @match        https://www.redfin.com/*/home/*
// @match        https://www.zillow.com/homedetails/*
// @match        https://www.realtor.com/realestateandhomes-detail/*
// @match        https://www.google.com/maps/*
// @match        https://www.google.com/search*
// @match        https://sfplanninggis.org/pim/*
// @match        https://forms.monday.com/forms/*
// @noframes
// @grant        GM_registerMenuCommand
// @grant        GM_setClipboard
// @grant        unsafeWindow
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @connect      nominatim.openstreetmap.org
// @connect      router.project-osrm.org
// @connect      www.google.com
// @connect      www.zillow.com
// @connect      www.redfin.com
// @connect      www.redfin.ca
// @connect      www.realtor.com
// @connect      services5.arcgis.com
// @connect      sfplanninggis.org
// @connect      data.sf.gov
// @connect      data.sfgov.org
// @connect      geocoding.geo.census.gov
// @connect      pub.sagis.org
// @connect      data.cityofnewyork.us
// @connect      geosearch.planninglabs.nyc
// @connect      www.arcgis.com
// @connect      *.arcgis.com
// ==/UserScript==

// Made by Montana. Provided for authorized internal review and testing.
// Do not reproduce, redistribute, republish, or remove this attribution without
// Montana's prior written consent. Third-party material retains its own ownership.
// Unofficial tool: not endorsed by Enabled+ or Renewal by Andersen.
(() => {
  'use strict';
  const ID='sixx-property-assistant-test', KEY='sixx-property-window-v1';
  const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
  const esc=v=>clean(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const LISTINGS_KEY='sixx-property-listings-test-v1', LISTING_TTL=15*60*1000;
  const ROUTES_KEY='sixx-property-routes-test-v1', REQUESTS_KEY='sixx-property-route-requests-test-v1';
  const PROPERTY_TABS_KEY='sixx-property-auto-tabs-v2', PROPERTY_JOBS_KEY='sixx-property-tab-jobs-v1';
  const THEME_KEY='sixx-property-theme-v1';
  const THEMES={
    destiny:{label:'Destiny Neon',bg:'#100d20',surface:'#1c162d',field:'#120f21',text:'#f7f1ff',muted:'#dccfe5',accent:'#77e6ee',pink:'#f798d5',border:'#705273',button:'#34203f',hover:'#4c2957',heading:'#ffe2ab',header:'#241238',warning:'#ffd390',danger:'#ff8caa',dangerBg:'#321426',success:'#77ead0',successBg:'#102c2b'},
    pop:{label:'Girly Pop',bg:'#fff0f7',surface:'#fffafd',field:'#ffffff',text:'#45152f',muted:'#714360',accent:'#852d75',pink:'#9b255e',border:'#b16b97',button:'#f5d4e8',hover:'#edbfda',heading:'#701b50',header:'#f8d8eb',warning:'#784308',danger:'#a4133c',dangerBg:'#ffe1e9',success:'#17613d',successBg:'#e0f5e8'},
    green:{label:'Green',bg:'#10201c',surface:'#192e27',field:'#0d1a16',text:'#edf8ef',muted:'#c1d8c8',accent:'#8de1ac',pink:'#b8e798',border:'#61806d',button:'#284b39',hover:'#356449',heading:'#b9f3cb',header:'#163c2b',warning:'#f6d38a',danger:'#ff9aab',dangerBg:'#39202a',success:'#91eeb0',successBg:'#143828'},
    gothic:{label:'Gothic',bg:'#100f14',surface:'#1e1a24',field:'#121015',text:'#f5edf4',muted:'#d1bed0',accent:'#e6b8e4',pink:'#ffa1bd',border:'#826b82',button:'#3c2235',hover:'#593048',heading:'#ffd5df',header:'#2e1828',warning:'#eed093',danger:'#ff9eb0',dangerBg:'#3f1623',success:'#a0dfc0',successBg:'#17372a'}
  };
  // Made by Montana. Holiday palettes are artistic choices, not official religious colors.
  // Manual selection only: no religion inference, calendar switching, or extra permissions.
  function darkPalette(label,group,bg,surface,accent,pink,heading){
    return {label,group,bg,surface,field:bg,text:'#fff5fb',muted:'#ddd3df',accent,pink,border:'#827589',button:surface,hover:'#3b3044',heading,header:bg,warning:'#ffdc96',danger:'#ffb0bd',dangerBg:'#351821',success:'#a3efbd',successBg:'#123526'};
  }
  const extraPalettes=[
    ['purpleBlue','Purple & Blue','Color palettes','#141126','#211a35','#a8d9ff','#d8b7ff','#e2d0ff'],
    ['hotPink','Hot Pink','Color palettes','#230c1b','#35172e','#ffb3e0','#ffa1d6','#ffd3ec'],
    ['gold','Golden Hour','Color palettes','#211909','#302616','#ffe09c','#ffcf83','#fff0be'],
    ['powderBlue','Powder Blue','Color palettes','#101e2a','#1d2c39','#b5e1ff','#c7d5ff','#def2ff'],
    ['purpleSoftPink','Purple & Soft Pink','Color palettes','#201327','#301f39','#d9baff','#ffcade','#f5dcff'],
    ['burgundy','Burgundy','Color palettes','#260f19','#371d29','#ffc5d3','#eeb6c9','#ffe0e7'],
    ['burgundyForest','Burgundy & Forest','Color palettes','#111f1a','#24352d','#b5e9c4','#ffc0d3','#ffdae3'],
    ['dustyPink','Dusty Pink','Color palettes','#251b22','#352831','#eac2d0','#f3bccb','#ffe1e8'],
    ['brown','Cocoa Brown','Color palettes','#211813','#33271e','#ecd2ae','#e9bfae','#ffe8c9'],
    ['royalPurple','Royal Purple','Color palettes','#1b0e2c','#2a1940','#d4baff','#e6b4f5','#f0dcff'],
    ['newYear','New Year · Midnight Gold','Seasonal & secular','#101726','#202b39','#c0ddff','#ffe2a1','#fff0c8'],
    ['valentine','Valentine’s Day','Seasonal & secular','#250d1c','#381a2d','#ffc1e1','#ffadc8','#ffe0ec'],
    ['stPatrick','St. Patrick’s Day','Seasonal & secular','#0c2017','#1b3326','#b9f1bd','#ffe19c','#e6ffd7'],
    ['earthDay','Earth Day','Seasonal & secular','#101e20','#203237','#b0e8d1','#b9ddff','#e4f6cd'],
    ['pride','Pride · Rainbow Accents','Seasonal & secular','#171225','#281f36','#a9e9ff','#ffb6df','#ffe5a4'],
    ['halloween','Halloween','Seasonal & secular','#1b1026','#2c1e38','#dabdff','#ffd0a0','#ffe2b8'],
    ['thanksgiving','Thanksgiving · Harvest','Seasonal & secular','#21150f','#35261c','#ffdda6','#ffc0a5','#fff0c9'],
    ['solstice','Winter Solstice','Seasonal & secular','#0c1d2a','#1c3040','#bce9ff','#c9c5ff','#e3f5ff'],
    ['christmas','Christmas · Evergreen','Christian holidays','#102019','#22362b','#bff0c7','#ffb8bf','#ffe5a8'],
    ['advent','Advent · Violet & Rose','Christian holidays','#1c102b','#2c1d3e','#d9bfff','#ffc8e1','#efe0ff'],
    ['epiphany','Epiphany · Starlight','Christian holidays','#12152c','#222740','#c7d2ff','#ffe1a2','#fff0c8'],
    ['lent','Lent · Quiet Violet','Christian holidays','#1c1527','#2b2437','#d9c6ef','#d8c4dd','#eee1fb'],
    ['goodFriday','Good Friday · Quiet Burgundy','Christian holidays','#1d131a','#30222c','#e9c6d8','#f0bccd','#f7dce6'],
    ['easter','Easter · Lilac & Blossom','Christian holidays','#1c172b','#2b2640','#dbcaff','#ffd0e3','#fff1c5'],
    ['pentecost','Pentecost · Crimson Gold','Christian holidays','#250f16','#371e26','#ffc4c4','#ffdfaa','#fff0cf'],
    ['hanukkah','Hanukkah · Blue & Silver','Jewish holidays','#0e182a','#1d2c42','#bddfff','#d7e5f5','#eef6ff'],
    ['passover','Passover · Spring','Jewish holidays','#14201c','#25342c','#cae9c4','#ffe0ae','#f1f4d0'],
    ['roshHashanah','Rosh Hashanah · Honey','Jewish holidays','#22180f','#34271b','#ffe3a8','#ffc7bd','#fff1c9'],
    ['yomKippur','Yom Kippur · Quiet Silver','Jewish holidays','#171c25','#282f3b','#d7e2f2','#d3d5eb','#f1f3f8'],
    ['sukkot','Sukkot · Orchard','Jewish holidays','#162016','#293626','#d0efb7','#ffdeb0','#f1f3c5'],
    ['purim','Purim · Jewel Colors','Jewish holidays','#21102b','#321e40','#c7d0ff','#ffbfe4','#ffe4ae'],
    ['shavuot','Shavuot · Flowers','Jewish holidays','#172321','#283835','#c4eacf','#e4d0ff','#f2f5e0'],
    ['simchatTorah','Simchat Torah · Celebration','Jewish holidays','#111c2c','#223048','#c1e5ff','#e6c3ff','#ffe9b7'],
    ['ramadan','Ramadan · Emerald Gold','Islamic holidays & observances','#0e211f','#1d3631','#b7eed8','#ffe1a0','#fff0c4'],
    ['eidFitr','Eid al-Fitr · Rose Gold','Islamic holidays & observances','#231425','#35243a','#f2c8e7','#ffd4b3','#fff0cf'],
    ['eidAdha','Eid al-Adha · Teal Gold','Islamic holidays & observances','#0c2028','#1c3540','#aee8eb','#ffe0aa','#fff0ce'],
    ['islamicNewYear','Islamic New Year · Midnight','Islamic holidays & observances','#111a2b','#232e42','#c4dbff','#dfcaff','#ffe8b9'],
    ['ashura','Ashura · Quiet Teal','Islamic holidays & observances','#132020','#253333','#c7e2de','#d6dce9','#eaf1ed'],
    ['mawlid','Mawlid · Green & Cream','Islamic holidays & observances','#152219','#28392c','#c5ecc9','#f0debd','#fff3d8'],
    ['diwali','Diwali · Festival Lights','More celebrations','#23132a','#35233f','#e9c4ff','#ffd4a3','#fff0bc'],
    ['holi','Holi · Bright Blossoms','More celebrations','#1d142c','#30243e','#b9e8ff','#ffbfe4','#ffe7ae'],
    ['lunarNewYear','Lunar New Year · Red Gold','More celebrations','#260f15','#3a2026','#ffc6c6','#ffdfa0','#fff0c0'],
    ['nowruz','Nowruz · Spring Garden','More celebrations','#12221d','#25382e','#bceaca','#edc9ff','#fff0bd'],
    ['vesak','Vesak · Lotus Glow','More celebrations','#21172b','#33263f','#ddd0ff','#ffd0df','#ffebaf'],
    ['vaisakhi','Vaisakhi · Golden Spring','More celebrations','#201b10','#332c1e','#ffe5a6','#c7e6b5','#fff1c7'],
    ['kwanzaa','Kwanzaa · Red & Green','More celebrations','#151b16','#273429','#c5ecc6','#ffbfc2','#ffe7bc']
  ];
  for(const [key,...palette] of extraPalettes)THEMES[key]=darkPalette(...palette);
  // Made by Montana. Plain palettes use distinct full-surface colors, not one dark base.
  function daylightPalette(key,bg,surface,field,text,muted,accent,pink,button,hover){
    Object.assign(THEMES[key],{bg,surface,field,text,muted,accent,pink,button,hover,header:bg,heading:accent,border:muted,warning:'#664000',danger:'#8b1232',dangerBg:'#ffe4ea',success:'#155338',successBg:'#e1f3e3'});
  }
  daylightPalette('gold','#fff0a3','#fff8d4','#fffdf0','#3d2905','#66501b','#684400','#704015','#f2d16a','#e6c05c');
  daylightPalette('powderBlue','#ccecff','#eaf7ff','#f6fcff','#102d4c','#37556a','#004875','#343580','#acd9f2','#96cae9');
  daylightPalette('purpleSoftPink','#e8dafa','#f8eaf4','#fff7ff','#35194e','#614563','#4c246e','#762348','#d6b8ec','#c9a5e1');
  daylightPalette('dustyPink','#e8c2b9','#f5e0d5','#fff4eb','#402923','#655046','#633b31','#583c53','#d8b1a5','#cca293');
  Object.assign(THEMES.purpleBlue,{bg:'#072e5b',surface:'#0d3a70',field:'#052345',header:'#072e5b',button:'#15437a',hover:'#23528c',accent:'#90edff',pink:'#e5beff',heading:'#bcd8ff',border:'#76a9d3'});
  Object.assign(THEMES.hotPink,{bg:'#650039',surface:'#780447',field:'#470029',header:'#650039',button:'#850d53',hover:'#941862',accent:'#fff3a8',pink:'#ffffff',heading:'#ffffff',border:'#ff87c8'});
  Object.assign(THEMES.burgundy,{bg:'#4d1324',surface:'#611c2e',field:'#350b19',header:'#4d1324',button:'#70273b',hover:'#813448',accent:'#f7d49b',pink:'#ffd8d9',heading:'#ffe9ba',border:'#c98b80'});
  Object.assign(THEMES.burgundyForest,{bg:'#173b28',surface:'#214c35',field:'#0b281b',header:'#173b28',button:'#522338',hover:'#653147',accent:'#ddf4bc',pink:'#ffd0df',heading:'#fff0c3',border:'#97b58a'});
  Object.assign(THEMES.brown,{bg:'#3b2413',surface:'#4d321c',field:'#29190d',header:'#3b2413',button:'#604126',hover:'#725134',accent:'#ffe3a9',pink:'#f7c5a8',heading:'#fff0d2',border:'#bc9468'});
  Object.assign(THEMES.royalPurple,{bg:'#35116b',surface:'#471a83',field:'#25084f',header:'#35116b',button:'#56258d',hover:'#67379f',accent:'#ffe197',pink:'#eacfff',heading:'#fff1bd',border:'#b38cdd'});
  // Made by Montana. Local vector artwork: no remote images, tracking, or page interaction.
  const THEME_ICONS={
    star:'<path d="m16 3 4 8 9 2-7 6 1 10-7-5-8 5 2-10-7-6 9-2z"/>',
    moon:'<path d="M24 4A13 13 0 1 0 28 25 14 14 0 0 1 24 4Z"/>',
    bat:'<path d="m2 10 8 4 3-7 3 4 3-4 3 7 8-4-3 13-6-3-5 7-5-7-6 3z"/>',
    ghost:'<path d="M6 29V13a10 10 0 0 1 20 0v16l-5-4-5 4-5-4z"/><path d="M12 12v4m8-4v4" stroke="BACKGROUND" stroke-width="3"/>',
    tree:'<path d="m16 2 8 10h-4l8 10H4l8-10H8z"/><path d="M14 22h4v7h-4z"/>',
    truck:'<path d="M2 17h16V9h8l5 8v9H2z"/><path d="M21 11h4l3 6h-7z" fill="BACKGROUND"/><circle cx="8" cy="27" r="4"/><circle cx="25" cy="27" r="4"/><path d="m9 1 7 7h-3l5 6H1l5-6H3z"/>',
    heart:'<path d="M16 28 3 15C-4 2 12-2 16 8 21-2 36 3 29 15Z"/>',
    flower:'<g><circle cx="16" cy="8" r="6"/><circle cx="24" cy="15" r="6"/><circle cx="21" cy="24" r="6"/><circle cx="10" cy="24" r="6"/><circle cx="7" cy="14" r="6"/><circle cx="16" cy="16" r="4" fill="BACKGROUND"/></g>',
    leaf:'<path d="M4 28C-2 6 14 1 29 3 31 24 17 31 4 28Z"/><path d="m5 27 19-18" stroke="BACKGROUND" stroke-width="2"/>',
    crown:'<path d="m3 9 7 6 6-12 6 12 7-6-4 18H7z"/>',
    diamond:'<path d="m8 4 16 0 7 9-15 17L1 13z"/><path d="M1 13h30M8 4l8 26L24 4" fill="none" stroke="BACKGROUND"/>',
    wave:'<path d="M0 10Q8 1 16 10T32 10M0 20Q8 11 16 20T32 20M0 29Q8 20 16 29T32 29" fill="none" stroke="currentColor" stroke-width="3"/>',
    bow:'<path d="M15 15C-3-4-4 29 15 18v11l4-9 7 7-7-11C39-4 33 29 18 17z"/>',
    mug:'<path d="M3 11h20v15H3zM23 13h6v8h-6"/><path d="M8 8Q3 4 8 1m8 7q-5-4 0-7" fill="none" stroke="currentColor" stroke-width="2"/>',
    skyline:'<path d="M1 30V15h6v15h3V6h7v24h3V12h6v18h4V1h2v29z"/>',
    firework:'<path d="M16 1v8m0 14v8M1 16h8m14 0h8M5 5l6 6m10 10 6 6M5 27l6-6M21 11l6-6" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="16" r="3"/>',
    lantern:'<path d="M10 4h12v3H10zm-4 6h20v15H6zm4 18h12v3H10z"/><path d="M12 10v15m8-15v15" stroke="BACKGROUND" stroke-width="2"/>',
    candle:'<path d="M12 13h8v17h-8zM16 1q-10 11 0 10 9 0 0-10"/>',
    egg:'<path d="M16 2C4 3-3 29 16 30 35 29 28 3 16 2Z"/><path d="m5 19 5-3 6 3 6-3 5 3" fill="none" stroke="BACKGROUND" stroke-width="2"/>',
    cross:'<path d="M12 2h8v8h10v7H20v14h-8V17H2v-7h10z"/>',
    snow:'<path d="M16 1v30M3 8l26 16M3 24 29 8M11 4l5 4 5-4M11 28l5-4 5 4" stroke="currentColor" stroke-width="2"/>',
    apple:'<path d="M16 10C-3-4-3 29 12 30h8C35 29 36-4 16 10Zm0-3q0-7 9-6-1 7-9 6"/>',
    wheat:'<path d="M16 31V3M16 11Q2 13 5 2q11 2 11 9M16 21Q2 23 5 12q11 2 11 9M16 15Q30 17 27 6q-11 2-11 9M16 26q14 2 11-9-11 2-11 9" fill="none" stroke="currentColor" stroke-width="2"/>',
    book:'<path d="M2 4q8-3 14 2 6-5 14-2v24q-8-3-14 1-6-4-14-1z"/><path d="M16 6v23" stroke="BACKGROUND" stroke-width="2"/>',
    lotus:'<path d="M16 29Q-2 26 2 11q9 1 14 18Q8 11 16 1q8 10 0 28 18-3 14-18-9 1-14 18Z"/>',
    lamp:'<path d="M2 19h28q-4 14-14 11Q5 32 2 19Zm14-3Q4 12 16 1q12 11 0 15"/>',
    pumpkin:'<ellipse cx="16" cy="19" rx="14" ry="11"/><path d="M16 9V2h5M11 12v14m10-14v14" stroke="BACKGROUND" stroke-width="2"/>',
    globe:'<circle cx="16" cy="16" r="14"/><path d="M2 16h28M16 2q-14 14 0 28 14-14 0-28" fill="none" stroke="BACKGROUND" stroke-width="2"/>',
    rainbow:'<path d="M2 28V18a14 14 0 0 1 28 0v10M8 28V18a8 8 0 0 1 16 0v10M14 28V18a2 2 0 0 1 4 0v10" fill="none" stroke="currentColor" stroke-width="3"/>',
    menorah:'<path d="M16 2v27M2 8v9q0 8 14 8t14-8V8M6 8v8q0 6 10 6t10-6V8M10 8v7q0 4 6 4t6-4V8M14 8v6q0 2 2 2t2-2V8M9 29h14" fill="none" stroke="currentColor" stroke-width="2"/>',
    mask:'<path d="M2 6q14 7 28 0v12Q16 39 2 18z"/><path d="m7 13 5 2m8 0 5-2M10 23q6 5 12-1" fill="none" stroke="BACKGROUND" stroke-width="3"/>'
  };
  const THEME_ART={destiny:['skyline','star','wave'],pop:['bow','heart','flower'],green:['leaf','tree','leaf'],gothic:['bat','moon','crown'],purpleBlue:['moon','wave','star'],hotPink:['heart','diamond','bow'],gold:['diamond','star','crown'],powderBlue:['wave','snow','wave'],purpleSoftPink:['flower','moon','heart'],burgundy:['flower','diamond','flower'],burgundyForest:['tree','flower','leaf'],dustyPink:['bow','flower','bow'],brown:['mug','leaf','mug'],royalPurple:['crown','diamond','crown'],newYear:['firework','star','firework'],valentine:['heart','bow','heart'],stPatrick:['leaf','crown','leaf'],earthDay:['globe','leaf','wave'],pride:['rainbow','heart','star'],halloween:['bat','ghost','pumpkin'],thanksgiving:['pumpkin','wheat','leaf'],solstice:['snow','moon','tree'],christmas:['tree','truck','snow'],advent:['candle','flower','candle'],epiphany:['star','crown','star'],lent:['cross','leaf','candle'],goodFriday:['cross','candle','cross'],easter:['egg','flower','cross'],pentecost:['lamp','cross','lamp'],hanukkah:['menorah','star','menorah'],passover:['book','wheat','book'],roshHashanah:['apple','flower','apple'],yomKippur:['book','candle','book'],sukkot:['leaf','apple','tree'],purim:['mask','star','mask'],shavuot:['flower','book','wheat'],simchatTorah:['book','star','flower'],ramadan:['lantern','moon','star'],eidFitr:['moon','flower','lantern'],eidAdha:['lantern','star','leaf'],islamicNewYear:['moon','star','wave'],ashura:['wave','book','wave'],mawlid:['flower','lantern','leaf'],diwali:['lamp','flower','lamp'],holi:['flower','firework','flower'],lunarNewYear:['lantern','firework','lantern'],nowruz:['flower','apple','leaf'],vesak:['lotus','lamp','lotus'],vaisakhi:['wheat','flower','wheat'],kwanzaa:['candle','wheat','candle']};
  function themeArtwork(key){
    const t=THEMES[key],icons=THEME_ART[key]||THEME_ART.destiny;
    const shapes=icons.map((name,i)=>'<g transform="translate('+ (8+i*52)+' 3) scale(.85)" fill="'+[t.accent,t.pink,t.heading][i]+'" color="'+[t.accent,t.pink,t.heading][i]+'">'+THEME_ICONS[name].replaceAll('BACKGROUND',t.header)+'</g>').join('');
    return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="34" viewBox="0 0 160 34">'+shapes+'</svg>')+'")';
  }
  function applyTheme(value){
    const key=Object.hasOwn(THEMES,value)?value:'destiny',theme=THEMES[key];if(!panel)return;
    panel.dataset.theme=key;
    panel.style.setProperty('--spa-art',themeArtwork(key));
    const icon=THEME_ICONS[THEME_ART[key][0]].replaceAll('BACKGROUND',theme.accent);
    panel.style.setProperty('--spa-bubble-art','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="'+theme.bg+'" color="'+theme.bg+'">'+icon+'</g></svg>')+'")');
    for(const [name,color] of Object.entries(theme))if(/^#[0-9a-f]{6}$/i.test(color))panel.style.setProperty('--spa-'+name,color);
    const select=panel.querySelector('#spa-theme');if(select)select.value=key;
  }
  const startupIssues=new Set();
  function savedValue(key,fallback){try{return typeof GM_getValue==='function'?GM_getValue(key,fallback):fallback;}catch{startupIssues.add('Saved results unavailable');return fallback;}}
  function saveValue(key,value){try{if(typeof GM_setValue!=='function')throw Error();GM_setValue(key,value);return true;}catch{startupIssues.add('Could not save results');return false;}}
  function watchValue(key,callback){try{if(typeof GM_addValueChangeListener==='function')GM_addValueChangeListener(key,callback);}catch{startupIssues.add('Live tab updates unavailable; results checked periodically');}}
  function propertyJobs(){const storedPropertyRequests=savedValue(PROPERTY_JOBS_KEY,[]);return Array.isArray(storedPropertyRequests)?storedPropertyRequests.filter(j=>j&&typeof j.token==='string'&&Number.isFinite(j.started)&&Date.now()-j.started<LISTING_TTL&&Date.now()>=j.started):[];}
  function updatePropertyJob(token,status){const requestsToUpdate=propertyJobs();const job=requestsToUpdate.find(j=>j.token===token);if(job){job.status=status;saveValue(PROPERTY_JOBS_KEY,requestsToUpdate);}}
  function propertyJobAllowed(job){return !!job&&(job.manual||savedValue(PROPERTY_TABS_KEY,true)===true);}
  function knownListingUrl(records,address,source,now){
    const identity=listingIdentity(address);if(!identity||!Array.isArray(records))return '';
    const known=records.filter(r=>r&&r.source===source&&r.identity===identity&&listingIdentity(r.address)===identity&&Number.isFinite(r.readAt)&&r.readAt<=now&&now-r.readAt<7*86400000&&listingSource(r.url)===source).sort((a,b)=>b.readAt-a.readAt)[0];
    if(!known)return '';
    try{const url=new URL(known.url);if(url.username||url.password)return '';url.hash='';url.search='';return url.href;}catch{return '';}
  }
  function openPropertyTabs(manual=false,sourceOverride=''){
    if(!lead||!panel||(!manual&&savedValue(PROPERTY_TABS_KEY,true)!==true))return;
    const address=clean(panel.querySelector('#spa-address')?.value),identity=listingIdentity(address);
    const status=panel.querySelector('#spa-tabs-status');
    const tell=text=>{if(status)status.textContent=text;};
    if(!identity||lead.uncertain){tell('Check the physical address first.');return;}
    if(typeof GM_openInTab!=='function'){tell('Tab permission unavailable. Save the updated script and approve Tampermonkey’s tab permission.');return;}
    const key=sourceOverride||(/\b[A-Z]\d[A-Z]\s?\d[A-Z]\d\b/i.test(address)?'redfin':'zillow'),source={zillow:'Zillow',redfin:'Redfin',realtor:'Realtor.com'}[key];
    if(!source)return;
    const results=sourceResults(savedValue(LISTINGS_KEY,[]),address,Date.now());
    if(!manual&&results.some(s=>s.source===source&&s.result)){tell(source+' already verified.');return;}
    const recentPropertyRequests=propertyJobs(),existing=recentPropertyRequests.find(j=>j.identity===identity&&j.source===source&&!/^(Tab could not open|Lead changed; check cancelled|Automatic tabs switched off)$/.test(j.status));if(!manual&&existing){return existing.token;}
    // Limit unattended tab creation across leads, not just on this page.
    if(!manual&&recentPropertyRequests.filter(j=>!j.manual&&Date.now()-j.started<60000&&/^(Opening search|Reading listing|Waiting for matching property details)$/.test(j.status)).length>=3){tell('Waiting for a background-check slot.');return;}
    const token=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    // A previously matched URL can be revisited directly. Its old property type
    // is still expired until this visit reads and matches the listing again.
    const known=knownListingUrl(savedValue(LISTINGS_KEY,[]),address,source,Date.now());
    const job={token,identity,address,source,started:Date.now(),manual,autoFallback:!!sourceOverride,status:known?'Reading listing':'Opening search'};
    if(!saveValue(PROPERTY_JOBS_KEY,[...recentPropertyRequests,job].slice(-30))){tell('Could not save tab request. No tab opened.');return;}
    try{const tab=GM_openInTab((known||searchUrl(key,address))+'#sixx-property-job='+encodeURIComponent(token),{active:false,insert:true,setParent:true});tell(source+' checking in background.');
      if(!manual&&tab?.close){const finish=()=>{
        const job=propertyJobs().find(j=>j.token===token);
        const verified=sourceResults(savedValue(LISTINGS_KEY,[]),address,Date.now()).filter(s=>s.result);
        if(verified.some(s=>s.source===source)){updatePropertyJob(token,'Matched');return;}
        if(verified.length){updatePropertyJob(token,'Verified by another source');try{tab.close();}catch{}return;}
        if(job&&!propertyJobAllowed(job)){updatePropertyJob(token,'Automatic tabs switched off');try{tab.close();}catch{}return;}
        if(job&&clean(panel?.querySelector('#spa-address')?.value)!==address){updatePropertyJob(token,'Lead changed; check cancelled');try{tab.close();}catch{}return;}
        if(!job||clean(panel?.querySelector('#spa-address')?.value)!==address||Date.now()-job.started>=60000||!/^(Opening search|Reading listing|Waiting for matching property details)$/.test(job.status)){
          try{tab.close();}catch{}if(job&&Date.now()-job.started>=60000)updatePropertyJob(token,'Background check timed out; use Verify');return;
        }
        setTimeout(finish,1000);
      };setTimeout(finish,1000);}
      return token;
    }
    catch{updatePropertyJob(token,'Tab could not open');tell(source+' tab could not open.');}
  }
  // Pure functions are also exercised by the local test suite.
  function homeownerParts(full,first='',last=''){
    if(clean(first)&&clean(last))return {first:titleCase(first),last:titleCase(last),inferred:false};
    const parts=clean(full).split(/\s+/).filter(Boolean);
    return {first:titleCase(parts.length>1?parts.slice(0,-1).join(' '):parts[0]||''),last:titleCase(parts.length>1?parts.at(-1):''),inferred:true};
  }
  function titleCase(value, address=false) {
    return clean(value).split(' ').map(word=>{
      if (address && /^(?:N|S|E|W|NE|NW|SE|SW|USA|PO|AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|ON|BC|QC|AB|MB|NB|NL|NS|NT|NU|PE|SK|YT)$/i.test(word.replace(/,$/,''))) return word.toUpperCase();
      if (/^(?:II|III|IV)$/i.test(word)) return word.toUpperCase();
      if (/^[A-Za-z]\d[A-Za-z]$|^\d[A-Za-z]\d$|^[A-Za-z]\d[A-Za-z]\d[A-Za-z]\d$/i.test(word)) return word.toUpperCase();
      // Preserve intentional mixed capitalization, e.g. McDonald / deVries.
      if (/[a-z]/.test(word) && /[A-Z]/.test(word) && !/^[A-Z][a-z]+[,\.]?$/.test(word)) return word;
      return word.toLowerCase().replace(/(^|[-'’])\p{L}/gu,s=>s.toUpperCase());
    }).join(' ');
  }
  function postal(value) { const s=clean(value).toUpperCase(); return /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/.test(s)?s.replace(/\s/g,''):s.replace(/-\d{4}$/,''); }
  function cleanLeadName(value){return clean(value).replace(/\s*[+*]+\s*$/,'').trim();}
  function distanceFallbackQueries(address){
    const code=String(address).match(/\b[A-Z]\d[A-Z]\s?\d[A-Z]\d\b/i)?.[0];
    const tail=String(address).split(',').slice(1).join(',');
    const city=clean(tail.split(/\b(?:ON|Ontario)\b/i)[0]).replace(/[,\s]+$/,'');
    const result=[];
    if(code)result.push({precision:'postal',code:postal(code),query:code+', Canada'});
    if(city&&/\b(?:ON|Ontario)\b/i.test(tail))result.push({precision:'city',city:city.toLowerCase(),query:city+', Ontario, Canada'});
    return result;
  }
  function areaDistanceCandidate(places,fallback){
    if(!Array.isArray(places))return null;
    const matches=places.filter(p=>{
      const a=p?.address;if(a?.country_code!=='ca'||!Number.isFinite(Number(p.lat))||!Number.isFinite(Number(p.lon)))return false;
      if(fallback.precision==='postal')return postal(a.postcode||'')===fallback.code;
      return (/^(?:Ontario|ON)$/i.test(a.state||'')||a['ISO3166-2-lvl4']==='CA-ON')&&['city','town','village','municipality','suburb','hamlet','neighbourhood','quarter'].some(k=>clean(a[k]).toLowerCase()===fallback.city)&&/^(?:city|town|village|municipality|administrative|suburb|hamlet|neighbourhood|quarter)$/.test(p.addresstype||'');
    });
    return matches.length===1?{place:matches[0],precision:fallback.precision}:null;
  }
  function geocodeMatches(place,address){
    const a=place?.address;if(!a?.house_number||!a.road||!a.postcode)return false;
    const code=[...String(address).matchAll(/\b(?:[A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)\b/gi)].at(-1)?.[0];
    return !!code&&normAddress(clean(a.house_number)+' '+clean(a.road))===normAddress(String(address).split(',')[0])&&postal(a.postcode)===postal(code);
  }
  function distanceCandidate(places,address){
    if(!Array.isArray(places))return null;
    const exact=places.find(p=>geocodeMatches(p,address));
    if(exact)return {place:exact,precision:'address'};
    const parts=String(address).split(','),street=clean(parts[0]);
    const house=street.match(/^(\d+[A-Z]?(?:-\d+[A-Z]?)?)\s+(.+)$/i);
    if(!house||hasExplicitUnit(street))return null;
    const city=clean(parts[1]).replace(/\s+(?:ON|Ontario)\b.*$/i,'').toLowerCase();
    if(!city)return null;
    const candidates=places.filter(p=>{
      const a=p?.address;
      if(!a||a.country_code!=='ca'||!a.road||normAddress(a.road)!==normAddress(house[2]))return false;
      // A different house number is not an approximation of this house.
      if(a.house_number&&clean(a.house_number).toLowerCase()!==house[1].toLowerCase())return false;
      if(![a.city,a.town,a.village,a.municipality,a.suburb].some(v=>clean(v).toLowerCase()===city))return false;
      return /^(?:Ontario|ON)$/i.test(clean(a.state))||a['ISO3166-2-lvl4']==='CA-ON';
    });
    // Ambiguous map locations must not be arbitrarily selected.
    if(candidates.length!==1)return null;
    return {place:candidates[0],precision:candidates[0].address.house_number?'address-review':'street',returnedPostal:candidates[0].address.postcode||''};
  }
  function phone(value) { if (/[x*•]/i.test(value)) return ''; const s=String(value||'').replace(/\D/g,''); return s.length===11&&s[0]==='1'?s.slice(1):s.length===10?s:''; }
  function normAddress(value) {
    const words={st:'street',str:'street',rd:'road',ave:'avenue',av:'avenue',avenu:'avenue',dr:'drive',blvd:'boulevard',boul:'boulevard',ln:'lane',ct:'court',crt:'court',cir:'circle',circ:'circle',cres:'crescent',ter:'terrace',terr:'terrace',pkwy:'parkway',pky:'parkway',pl:'place',hwy:'highway',trl:'trail',sq:'square',pt:'point',pvt:'private',gdns:'gardens',grv:'grove',hts:'heights',hl:'hill',hls:'hills',rdg:'ridge',xing:'crossing',expy:'expressway',fwy:'freeway',tpke:'turnpike',ctr:'center',centre:'center',apt:'unit',apartment:'unit',ste:'suite',n:'north',s:'south',e:'east',w:'west',ne:'northeast',nw:'northwest',se:'southeast',sw:'southwest'};
    const tokens=clean(value).toLowerCase().replace(/[‘’]/g,"'").replace(/[‐‑–]/g,'-').replace(/#/g,' unit ').replace(/[.,]/g,'').split(/\s+/);
    // St before a proper street name is Saint, not the Street suffix.
    // Preserve the suffix meaning in Main St and named-letter streets such as N St.
    const nameStart=/^\d+[a-z]?(?:-\d+[a-z]?)?$/.test(tokens[0])?(/^(?:n|s|e|w|ne|nw|se|sw|north|south|east|west|northeast|northwest|southeast|southwest)$/.test(tokens[1])?2:1):-1;
    return tokens.map((x,i)=>x==='st'&&i===nameStart&&tokens[i+1]&&!words[tokens[i+1]]?'saint':words[x]||x).join(' ');
  }
  function compareCandidate(row,lead) {
    const differences=[];
    const first=clean(lead.nameParts?.first||lead.firstName),last=clean(lead.nameParts?.last||lead.lastName);
    const mine=cleanLeadName(lead.name||first+' '+last).toLowerCase();
    const theirsName=cleanLeadName(clean(row.FirstName)+' '+clean(row.LastName)).toLowerCase();
    if (!mine || !(lead.name||first&&last) || !clean(row.FirstName) || !clean(row.LastName) || mine!==theirsName) differences.push('full name missing or different');
    if (!lead.street || !row.Address || normAddress(row.Address)!==normAddress(lead.street)) differences.push('address / unit');
    const knownPostals=[lead.zip,...(!lead.uncertain&&lead.physicalZip?[lead.physicalZip]:[])].filter(Boolean).map(postal);
    if (!row.Zip || !knownPostals.includes(postal(row.Zip))) differences.push('ZIP / postal code');
    const theirs=[row.Phone,row.CellPhone,row.WorkPhone].map(phone).filter(Boolean);
    if (!lead.phones.length || !lead.phones.some(p=>theirs.includes(p))) differences.push('phone missing or different');
    return {id:String(row.LeadID),strong:!differences.length,differences};
  }
  function duplicateIdentityLead(rows,current){
    if(current.phones.length)return current;
    const own=rows.filter(r=>r&&String(r.LeadID)===String(current.id)).map(r=>{
      const phones=[...new Set([r.Phone,r.CellPhone,r.WorkPhone].map(phone).filter(Boolean))];
      const enriched={...current,phones};
      return phones.length&&compareCandidate(r,enriched).strong?enriched:null;
    }).filter(Boolean);
    // Never borrow a candidate's phone or infer it from a name/address-only match.
    return own.length===1?own[0]:current;
  }
  function centralGta(region) { const text=clean(region).replace(/[–—_-]/g,' '); return /\b(?:central\s*gta|gta\s*:?\s*central)\b/i.test(text) && !easternGta(text); }
  function easternGta(region) {return /\b(?:(?:east|eastern)\s*(?:gta|toronto)|(?:gta|toronto)\s*:?\s*(?:east|eastern))\b/i.test(clean(region).replace(/[–—_-]/g,' '));}
  function ambiguousToronto(region) {return /\b(?:toronto|gta)\b/i.test(region)&&!centralGta(region)&&!easternGta(region);}
  function effectiveRegion(region) {
    // Enabled+ includes the signed-in agent before the final separator.
    return clean(region).split(/\s+\|\s+/).map(part=>/^@/.test(part)?part.split(' - ').at(-1):part).filter((v,i,a)=>v&&a.indexOf(v)===i).join(' | ');
  }
  function gtaMarket(region) {return /\b(?:toronto|gta|greater\s+toronto(?:\s+area)?)\b/i.test(clean(region).replace(/[–—_-]/g,' '))||centralGta(region);}
  function territoryFromColor(color){
    const value=clean(color).toLowerCase().replace(/\s+/g,'');
    return ['blue','#0000ff','rgb(0,0,255)'].includes(value)?'Central GTA':['green','#008000','rgb(0,128,0)'].includes(value)?'Eastern GTA':'';
  }
  function captureTerritories(doc=document){
    const market=effectiveRegion(doc.querySelector('input[id$="_radcmbStores_Input"]')?.value||doc.querySelector('#selectedstorename')?.textContent||'');
    if(!gtaMarket(market))return;
    let records={};try{records=JSON.parse(localStorage.getItem('sixx-gta-territories-v1')||'{}');}catch{}
    for(const a of doc.querySelectorAll('a[href*="LeadLockHandler"]')){
      const id=new URL(a.getAttribute('href'),location.origin).searchParams.get('L');
      const city=a.closest('table')?.rows?.[1]?.cells?.[0];
      const territory=territoryFromColor(city?.style.color);
      if(id&&territory)records[id]={territory,at:Date.now(),source:'calendar city color'};
    }
    records=Object.fromEntries(Object.entries(records).filter(([,r])=>Date.now()-r.at<86400000).slice(-1000));
    try{localStorage.setItem('sixx-gta-territories-v1',JSON.stringify(records));}catch{}
  }
  function leadTerritory(id,region){
    if(!gtaMarket(region))return '';
    if(/\b(?:east|eastern|north|northern)\b/i.test(region))return region;
    if(centralGta(region))return 'Central GTA';
    try{const r=JSON.parse(localStorage.getItem('sixx-gta-territories-v1')||'{}')[id];if(r&&Date.now()-r.at<86400000)return r.territory;}catch{}
    return '';
  }
  function distanceEligible(current){return !!current&&canadianLead(current)&&centralGta(current.territory||current.region);}
  const territoryLookups=new Map();
  async function discoverTerritory(){
    if(!lead||!gtaMarket(lead.region)||lead.territory)return;
    const id=lead.id,previous=territoryLookups.get(id);
    if(previous&&(previous.pending||previous.retryAt>Date.now()))return;
    const lookup={pending:true,retryAt:Date.now()+60000};territoryLookups.set(id,lookup);
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000);
    try{
      const response=await fetch('/WebForms/AppointmentCalendar.aspx',{credentials:'same-origin',signal:abort.signal});
      if(!response.ok)return;
      captureTerritories(new DOMParser().parseFromString(await response.text(),'text/html'));
      lookup.retryAt=Date.now()+300000;
      if(lead?.id===id&&leadTerritory(id,lead.region))schedule();
    }catch{}finally{clearTimeout(timer);lookup.pending=false;}
  }
  function canadianLead(current){
    const code=clean(current.zip),address=clean(current.address);
    if(/^\d{5}(?:-\d{4})?$/.test(code))return false;
    if(/\b[A-Z]\d[A-Z]\s?\d[A-Z]\d\b/i.test(code+' '+address))return true;
    if(/\b\d{5}(?:-\d{4})?\s*$/.test(address))return false;
    return gtaMarket(current.region)||/\bcanada\b/i.test(current.region||'');
  }
  function assessmentPropertyType(notes) {
    const values=[...notes.matchAll(/\bProperty\s*Type\s*:\s*([^|\n]+)/gi)].map(m=>clean(m[1]));
    const unique=[...new Set(values)];
    return unique.length===1?unique[0]:unique.length>1?'Conflicting assessment types: '+unique.join(' / '):'';
  }
  function listingIdentity(address) {
    const code=[...String(address).matchAll(/\b(?:[A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)\b/gi)].at(-1)?.[0];
    const street=clean(String(address).split(',')[0]);
    const locality=clean(String(address).slice(String(address).indexOf(',')+1).replace(code||'','').replace(/\b(?:USA|United States|Canada)\b/gi,''));
    return code&&String(address).includes(',')&&locality&&/^\d+[A-Z]?(?:-\d+[A-Z]?)?\s/i.test(street)?normAddress(street)+'|'+normAddress(locality)+'|'+postal(code):'';
  }
  function parseRedfinFacts(address,rows,facts,url,now) {
    const propertyRows=rows.map(clean).filter(s=>/Property Type\s*$/i.test(s));
    const types=[...new Set(propertyRows.map(s=>clean(s.replace(/Property Type\s*$/i,''))))];
    const styles=facts.filter(s=>/^Style\s*:/i.test(s)).map(s=>clean(s.replace(/^Style\s*:/i,'')));
    const developments=facts.filter(s=>/^(?:Subdivision(?: Name)?|Development(?: Name)?|Community Name|HOA Name|Association Name)\s*:/i.test(s)).map(clean);
    const identity=listingIdentity(address);
    if(!identity||types.length!==1||!types[0])return null;
    return {identity,address:clean(address),type:types[0],style:styles.join(' / '),development:[...new Set(developments)].join('; '),url,source:'Redfin',readAt:now};
  }
  function usableListing(result,address,now) {
    if(!result||typeof result.type!=='string'||!clean(result.type)||!Number.isFinite(result.readAt)||now-result.readAt>15*60*1000||result.readAt>now+1000||!listingIdentity(address)||result.identity!==listingIdentity(address)||listingIdentity(result.address)!==listingIdentity(address))return false;
    try {return listingSource(result.url)===result.source&&!!result.source;}catch{return false;}
  }
  function listingSource(url) {
    try {const u=new URL(url);if(u.protocol!=='https:')return '';if(['www.redfin.ca','www.redfin.com'].includes(u.hostname)&&u.pathname.includes('/home/'))return 'Redfin';if(u.hostname==='www.zillow.com'&&u.pathname.startsWith('/homedetails/'))return 'Zillow';if(u.hostname==='www.realtor.com'&&u.pathname.startsWith('/realestateandhomes-detail/'))return 'Realtor.com';}catch{}return '';
  }
  function parseVisibleListing(address,types,details,url,now) {
    const source=listingSource(url),identity=listingIdentity(address);
    const values=[...new Set(types.map(propertyLabel).filter(v=>/^(?:condo(?:minium)?|town\s*(?:house|home)|single[ -]?family(?: residential| home| residence)?|multi[ -]?family(?: home)?|apartment|manufactured(?: home)?|mobile(?: home)?|manufactured\s*\/\s*mobile|co[ -]?op|duplex|triplex|land|vacant land)(?:s)?$/i.test(v)))];
    if(!source||!identity||values.length!==1)return null;
    return {identity,address:clean(address),type:values[0],style:'',development:details.filter(s=>/^(?:Subdivision(?: Name)?|Development(?: Name)?|Community Name|HOA Name|Association Name)\s*:/i.test(s)).map(clean).join('; '),url,source,readAt:now};
  }
  function sourceResults(records,address,now) {
    const valid=Array.isArray(records)?records.filter(r=>usableListing(r,address,now)):[];
    return ['Zillow','Redfin','Realtor.com'].map(source=>({source,result:valid.filter(r=>r.source===source).sort((a,b)=>b.readAt-a.readAt)[0]||null}));
  }
  function propertyLabel(value){
    const v=clean(value);
    if(/^single[ -]?family(?: residential| home| residence)?$/i.test(v))return 'Single family home';
    if(/^multi[ -]?family(?:\s*(?:home|residential|residence))?(?:\s*\(\s*\d+\s*[-–]\s*\d+\s*units?\s*\))?$/i.test(v))return 'Multifamily home';
    if(/^town\s*(?:house|home)$/i.test(v))return 'Townhouse';
    if(/^condo(?:minium)?$/i.test(v))return 'Condo';
    if(/^(?:manufactured\s*(?:home|housing|on land)|mobile\s*\/\s*manufactured(?:\s+home)?|manufactured\s*\/\s*mobile(?:\s+home)?)$/i.test(v))return 'Manufactured home';
    return v;
  }
  function structuredHousing(data,url,address,now){
    const queue=[data],found=[];let count=0;
    while(queue.length&&count++<100){const n=queue.shift();if(!n||typeof n!=='object')continue;if(Array.isArray(n)){queue.push(...n.slice(0,50));continue;}
      for(const key of ['@graph','mainEntity','about','itemOffered'])if(n[key])queue.push(n[key]);
      const a=n.address;if(!a||typeof a!=='object'||!a.streetAddress||!a.postalCode)continue;
      const full=clean(a.streetAddress)+', '+clean(a.addressLocality)+' '+clean(a.addressRegion)+' '+clean(a.postalCode);
      if(listingIdentity(full)!==listingIdentity(address))continue;
      const types=Array.isArray(n['@type'])?n['@type']:[n['@type']];
      const labels=[typeof n.accommodationCategory==='string'?n.accommodationCategory:'',...types.map(t=>t==='SingleFamilyResidence'?'Single family home':t==='Apartment'?'Apartment':'')].filter(Boolean);
      const r=parseVisibleListing(full,labels,[],url,now);if(r)found.push(r);
    }
    return found.length&&new Set(found.map(r=>r.type)).size===1?found[0]:null;
  }
  function calendarAssignment(href,rows,now) {
    let url;try{url=new URL(href,'https://www.enabledplus.com');}catch{return null;}
    const id=url.searchParams.get('L'),r=rows.map(clean);
    if(url.origin!=='https://www.enabledplus.com'||!/^\d+$/.test(id||'')||r.length<5||!/^\d{1,2}:\d{2}\s*[AP]M$/i.test(r[2])||!/^Schedule Measure$/i.test(r[4]))return null;
    const name=r[3];
    if(!/^[\p{L}][\p{L} .'-]{1,98}$/u.test(name)||/^(?:unconfirmed|confirmed|unassigned|not assigned|pending|none|cancelled|canceled|tbd)$/i.test(name))return null;
    return {id,name,readAt:now};
  }
  function validCalendarAssignment(record,id,now) {
    return !!record&&record.id===id&&typeof record.name==='string'&&record.name.length>1&&Number.isFinite(record.readAt)&&now>=record.readAt&&now-record.readAt<15*60*1000;
  }
  function consultantFromPairs(pairs) {
    const names=pairs.filter(p=>/^(?:assigned\s+)?(?:design consultant|sales rep(?:resentative)?)\s*:?$/i.test(clean(p.label))).map(p=>clean(p.value)).filter(v=>v&&!/^(?:none|unassigned|not assigned|choose|select|n\/a|pending|tbd)$/i.test(v)&&v.length<100);
    const unique=[...new Set(names)];return unique.length===1?unique[0]:'';
  }
  function parseRouteDistance(text) {
    const matches=[...String(text).matchAll(/\b(\d+(?:,\d{3})*(?:\.\d+)?)\s*(km|miles|mi)\b/g)];
    if(matches.length!==1)return null;
    const km=Number(matches[0][1].replace(/,/g,''))*(matches[0][2]==='km'?1:1.609344);
    return Number.isFinite(km)&&km>=0?km:null;
  }
  function routeRecordValid(r,address,now) {
    return !!r&&!!listingIdentity(address)&&r.identity===listingIdentity(address)&&r.origin==='L5N2X5'&&r.avoidTolls===true&&Number.isFinite(r.km)&&r.km>=0&&Number.isFinite(r.readAt)&&r.readAt<=now&&now-r.readAt<15*60*1000;
  }
  function manufacturedType(value) {return /\b(?:manufactured|mobile)\b/i.test(clean(value).replace(/\b(?:not|no|non)\s*[-:]?\s*(?:a\s+)?(?:manufactured|mobile)(?:\s+home)?/gi,''));}
  function condoSignal(value) {
    const text=clean(value).replace(/\b(?:not|no|non)\s*[-:]?\s*(?:a\s+)?(?:condo(?:minium)?|town\s*(?:house|home)|apartment)(?:s)?\b/gi,'');
    return /\b(?:condo(?:minium)?s?|town\s*(?:house|home)s?|row\s*(?:house|home)s?|apartments?|multi[ -]?unit)\b/i.test(text);
  }
  function hasExplicitUnit(address) {
    const text=clean(address);
    const tokens=[...text.matchAll(/(?:\b(?:unit|apt|apartment|suite|ste)\.?\s*[:#-]?\s*|#\s*)([a-z0-9]+(?:-[a-z0-9]+)?)\b/gi)].map(m=>m[1]);
    return tokens.some(v=>!/^(?:na|none|unknown|tbd|not|no|is|number|needed|required)$/i.test(v)&&(/\d/.test(v)||/^[a-z]$/i.test(v))&&!(/^(?:n)$/i.test(v)&&/\bn\s*\/\s*a\b/i.test(text)));
  }
  function unitWarning(address,leadType,manualType,listingTypeValue,notesHint) {
    const sources=[];
    if(condoSignal(leadType))sources.push('Enabled+ property type');
    if(condoSignal(manualType))sources.push('your listing selection');
    if(condoSignal(listingTypeValue))sources.push('matching property listing');
    if(notesHint)sources.push('lead notes');
    return {show:sources.length>0&&!hasExplicitUnit(address),sources};
  }
  function propertyCheckSummary(records,state,leadType=''){
    const types=[...new Set(records.map(r=>propertyLabel(r.type).toLowerCase()))];
    const statuses=Object.values(state?.statuses||{});
    const mismatch=statuses.some(s=>/^Address mismatch/.test(s));
    if(types.length>1)return {label:'Property types disagree · Review',warning:'Property types disagree · Review'};
    if(records.length)return {label:propertyLabel(records[0].type)+' · Verified via '+[...new Set(records.map(r=>r.source||'listing'))].join(', '),warning:mismatch?'Other listing address differs · Review':''};
    if(statuses.some(s=>s==='Checking'||s==='Queued'))return {label:'Checking property…',warning:mismatch?'Listing address differs · Review':''};
    if(leadType)return {label:propertyLabel(leadType)+' · Lead only, unverified',warning:mismatch?'Listing address differs · Review':''};
    if(mismatch)return {label:'Address mismatch · Review',warning:'Listing address differs · Review'};
    if(statuses.some(s=>s==='Checking'||s==='Queued'))return {label:'Checking property type…',warning:''};
    return {label:'Unavailable · Property type unverified',warning:''};
  }
  function addressDifferences(expected,actual){
    const parts=value=>{
      const text=clean(value),code=[...text.matchAll(/\b(?:[A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)\b/gi)].at(-1)?.[0]||'';
      const chunks=text.split(',');const street=clean(chunks.shift());
      const locality=clean(chunks.join(' ').replace(code,'').replace(/\b(?:USA|United States|Canada)\b/gi,''));
      const region=locality.match(/\b[A-Z]{2}\s*$/)?.[0]?.trim()||'';
      return {street,city:clean(region?locality.slice(0,-region.length):locality),region,zip:code};
    };
    if(!listingIdentity(expected)||!listingIdentity(actual))return [];
    const a=parts(expected),b=parts(actual),out=[];
    for(const [key,label] of [['street','Street / unit'],['city','Town / city'],['region','State / province'],['zip','ZIP / postal code']]){
      if((key==='zip'?postal(a[key])!==postal(b[key]):normAddress(a[key])!==normAddress(b[key])))out.push({label,lead:a[key]||'Not shown',listing:b[key]||'Not shown'});
    }
    return out;
  }
  function saveListingMismatch(expected,actual,url){
    const differences=addressDifferences(expected,actual),source=listingSource(url);if(!source||!differences.length)return;
    const key='sixx-property-address-differences-v1',old=savedValue(key,[]),now=Date.now();
    saveValue(key,[{expected,actual,url,source,differences,readAt:now},...(Array.isArray(old)?old.filter(r=>r&&now-r.readAt<900000&&!(r.expected===expected&&r.source===source)):[])].slice(0,30));
  }
  function listingAddressMismatch(expected,actual){
    const wanted=listingIdentity(expected),found=listingIdentity(actual);
    return !!wanted&&!!found&&wanted!==found;
  }
  // Made by Montana. History extraction adapted from our Not Home Guard.
  function yellowNoteFlags(notes){
    // Saved Confirmation Wiki: Confirming Appts > Lead Time; Taking Chances on Leads/Red Flags;
    // Types of Appts > Online Scheduled Appointments; Hatch Leads. Review prompts, not eligibility decisions.
    // Under-5 age is a user-requested review flag, not a wiki-backed automatic rejection.
    const rules=[
      ['Mobile/manufactured home', /\b(?:mobile\s*home|manufactured\s*(?:home|housing)|trailer\s*home)\b/i],
      ['Under 5 years old', /\b(?:(?:under|less than|younger than)\s*(?:five|5)\s*(?:years?|yrs?)|(?<![\d.])(?:[0-4](?:\.\d+)?|zero|one|two|three|four)\s*[- ]?\s*(?:years?|yrs?|y\/?o)\s*(?:old)?\b)/i],
      ['Insurance', /\binsurance\b/i],
      ['Broken/damaged', /\b(?:broken|breakage|cracked|shattered|smashed|damaged|damage|rotting|rotted|rot|leaking|leaks?|won['’]?t\s+(?:open|close)|does(?:n['’]?t| not)\s+(?:open|close))\b/i],
      ['Repair/service request', /\b(?:needs?\s+(?:a\s+)?(?:repair|fix|service)|repairs?|repairing|glass[- ]only|glass replacement|replace\s+(?:only\s+)?(?:the\s+)?(?:glass|hardware|crank|lock)|fix\s+(?:the\s+)?(?:window|door|glass|lock|hardware))\b/i],
      ['Fire/storm damage · Review lead time', /\b(?:(?:house|home|building)\s+fire|fire\s+damage|storm\s+damage|hurricane|flood(?:ed|ing|\s+damage)?|(?:home|house)\s+(?:burned|burnt)|hail\s+damage)\b/i],
      ['Moving/for sale · Review lead time', /\b(?:moving|for sale|selling\s+(?:the\s+)?(?:home|house|property)|flipping\s+(?:a\s+|the\s+)?(?:home|house|property))\b/i],
      ['Urgent timeline · Review lead time', /\b(?:asap|urgent|immediate(?:ly)?|(?:need|want|done|install\w*|replace\w*)[^.;!?]{0,35}\b(?:next week|this week|within\s+\d+\s+(?:days?|weeks?)|in\s+(?:one|two|\d+)\s+(?:days?|weeks?)))\b/i],
      ['Construction/renovation', /\b(?:construction|renovat(?:ion|ions|ing|e)|remodel(?:ing|ling)?)\b/i],
      ['Sunroom/porch', /\b(?:sun\s?room|porch)\b/i],
      ['Rental/commercial property', /\b(?:rental|tenant|commercial\s*(?:property|building)?|rented)\b/i],
      ['Ownership needs review', /\b(?:not\s+(?:the\s+)?(?:owner|homeowner)|(?:property\s*owner|home\s*owner|owns?\s+(?:the\s+)?property)\s*[:?=\-]?\s*no\b|(?:wife|husband|parents?|mother|father)\s+owns?)\b/i],
      ['Historic/Class A', /\b(?:historic(?:al)?|class\s*a)\b/i],
      ['Condo/townhouse · Review requirements', /\b(?:condo(?:minium)?|town\s*(?:house|home))\b/i]
    ];
    const fragments=String(notes||'').replace(/Previous Interactions:[\s\S]*?-{5,}/gi,'').split(/(?:[\n;!?]+|\.\s+)/).map(clean).filter(Boolean);
    return rules.flatMap(([label,pattern])=>{
      const evidence=fragments.filter(text=>{
        if(label==='Repair/service request'&&/\b(?:do not|don['’]?t|cannot|can['’]?t|no)\s+(?:offer\s+)?(?:fix|service|repairs?)|\bfull\s+replacement\s+only/i.test(text)&&! /\b(?:needs?|wants?|requests?|looking for)\s+(?:a\s+)?(?:repairs?|service|fix)/i.test(text))return false;
        if(label==='Historic/Class A'&&/\bclass\s*a\s*(?:[-:–]\s*)?(?:ok(?:ay)?|cleared|approved)\b/i.test(text)&&!/\bhistoric(?:al)?\b/i.test(text))return false;
        const positive=text.replace(/\b(?:not|no|non)\s*[-:]?\s*(?:a\s+)?(?:mobile\s*home|manufactured\s*(?:home|housing)|insurance(?:\s+claim)?|broken|damage[d]?|cracks?|leaks?|rot|under\s*5\s*years?(?:\s*old)?)\b/gi,'');
        // Ignore explicitly negated matches, but "not the owner" is itself a concern.
        const matches=[...positive.matchAll(new RegExp(pattern.source,'gi'))];
        return matches.some(match=>label==='Ownership needs review'||!/(?:\bno|\bnot|\bwithout)\s+(?:(?:a|any|an|longer)\s+)?$/.test(positive.slice(Math.max(0,match.index-24),match.index).toLowerCase()));
      });
      return evidence.length?[{label,evidence:[...new Set(evidence)].join(' · ')}]:[];
    });
  }
  function companyInteractionSummary(notes){
    return String(notes||'').match(/Previous Interactions:\s*([\s\S]*?)-{5,}/i)?.[1]?.trim().slice(0,6000)||'';
  }
  function historyResults(rows){
    const unique=rows.filter((r,i,all)=>all.findIndex(o=>o.dateText===r.dateText&&o.history===r.history&&o.doneBy===r.doneBy)===i);
    return {loadedCount:unique.length,rows:unique.filter(r=>/^(?:not\s+home|no\s+demo|demo\s+no\s+sale|dns)$/i.test(clean(r.history))),notHomes:unique.filter(r=>/^not\s+home$/i.test(clean(r.history))),noDemos:unique.filter(r=>/^no\s+demo$/i.test(clean(r.history))),demoNoSales:unique.filter(r=>/^(?:demo\s+no\s+sale|dns)$/i.test(clean(r.history)))};
  }
  function historyGuidance(results){
    const notes=[];
    if(results.notHomes.length>=2)notes.push('STOP — 2+ Not Homes: do not message-confirm. Contact Confirm Leaders in Cutting Edge before proceeding. Call the homeowner and review the result notes; a call alone does not replace leader review.');
    else if(results.notHomes.length)notes.push('1 Not Home: verify setter/source eligibility, including proxy restrictions. Under the saved confirmation guide, same-day/next-day may use message confirmation; two or more days out requires Reply C or live confirmation. Source-specific rules still apply.');
    if(results.notHomes.length>=2)notes.push('Rep Getting No Answer / reschedule replies only: with 2+ prior Not Homes, do not offer a reschedule; follow the Not Home Reply Guide and Andersen referral instructions. This is separate from confirmation leader review.');
    if(results.noDemos.length)notes.push('No Demo: read every No Demo result note. Address each red flag with the homeowner before confirming; do not assume a new appointment resolves the previous issue. If the notes are unclear, ask a leader.');
    if(results.demoNoSales.length>=2)notes.push('2+ Demo No Sales: do not message-confirm. Speak with the homeowner and establish whether this is the same project and when it was quoted.');
    else if(results.demoNoSales.length)notes.push('Demo No Sale: verify the project and prior quote date before confirming.');
    if(results.demoNoSales.length>=2&&results.notHomes.length)notes.push('Price-increase review (saved Not Home tool guidance): multiple Demo No Sales plus a Not Home. Check whether this is the same project and verify the actual quote date. Same-project quote over one year old: have the price-increase conversation before confirming. Within one year: follow the sales-rep or sales-manager escalation process. Unknown date, exactly one year, different project, or conflicting instructions: ask a leader. History-entry dates and result counts do not establish quote age.');
    return notes;
  }
  function openOriginalHistory(){
    const pill=document.getElementById('leadHistoryPill'),popup=document.getElementById('leadHistoryPopup');
    if(!pill){notice('Optional Appointment History tool not detected. This tool reads history independently; use the list here and original lead notes.');return;}
    if(!popup||popup.getClientRects().length===0)pill.click();
  }
  function readAppointmentHistory(){
    const rows=[...document.querySelectorAll('.history tr')].map(row=>{
      const date=row.querySelector('.datecolumn'),result=row.querySelector('.historycolumn'),by=row.querySelector('.donebycolumn');
      return date&&result?{dateText:clean(date.textContent),history:clean(result.textContent),doneBy:clean(by?.textContent)}:null;
    }).filter(Boolean);
    return historyResults(rows);
  }
  function refreshHistory(){
    if(!panel||!lead)return;
    const box=panel.querySelector('#spa-history');if(!box)return;
    const companySummary=companyInteractionSummary(lead.yellowNotes);
    const result=readAppointmentHistory(),noteFlags=yellowNoteFlags(lead.yellowNotes),fingerprint=JSON.stringify([lead.id,result,noteFlags,companySummary]);
    setHistoryAlarm(result.rows.length||noteFlags.length?JSON.stringify([lead.id,result.rows,noteFlags]):'');
    if(box.dataset.history===fingerprint)return;box.dataset.history=fingerprint;
    const total=result.rows.length+noteFlags.length;
    let bubble=panel.querySelector('#spa-history-bubble');if(!bubble){bubble=document.createElement('button');bubble.id='spa-history-bubble';bubble.type='button';panel.querySelector('.spa-heading').append(bubble);}
    bubble.hidden=!total;bubble.textContent='History review · '+total;bubble.setAttribute('aria-label',total+' appointment result flags. Open history review');
    bubble.onclick=()=>{if(panel.dataset.mini==='true')panel.querySelector('[data-action=mini]').click();const section=panel.querySelector('#spa-history')?.closest('details');if(section)section.open=true;panel.querySelector('#spa-history')?.scrollIntoView({block:'nearest'});};
    let urgent=panel.querySelector('#spa-history-priority');
    if(!urgent){urgent=document.createElement('div');urgent.id='spa-history-priority';panel.prepend(urgent);}
    urgent.hidden=!total;panel.dataset.historyAlert=String(!!total);
    renderHistoryPings(urgent,result.rows,bubble,noteFlags);
    applySectionOrder();
    const summary=result.loadedCount?`${result.notHomes.length} Not Home · ${result.noDemos.length} No Demo · ${result.demoNoSales.length} Demo No Sale`:'History unavailable or no readable rows. Review the original history; this is not clearance.';
    box.innerHTML='<p><strong>'+esc(summary)+'</strong></p><details><summary>Results &amp; guidance</summary><div class="spa-history-scroll" role="region" aria-label="History issues and guidance" tabindex="0">'+
      noteFlags.map(f=>'<p class="status"><strong>'+esc('Red flag · Yellow box notes: '+f.label)+'</strong><br>'+esc(f.evidence)+'</p>').join('')+
      historyGuidance(result).map(text=>'<p class="status">'+esc(text)+'</p>').join('')+
      (result.rows.length?'<small>Read directly from this lead. Dates are history-entry dates; full result notes remain in the original lead history.</small>'+result.rows.map(r=>'<p class="status"><strong>'+esc(r.history)+'</strong><br>'+esc(r.dateText)+'<br><small>'+esc(r.doneBy)+'</small></p>').join(''):result.loadedCount?'<p>No matching outcomes in the readable history. This is not confirmation clearance.</p>':'<p>Waiting for readable history on the lead.</p>')+
      '</div></details>'+(companySummary?'<details><summary>Company interaction summary</summary><small>Read from yellow-box notes; may be stale. Original result records take priority.</small><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit">'+esc(companySummary)+'</pre></details>':'')+'<details><summary>Guidance sources</summary><small>Based on the saved company guidance reviewed September 8, 2026 and your Not Home tool. Open the current guides if instructions have changed; unresolved cases need leader review.</small><div class="row"><a href="https://confirmdailycalender.netlify.app/not-home-guide" target="_blank" rel="noopener noreferrer">Not Home confirmation guide</a><a href="https://confirmdailycalender.netlify.app/not-home-reply-guide" target="_blank" rel="noopener noreferrer">Not Home reply guide</a></div></details><button type="button" data-open-history>Open Appointment History tool (optional)</button>';
    box.onclick=e=>{if(e.target.closest?.('[data-open-history]'))openOriginalHistory();};
  }
  function headerSummary(current,distance) {
    const km=distance?.km;
    const types=[...new Set((current.listingTypes||[]).map(propertyLabel).filter(Boolean))];
    const label=types.length>1?'Property types differ':types[0]||current.type||'Property type unverified';
    const property=current.propertyCheck?.label||(types.length?titleCase(label):current.type?titleCase(propertyLabel(current.type))+' · Lead only, unverified':label);
    return {title:effectiveRegion(current.region)||'Region unavailable',
      detail:distanceEligible(current)?(Number.isFinite(km)?km.toFixed(1)+' km · '+(['address-review','street','postal','city'].includes(distance.precision)?(distance.precision==='address-review'?'Postal differs · Verify address':distance.precision==='street'?'Street estimate · Verify route':distance.precision==='postal'?'Postal-area estimate · Verify house':'City-area estimate · Verify house'):(distance.estimated?'Estimated drive':'Maps distance')+(gtaMarket(current.region)?' · '+(km>150?'Above Central cutoff':km>147?'Near Central cutoff':'Below Central cutoff'):' · From Mississauga')):distance?.error?'Lookup unavailable':'Checking distance…'):property,
      over:distanceEligible(current)&&gtaMarket(current.region)&&Number.isFinite(km)&&km>150&&!['address-review','street','postal','city'].includes(distance.precision)};
  }
  function distanceStatus(km) { return !Number.isFinite(km)||km<0?'unknown':km>150?'over':km>147?'near':'within'; }
  function typeComparison(a,b) {
    const type=v=>/town\s*(?:home|house)/i.test(v)?'town':/condo/i.test(v)?'condo':/single[ -]?family|^sf$/i.test(v)?'single':/multi[ -]?family|duplex|triplex/i.test(v)?'multi':/manufactured|mobile/i.test(v)?'mobile':'';
    const x=type(a),y=type(b);
    if(!x||!y)return {tone:'',text:'Property type not fully identified; review manually.'};
    if(x===y)return {tone:'green',text:'Property-type labels agree.'};
    if([x,y].includes('condo'))return {tone:'',text:'Condo describes ownership and may coexist with building-type labels; review rather than assuming a mismatch.'};
    return {tone:'red',text:'Different property-type labels: review the source and Enabled+ before proceeding.'};
  }
  function routeUrl(address) { return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent('L5N 2X5, Mississauga, Ontario, Canada')+'&destination='+encodeURIComponent(address)+'&travelmode=driving&avoid=tolls'; }
  function searchUrl(source,address) {
    if(source==='maps') return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address);
    const domains={zillow:'zillow.com',redfin:/\b[A-Z]\d[A-Z]\s?\d[A-Z]\d\b/i.test(address)?'redfin.ca':'redfin.com',realtor:'realtor.com'};
    return 'https://www.google.com/search?q='+encodeURIComponent('site:'+domains[source]+' '+address);
  }
  function physicalAddress(street,cityLine,notes) {
    const hits=[...notes.matchAll(/\b(?:real|actual|original|physical|correct)\s+(?:zip|postal)(?:\s*code)?\s*(?:is\s*)?[:=#-]?\s*([A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)\b/gi)].map(m=>m[1].toUpperCase());
    for(const m of notes.matchAll(/\b(?:zip|postal)(?:\s*code)?\s+(?:was\s+)?changed\s+from\s+([A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)\s+to\s+(?:[A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)/gi)) hits.push(m[1]);
    const unique=[...new Set(hits.map(postal))];
    const routing=unique.length>0||/(?:zip|postal)[^.\n]{0,45}(?:changed|capacity|routing|do not change)|do not change[^.\n]{0,25}(?:zip|postal)/i.test(notes);
    const strip=cityLine.replace(/\b(?:[A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)\b/gi,'').trim();
    return {routing,physicalZip:unique.length===1?unique[0]:postal(cityLine.match(/\b(?:[A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)\b/i)?.[0]||''),uncertain:routing&&unique.length!==1,address:clean(street+', '+(routing?strip:cityLine)+(routing&&unique.length===1?' '+hits[0]:''))};
  }
  let panel,identity='',generation=0,controller,lead,windowSync=false,saveTimer,scanTimer;
  const distances=new Map();
  const HISTORY_SOUND_KEY='sixx-property-history-sound-v1';
  function renderHistoryPings(urgent,rows,bubble,noteFlags=[]){
    const counts=historyResults(rows);
    const labels=[counts.notHomes.length?'Not Home ×'+counts.notHomes.length:'',counts.noDemos.length?'No Demo ×'+counts.noDemos.length:'',counts.demoNoSales.length?'Demo No Sale ×'+counts.demoNoSales.length:''].filter(Boolean);
    if(noteFlags.length)labels.push('Notes to review ×'+noteFlags.length);
    urgent.title=noteFlags.map(f=>f.label+': '+f.evidence).join('\n');
    urgent.innerHTML=labels.length?'<button type="button" class="spa-alert-strip" aria-label="Appointment history warnings: '+esc(labels.join(', '))+'. Open dates and guidance" title="Open history dates and guidance">'+labels.map(label=>'<strong class="spa-alert-chip">'+esc(label)+'</strong>').join('')+'</button>':'';
    urgent.hidden=!labels.length;
    urgent.onclick=()=>{bubble?.onclick?.();const details=panel?.querySelector('#spa-history details');if(details)details.open=true;};
  }
  let historyAlarmKey='',historyAcknowledged='',historySoundTimer=null,historyAudio=null,historyTone=null;
  function historySoundEnabled(){return savedValue(HISTORY_SOUND_KEY,false)===true;}
  function historySoundAllowed(){return !document.getElementById?.('ep-nh-guard')&&!!historyAlarmKey&&historyAlarmKey!==historyAcknowledged&&historySoundEnabled()&&!document.hidden&&document.hasFocus();}
  function stopHistorySound(){
    if(historySoundTimer!==null){clearInterval(historySoundTimer);historySoundTimer=null;}
    if(historyTone){try{historyTone.stop();}catch{}historyTone=null;}
  }
  function historyBeep(){
    if(!historySoundAllowed()){stopHistorySound();return;}
    if(!historyAudio||historyAudio.state!=='running')return;
    try{const tone=historyAudio.createOscillator(),volume=historyAudio.createGain(),now=historyAudio.currentTime;
      tone.type='sine';tone.frequency.value=660;volume.gain.setValueAtTime(0,now);volume.gain.linearRampToValueAtTime(.08,now+.02);volume.gain.linearRampToValueAtTime(0,now+.3);
      tone.connect(volume);volume.connect(historyAudio.destination);historyTone=tone;tone.onended=()=>{tone.disconnect();volume.disconnect();if(historyTone===tone)historyTone=null;};tone.start();tone.stop(now+.32);
    }catch{stopHistorySound();}
  }
  function updateHistorySound(){
    const mute=panel?.querySelector('#spa-history-sound'),ack=panel?.querySelector('#spa-history-ack');
    const audioStatus=panel?.querySelector('#spa-audio-status');
    if(audioStatus)audioStatus.textContent=!historySoundEnabled()?'Sound off':!historyAlarmKey?'Sound on · No history flags':historyAlarmKey===historyAcknowledged?'Current alert acknowledged':document.hidden||!document.hasFocus()?'Sound paused · Tab inactive':historyAudio?.state!=='running'?'Sound on · Click here to unlock audio':'Sound on · History alert active';
    if(mute){mute.textContent=historySoundEnabled()?'Mute sound':'Enable sound';mute.setAttribute('aria-pressed',String(historySoundEnabled()));mute.title=historySoundEnabled()&&historyAudio?.state!=='running'?'Click the page once to enable browser audio':'Sound preference is remembered across leads';}
    const soundSwitch=panel?.querySelector('#spa-sound-switch');
    if(soundSwitch){soundSwitch.setAttribute('aria-checked',String(historySoundEnabled()));soundSwitch.title=historySoundEnabled()?'Mute alerts (saved across leads)':'Enable alert sound (saved across leads)';}
    const soundLabel=panel?.querySelector('#spa-sound-label');if(soundLabel)soundLabel.textContent=historySoundEnabled()?'Sound on':'Muted';
    if(ack){ack.hidden=!historyAlarmKey;ack.disabled=historyAlarmKey===historyAcknowledged;ack.textContent=ack.disabled?'Acknowledged':'Acknowledge';}
    if(!historySoundAllowed()){stopHistorySound();return;}
    if(historySoundTimer===null){historyBeep();historySoundTimer=setInterval(historyBeep,1800);}
  }
  function setHistoryAlarm(key){if(key!==historyAlarmKey){stopHistorySound();historyAlarmKey=key;historyAcknowledged='';}updateHistorySound();}
  async function unlockHistorySound(){
    if(!historySoundEnabled()||document.hidden||!document.hasFocus())return;
    try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context){if(panel)notice('This browser does not provide audio playback. Visual warnings remain active.');return;}
      const wasRunning=historyAudio?.state==='running';
      if(!historyAudio)historyAudio=new Context();if(historyAudio.state==='suspended')await historyAudio.resume();
      // An existing timer may have ticked before the browser unlocked audio.
      // Restart once on unlock so the first audible beep is immediate, not silently delayed.
      if(!wasRunning&&historyAudio.state==='running')stopHistorySound();
      updateHistorySound();
    }catch{if(panel)notice('Audio unavailable. Visual history warnings remain active.');}
  }
  let listingType='';
  let matchedListing=null;
  let matchedListings=[];
  const unitAcknowledgments=new Set();
  const unitReviewKey=()=>JSON.stringify([lead.id,panel?.querySelector('#spa-address')?.value||lead.address,lead.type,listingType,matchedListings.map(r=>r.source+':'+r.type),lead.condoHint]);
  const distanceKey=()=>JSON.stringify([lead.id,panel?.querySelector('#spa-address')?.value||lead.address,lead.region]);
  const read=selectors=>{for(const s of selectors){const n=document.querySelector(s); const v=clean(n&&(n.value??n.textContent));if(v)return v;}return '';};
  function readLead() {
    const id=new URLSearchParams(location.search).get('L');
    const name=read(['input[name="CustomerName"]','#leadinformation a']);
    const first=read(['input[name="FirstName"]']), last=read(['input[name="LastName"]']);
    const street=read(['.lead-attribute.address','input[name="Address"]']);
    const cityLine=read(['.lead-attribute.city-state-zip']);
    const zip=cityLine.match(/\b(?:[A-Z]\d[A-Z]\s?\d[A-Z]\d|\d{5}(?:-\d{4})?)\b/i)?.[0]||read(['input[name="Zip"]','input[name="PostalCode"]']);
    const notes=[...document.querySelectorAll('textarea[name="WindowsProblems"],textarea[name="Notes"],#yellowBox,#yellowbox')].map(n=>n.value??n.textContent).join('\n');
    const dwelling=[...document.querySelectorAll('select[name="TypeOfDwelling"]')].map(n=>clean(n.selectedOptions?.[0]?.textContent)).find(v=>v&&!/^(?:choose|select|unknown)$/i.test(v))||'';
    // Current lead summary only. Never infer assignment from historical notes or logged-in agent.
    const consultantPairs=[...document.querySelectorAll('#leadinfocontrol tr')].map(row=>{const cells=[...row.children].filter(n=>/^(TD|TH)$/.test(n.tagName));return {label:cells[0]?.textContent||'',value:cells.length===2?cells[1].textContent:''};});
    let calendarRecord;try{calendarRecord=JSON.parse(localStorage.getItem('sixx-calendar-consultant-v1')||'null');}catch{}
    const summaryConsultant=consultantFromPairs(consultantPairs);
    const consultant=summaryConsultant||(validCalendarAssignment(calendarRecord,id,Date.now())?calendarRecord.name:'');
    const region=read(['#selectedstorename'])||[...new Set(['.lead-attribute.sales-region','.lead-attribute.store','input[name="SalesRegion"]','input[name="Territory"]'].map(s=>read([s])).filter(Boolean))].join(' | ');
    const nameText=cleanLeadName(first&&last?first+' '+last:name);
    return {id,name:nameText,nameParts:homeownerParts(nameText,first,last),consultant,consultantSource:summaryConsultant?'lead summary':'selected calendar appointment',lastName:cleanLeadName(last)||nameText.split(/\s+/).at(-1)||'',street,cityLine,zip,rawRegion:region,region:effectiveRegion(region),territory:leadTerritory(id,effectiveRegion(region)),
      phones:['.homephonelabel','.cellphonelabel','.workphonelabel'].map(s=>phone(read([s]))).filter(Boolean),
      yellowNotes:notes,type:dwelling||read(['input[name="PropertyType"]','.lead-attribute.property-type'])||assessmentPropertyType(notes),condoHint:condoSignal(notes),...physicalAddress(street,cityLine,notes)};
  }
  function styles() {
    if(document.getElementById(ID+'-style'))return;
    const style=document.createElement('style');style.id=ID+'-style';style.textContent=`
    #${ID} header .spa-heading{flex:1;min-width:0}#${ID} header small{display:block;font-size:11px;font-weight:400}#${ID} .spa-stop{display:block;color:#ff5555;font-weight:700;animation:spa-warning 2.4s ease-in-out infinite}#${ID}[data-over=true] header{border-bottom:2px solid #ff5555}@keyframes spa-warning{50%{opacity:.5}}@media(prefers-reduced-motion:reduce){#${ID} .spa-stop{animation:none}}
    #${ID}{position:fixed;right:16px;top:88px;width:520px;height:440px;min-width:245px;min-height:150px;max-width:calc(100vw - 12px);max-height:calc(100vh - 12px);resize:both;overflow:hidden;display:flex;flex-direction:column;z-index:999994;background:#282a36;color:#f8f8f2;border:1px solid #6272a4;border-radius:11px;box-shadow:0 12px 30px #0005;font:12px/1.45 'Segoe UI',sans-serif}
    #${ID} *{box-sizing:border-box}#${ID} header{display:flex;align-items:center;gap:8px;padding:10px;background:#21222c;cursor:move;touch-action:none;user-select:none}#${ID} header strong{flex:1;color:#bd93f9}#${ID} main{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px;scrollbar-color:#6272a4 #21222c}#${ID} section{margin-bottom:12px}#${ID} label{display:block;margin:6px 0;color:#c7c9d3}#${ID} input,#${ID} textarea,#${ID} select{width:100%;background:#21222c;color:#f8f8f2;border:1px solid #55596e;border-radius:5px;padding:6px;font:inherit}#${ID} textarea{resize:vertical;min-height:52px}#${ID} button,#${ID} a{background:#343746;color:#f8f8f2;border:1px solid #62667e;border-radius:6px;padding:5px 8px;cursor:pointer;font:inherit;text-decoration:none}#${ID} .row{display:flex;gap:6px;margin-top:7px}#${ID} .row>*{flex:1;min-width:0}#${ID} p{margin:5px 0}#${ID} small{color:#c7c9d3}#${ID} .status{padding:7px;border-left:3px solid #ffb86c;background:#21222c;border-radius:4px}#${ID} [data-tone=red]{border-color:#ff5555}#${ID} [data-tone=green]{border-color:#50fa7b}#${ID} details{margin-top:10px}#${ID} summary{cursor:pointer;color:#bd93f9}#${ID} footer{padding:7px 10px;background:#21222c;color:#c7c9d3}#${ID}[data-mini=true]{min-height:0;resize:both}#${ID}[data-mini=true] main,#${ID}[data-mini=true] footer{display:none}
    #${ID}{border-color:#767096;border-radius:16px;background:#242432;min-width:min(245px,calc(100vw - 12px));font-size:13px}
    #${ID} header{position:relative;flex-shrink:0;isolation:isolate;min-height:60px;background:linear-gradient(125deg,#35304a,#242432);padding:12px;overflow:hidden}
    #${ID} header:before{content:'';position:absolute;pointer-events:none;z-index:-1;right:-22px;top:-28px;width:135px;height:135px;border-radius:50%;opacity:.19;background:repeating-linear-gradient(0deg,transparent 0 5px,#1a1130 5px 8px),linear-gradient(170deg,#ffc778,#ff4fbb 64%,#803bff);transform:rotate(-12deg)}
    #${ID} header strong{color:#e3d1fb;font-size:14px}#${ID} header small{margin-top:3px;color:#d0ccdd}
    #${ID} main{padding:10px;scrollbar-width:thin}#${ID} main::-webkit-scrollbar{width:9px}#${ID} main::-webkit-scrollbar-thumb{background:#77718e;border:2px solid #242432;border-radius:9px}
    #${ID} section{padding:11px;background:#2e2d3e;border:1px solid #494559;border-radius:11px;margin-bottom:10px}#${ID} section>strong{display:block;color:#e3d1fb;margin-bottom:8px}
    #${ID} input,#${ID} textarea,#${ID} select{min-height:32px;background:#22222e;border-color:#676174;border-radius:7px}#${ID} input:focus-visible,#${ID} textarea:focus-visible,#${ID} select:focus-visible,#${ID} button:focus-visible,#${ID} a:focus-visible,#${ID} summary:focus-visible{outline:2px solid #dbc0ff;outline-offset:2px}
    #${ID} button,#${ID} a{min-height:30px;border-color:#777087;background:#3a354c;border-radius:8px}#${ID} button:hover,#${ID} a:hover{background:#4c4363}#${ID} .row{flex-wrap:wrap}#${ID} small{display:block;font-size:11px;line-height:1.5;color:#cecad8}
    #${ID} .status{margin:8px 0;overflow-wrap:anywhere;line-height:1.55}#${ID} [data-tone=red]{background:#36282f}#${ID} [data-tone=green]{background:#253630}
    #${ID} footer{display:flex;flex-shrink:0;align-items:center;gap:8px;padding:8px 10px;font-size:11px;border-top:1px solid #494559}#${ID} footer span{flex:1;overflow-wrap:anywhere}#${ID} footer button{flex-shrink:0;font-size:11px;padding:4px 7px}#${ID}[data-mini=true] header{padding:9px 11px}
    #${ID}[data-mini=true]{max-width:calc(100vw - 12px);border-radius:14px}
    #${ID}[data-mini=true] header{align-items:flex-start;padding:11px 12px}
    #${ID} header [data-action=mini]{width:28px;height:28px;flex-shrink:0;padding:0;border-radius:50%;background:#ffffff0c;border-color:#817398;color:#eee4ff}
    #${ID} #spa-territory-warning{font-size:10px;line-height:1.35;margin-top:7px;padding-top:6px;border-top:1px solid #ffffff20;color:#e7cca5}
    #${ID} #spa-stop{font-size:11px;line-height:1.4;margin-top:5px}
    #${ID} button:focus-visible,#${ID} a:focus-visible,#${ID} select:focus-visible{outline:2px solid #ddc4ff;outline-offset:2px}
    #${ID} [hidden]{display:none!important}#${ID} #spa-unit-badge{color:#ffd08d;font-size:11px;margin-top:5px;font-weight:600}
    /* Retro sunset + neon city palette. Decorative glow never carries a status alone. */
    #${ID}{background:#100d20;color:#f7f1ff;border:1px solid #bc4ba8;border-radius:14px;box-shadow:0 12px 32px #07040f80,0 0 16px #ed47bf1c}
    #${ID} header{background:linear-gradient(115deg,#241238,#17132d 70%,#122334);border-bottom:2px solid #fc67c1}
    #${ID} header:after{content:'';position:absolute;bottom:0;left:0;right:0;height:2px;pointer-events:none;background:linear-gradient(90deg,#ffc778,#ff5abd 48%,#65e8f0)}
    #${ID} header strong{color:#ffe2ab;font-weight:700;letter-spacing:.2px}#${ID} header small{color:#ddd1ed}
    #${ID} main{scrollbar-color:#a855a7 #100d20}#${ID} main::-webkit-scrollbar-thumb{background:#a855a7;border-color:#100d20}
    #${ID} section{background:#1c162d;border-color:#493250;border-radius:10px}#${ID} section>strong{color:#77e6ee;letter-spacing:.2px}
    #${ID} input,#${ID} textarea,#${ID} select{background:#120f21;border-color:#705273;color:#fff4ff;accent-color:#ff78ce}
    #${ID} label,#${ID} small{color:#dccfe5}#${ID} input::placeholder,#${ID} textarea::placeholder{color:#b6a4c4;opacity:1}
    #${ID} button,#${ID} a{background:#34203f;border-color:#ae548f;color:#ffe6f7;border-radius:7px;transition:background-color .15s,border-color .15s}
    #${ID} button:hover,#${ID} a:hover{background:#4c2957;border-color:#ff82d0}#${ID} button:disabled{opacity:.6;cursor:wait}
    #${ID} header [data-action=mini]{background:#162c3c;border-color:#65cdd8;color:#99f5ff}
    #${ID} summary{color:#f798d5}#${ID} .status{background:#151123;border-color:#ffc778;color:#f8edff}
    #${ID} [data-tone=red]{background:#321426;border-color:#ff738e}#${ID} [data-tone=green]{background:#102c2b;border-color:#77ead0}
    #${ID} #spa-stop{color:#ff8caa}#${ID}[data-over=true] header{border-bottom-color:#ff738e}#${ID} #spa-territory-warning,#${ID} #spa-unit-badge{color:#ffd390}
    #${ID} footer{background:#171124;border-color:#573454;color:#d8c9e5}
    #${ID} section{padding:0;margin-bottom:8px;overflow:hidden}
    #${ID} details.spa-section{margin:0}
    #${ID} .spa-section>summary{padding:10px 12px;font-weight:650;color:#77e6ee;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px}
    #${ID} .spa-section>summary::-webkit-details-marker{display:none}
    #${ID} .spa-section>summary:after{content:'+';font-size:17px;color:#f798d5}
    #${ID} .spa-section[open]>summary:after{content:'−'}
    #${ID} .spa-section[open]>summary{border-bottom:1px solid #493250}
    #${ID} .spa-section-body{padding:10px;resize:vertical;overflow:auto;min-height:72px;max-height:65vh;box-sizing:border-box}
    #${ID} .spa-tab-toggle{display:flex;gap:7px;align-items:center}#${ID} .spa-tab-toggle input{width:auto;flex:none}#${ID} #spa-tabs-status{display:block;margin-top:5px}
    #${ID} input:focus-visible,#${ID} textarea:focus-visible,#${ID} select:focus-visible,#${ID} button:focus-visible,#${ID} a:focus-visible,#${ID} summary:focus-visible{outline:2px solid #75edee;outline-offset:2px}
    @media(prefers-reduced-motion:reduce){#${ID} button,#${ID} a{transition:none}}
    /* Palette overrides only: typography, sizing, dragging and resize rules stay unchanged. */
    #${ID}[data-theme]{background:var(--spa-bg);color:var(--spa-text);border-color:var(--spa-border)}
    #${ID}[data-theme] header{background:linear-gradient(115deg,var(--spa-header),var(--spa-bg));border-bottom-color:var(--spa-pink)}
    #${ID}[data-theme] header:before{background:repeating-linear-gradient(0deg,transparent 0 5px,var(--spa-bg) 5px 8px),linear-gradient(170deg,var(--spa-heading),var(--spa-pink),var(--spa-accent))}
    #${ID}[data-theme] header:after{background:linear-gradient(90deg,var(--spa-heading),var(--spa-pink),var(--spa-accent))}
    #${ID}[data-theme] header strong{color:var(--spa-heading)}
    #${ID}[data-theme] header small,#${ID}[data-theme] small,#${ID}[data-theme] label{color:var(--spa-muted)}
    #${ID}[data-theme] section{background:var(--spa-surface);border-color:var(--spa-border)}
    #${ID}[data-theme] .spa-section>summary{color:var(--spa-accent);border-color:var(--spa-border)}
    #${ID}[data-theme] summary,#${ID}[data-theme] .spa-section>summary:after{color:var(--spa-pink)}
    #${ID}[data-theme] input,#${ID}[data-theme] textarea,#${ID}[data-theme] select{background:var(--spa-field);color:var(--spa-text);border-color:var(--spa-border);accent-color:var(--spa-pink)}
    #${ID}[data-theme] input::placeholder,#${ID}[data-theme] textarea::placeholder{color:var(--spa-muted)}
    #${ID}[data-theme] button,#${ID}[data-theme] a{background:var(--spa-button);color:var(--spa-text);border-color:var(--spa-border)}
    #${ID}[data-theme] button:hover,#${ID}[data-theme] a:hover{background:var(--spa-hover);border-color:var(--spa-pink)}
    #${ID}[data-theme] header [data-action=mini]{background:var(--spa-button);color:var(--spa-accent);border-color:var(--spa-border)}
    #${ID}[data-theme] .status{background:var(--spa-field);color:var(--spa-text);border-color:var(--spa-warning)}
    #${ID}[data-theme] [data-tone=red]{background:var(--spa-dangerBg);border-color:var(--spa-danger)}
    #${ID}[data-theme] [data-tone=green]{background:var(--spa-successBg);border-color:var(--spa-success)}
    #${ID}[data-theme] #spa-stop{color:var(--spa-danger)}#${ID}[data-theme][data-over=true] header{border-bottom-color:var(--spa-danger)}
    #${ID}[data-theme] #spa-territory-warning,#${ID}[data-theme] #spa-unit-badge{color:var(--spa-warning);border-color:var(--spa-border)}
    #${ID}[data-theme] footer{background:var(--spa-field);color:var(--spa-muted);border-color:var(--spa-border);flex-wrap:wrap}
    #${ID} .spa-audio-settings{display:flex;align-items:center;gap:6px;flex-wrap:wrap;width:100%}
    #${ID} .spa-audio-settings button{font-size:11px;padding:3px 6px}
    #${ID} .spa-history-scroll{max-height:220px;max-height:min(220px,35vh);overflow-y:scroll;min-height:0;overscroll-behavior:contain;scrollbar-gutter:stable;padding:4px 6px 4px 0;overflow-wrap:anywhere}
    #${ID} .spa-history-scroll:focus-visible{outline:2px solid var(--spa-accent,#77e6ee);outline-offset:2px}
    #${ID} #spa-audio-status{flex-basis:100%;font-size:11px;cursor:pointer}
    #${ID} #spa-history-bubble{display:block;max-width:100%;white-space:normal;border-radius:16px;margin-top:5px;padding:4px 9px;background:var(--spa-button);color:var(--spa-text);border:1px solid var(--spa-pink);font-size:11px;animation:spa-history-flash 2.4s ease-in-out infinite}
    #${ID} #spa-history-bubble[hidden]{display:none}
    @keyframes spa-history-flash{50%{background:var(--spa-hover);box-shadow:0 0 0 2px var(--spa-danger)}}
    @media(prefers-reduced-motion:reduce){#${ID} #spa-history-bubble{animation:none}}
    #${ID} #spa-theme{width:auto;max-width:140px;font:inherit;min-height:28px;padding:3px}
    #${ID}[data-theme] main{scrollbar-color:var(--spa-border) var(--spa-bg)}#${ID}[data-theme] main::-webkit-scrollbar-thumb{background:var(--spa-border);border-color:var(--spa-bg)}
    #${ID}[data-theme] :focus-visible{outline-color:var(--spa-accent)}
    /* Made by Montana. Reflow controls, not text size, when the tool is resized. */
    #${ID}{container-type:inline-size;min-width:min(220px,calc(100vw - 12px));min-height:min(240px,calc(100vh - 12px))}
    #${ID} header{max-height:40%;overflow-y:auto;overflow-wrap:anywhere;align-items:flex-start}
    #${ID} main{min-height:45px;min-width:0}
    #${ID} footer{max-height:32%;overflow-y:auto;min-height:0}
    #${ID} .row>*{flex:1 1 110px;max-width:100%}
    #${ID} button,#${ID} a,#${ID} summary{white-space:normal;overflow-wrap:anywhere}
    #${ID} .spa-history-scroll{scrollbar-color:var(--spa-border) var(--spa-bg)}
    #${ID}[data-mini=true]{min-height:0}
    #${ID}[data-mini=true] header{max-height:none}
    /* Dedicated artwork ribbon stays below the heading, never over labels or inputs. */
    #${ID}[data-theme] header{padding-bottom:43px;min-height:95px}
    #${ID}[data-theme] header:before{display:none}
    #${ID}[data-theme] header:after{height:34px;bottom:3px;background-image:var(--spa-art);background-repeat:repeat-x;background-size:160px 34px;pointer-events:none;opacity:.85}
    #${ID}[data-mini=true] header{padding-bottom:34px;min-height:70px}
    #${ID}[data-mini=true] header:after{height:26px;background-size:125px 26px}
    #${ID} #spa-version{display:block;font-size:10px;line-height:1.4;letter-spacing:.04em;color:var(--spa-muted);margin-bottom:3px}
    #${ID} #spa-compact{display:none}
    #${ID}[data-mini=true]:not([data-bubble=true]){min-width:min(170px,calc(100vw - 12px));min-height:min(120px,calc(100vh - 12px));border-radius:12px;resize:both}
    #${ID}[data-mini=true] header{padding:8px;min-height:0;gap:5px}
    #${ID}[data-mini=true] header:after{display:block}
    #${ID}[data-mini=true] .spa-heading>:not(#spa-version):not(#spa-compact){display:none!important}
    #${ID}[data-mini=true] #spa-compact{display:block;min-width:0}
    #${ID} #spa-compact strong,#${ID} #spa-compact small{display:block;max-width:100%;min-width:0;overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere}
    #${ID} #spa-compact strong{font-size:12px;line-height:1.4}
    #${ID} #spa-compact small{font-size:10px;line-height:1.5}
    #${ID} #spa-compact .spa-compact-alert{color:var(--spa-danger)}
    #${ID} #spa-compact .spa-compact-alert:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:4px;background:currentColor;animation:spa-notification-dot 2s ease-in-out infinite}
    @media(prefers-reduced-motion:reduce){#${ID} #spa-compact .spa-compact-alert:before{animation:none}}
    #${ID} #spa-quick-bubble{display:none}
    #${ID} #spa-settings{width:100%;margin:0}
    #${ID} #spa-settings>summary{font-size:12px;font-weight:600;padding:5px;min-height:28px}
    #${ID} .spa-settings-body{display:flex;flex-direction:column;gap:8px;padding:6px 0}
    #${ID} .spa-settings-body input[type=checkbox]{width:auto;min-height:0;margin-right:5px}
    #${ID} .spa-settings-body #spa-theme{display:block;width:100%;max-width:100%;margin-top:4px}
    #${ID} .spa-freshness{margin-top:6px;line-height:1.5}
    #${ID} .spa-section-flag{flex:none;font-size:10px;padding:2px 5px;border:1px solid currentColor;border-radius:5px;margin-left:auto}
    #${ID}[data-theme] .spa-section[data-attention=red] .spa-section-flag{color:var(--spa-danger)}
    #${ID}[data-theme] .spa-section[data-attention=amber] .spa-section-flag{color:var(--spa-warning)}
    #${ID} .spa-section-flag:before,#${ID} #spa-history-bubble:before,#${ID} .spa-stop:before{content:'';display:inline-block;width:7px;height:7px;margin-right:5px;border-radius:50%;background:currentColor;vertical-align:middle;pointer-events:none}
    @keyframes spa-notification-dot{0%,100%{opacity:1}50%{opacity:.25}}
    #${ID}[data-bubble=true]{width:56px!important;height:56px!important;min-width:56px;min-height:56px;overflow:visible;resize:none;border-radius:50%;border:0;background:transparent;box-shadow:none}
    #${ID}[data-bubble=true] header,#${ID}[data-bubble=true] main,#${ID}[data-bubble=true] footer{display:none}
    #${ID}[data-bubble=true] #spa-quick-bubble{display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;width:56px;height:56px;padding:13px 3px 3px;border-radius:50%;background:linear-gradient(140deg,var(--spa-accent),var(--spa-heading));color:var(--spa-bg);border:2px solid var(--spa-pink);box-shadow:0 3px 12px #0005;touch-action:none;cursor:grab;user-select:none}
    #${ID}[data-bubble=true] #spa-quick-bubble:before{content:'';position:absolute;top:3px;left:21px;width:11px;height:11px;background:var(--spa-bubble-art) center/contain no-repeat;pointer-events:none}
    #${ID}[data-bubble=true] #spa-quick-bubble strong{font-size:15px;line-height:1.2;color:var(--spa-bg)}
    #${ID}[data-bubble=true] #spa-quick-bubble small{font-size:9px;line-height:1.2;color:var(--spa-bg)}
    #${ID} .spa-quick-count{position:absolute;right:-3px;top:-3px;min-width:18px;padding:1px 3px;border-radius:10px;background:var(--spa-dangerBg);color:var(--spa-danger);border:1px solid var(--spa-danger);font-size:10px}
    #${ID} .spa-unit-dot{position:absolute;bottom:-2px;left:-2px;width:17px;height:17px;border-radius:50%;background:var(--spa-bg);color:var(--spa-warning);border:1px solid var(--spa-warning);font-size:12px;font-weight:bold;animation:spa-notification-dot 2s ease-in-out infinite}
    #${ID} #spa-quick-bubble[data-tone=verified]{border-color:var(--spa-success)}
    #${ID} #spa-quick-bubble[data-tone=unit]{border-color:var(--spa-warning)}
    #${ID}[data-bubble=true] #spa-quick-bubble[data-mobile=true]{background:var(--spa-dangerBg);color:var(--spa-danger)}
    #${ID}[data-bubble=true] #spa-quick-bubble[data-mobile=true] strong,#${ID}[data-bubble=true] #spa-quick-bubble[data-mobile=true] small{color:var(--spa-danger)}
    @media(prefers-reduced-motion:reduce){#${ID} .spa-unit-dot{animation:none}}
    #${ID} #spa-quick-bubble[data-tone=alert]{border-color:var(--spa-danger);animation:spa-quick-pulse 2.4s ease-in-out infinite}
    @keyframes spa-quick-pulse{0%,100%{box-shadow:0 0 0 2px var(--spa-danger)}45%,65%{box-shadow:0 0 0 7px var(--spa-danger),0 0 20px 7px var(--spa-danger);transform:scale(1.07)}}
    #${ID}[data-bubble=true] #spa-quick-bubble[data-tone=alert]{animation-duration:1.8s}
    #${ID} #spa-history-bubble{animation:none;border-width:1px}
    #${ID} #spa-history-bubble:before{color:var(--spa-danger)}
    #${ID} .spa-stop{animation:none;padding:3px 5px;border-radius:4px}
    @media(prefers-reduced-motion:reduce){#${ID} .spa-section-flag:before,#${ID} #spa-history-bubble:before,#${ID} .spa-stop:before{animation:none;opacity:1}}
    @media(prefers-reduced-motion:reduce){#${ID} #spa-quick-bubble[data-tone=alert]{animation:none}}
    /* Bottom settings remain reachable, with their own bounded scrolling area. */
    #${ID}{box-sizing:border-box;max-width:calc(100vw - 12px);max-height:calc(100vh - 12px)}
    #${ID}[data-mini=true]:not([data-bubble=true]) header{display:grid;grid-template-columns:1fr repeat(3,28px);align-items:center;padding-bottom:40px}
    #${ID}[data-mini=true] .spa-heading{display:contents}
    #${ID}[data-mini=true] #spa-version{grid-row:1;grid-column:1;font-size:10px}
    #${ID}[data-mini=true] header>button{grid-row:1;width:28px;padding:0}
    #${ID}[data-mini=true] #spa-compact{grid-row:2;grid-column:1 / -1;width:100%}
    #${ID}[data-mini=true] #spa-compact .spa-compact-alert{white-space:normal}
    #${ID} footer{display:block;max-height:45%;overflow:hidden;flex-shrink:0}
    #${ID} #spa-settings{display:flex;flex-direction:column;min-height:0}
    #${ID} #spa-settings>summary{position:sticky;top:0;background:var(--spa-surface);z-index:1}
    #${ID} .spa-settings-body{max-height:min(180px,25vh);overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:6px}
    #${ID} .spa-preferences{min-width:0;border:1px solid var(--spa-border);border-radius:6px;margin:4px 0;padding:7px}
    #${ID} .spa-preferences legend{color:var(--spa-heading)}
    #${ID} footer #spa-credit{font-size:10px}
    #${ID}[data-density=compact] main,#${ID}[data-density=compact] .spa-section-body{padding:6px}
    #${ID}[data-density=compact] .spa-section>summary{padding:6px 8px}
    #${ID}[data-density=compact] label{margin:3px 0}
    #${ID}[data-density=compact] header{padding-bottom:43px;min-height:95px}
    #${ID}[data-density=compact] header:after{display:block}
    #${ID}[data-density=large]{font-size:16px}
    #${ID}[data-density=large] small,#${ID}[data-density=large] header small,#${ID}[data-density=large] footer,#${ID}[data-density=large] footer button,#${ID}[data-density=large] .spa-audio-settings button,#${ID}[data-density=large] #spa-settings>summary{font-size:14px}
    #${ID}[data-density=large] header strong,#${ID}[data-density=large] #spa-compact strong{font-size:16px}
    #${ID}[data-density=large] #spa-compact small{font-size:13px}
    #${ID}[data-motion=steady] *,#${ID}[data-motion=steady] *:before,#${ID}[data-motion=steady] *:after{animation:none!important;transition:none!important}
    #${ID} header button{flex-shrink:0;min-width:28px}
    @media(max-height:500px){
      #${ID}[data-theme] header{padding-bottom:43px;min-height:0;max-height:40%}
      #${ID}[data-theme] header:after{display:block}
      #${ID} footer{padding:4px 6px}
      #${ID} footer #spa-notice,#${ID} footer #spa-credit{display:none}
    }
    #${ID} .spa-theme-previews{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px;margin-top:6px}
    #${ID} .spa-theme-previews button{font-size:12px;text-align:left;min-height:54px;padding:6px}
    #${ID} .spa-theme-swatches{display:flex;gap:3px;margin-bottom:4px}
    #${ID} .spa-theme-swatches i{display:block;width:15px;height:15px;border:1px solid currentColor;border-radius:50%}
    #${ID}[data-artwork=false] header:after,#${ID}[data-artwork=false] #spa-quick-bubble:before{display:none!important}
    #${ID}[data-artwork=false] header{padding-bottom:8px!important;min-height:0!important}
    /* Status chips have consistent semantic colors independent of decorative palettes. */
    #${ID} .spa-section-flag{background:#fff1c2;color:#694000}
    #${ID} [data-attention=red] .spa-section-flag,#${ID} .spa-quick-count{background:#ffe4e6;color:#9f1239;border-color:#9f1239}
    #${ID} .spa-unit-dot{background:#fff1c2;color:#694000;border-color:#694000}
    #${ID}[data-bubble=true] #spa-quick-bubble[data-mobile=true]{background:#ffe4e6;color:#9f1239;border-color:#9f1239}
    #${ID}[data-bubble=true] #spa-quick-bubble[data-mobile=true] strong,#${ID}[data-bubble=true] #spa-quick-bubble[data-mobile=true] small{color:#9f1239}
    #${ID}[data-bubble=true] #spa-quick-bubble[data-tone=verified] strong,#${ID}[data-bubble=true] #spa-quick-bubble[data-tone=unit] strong{background:#dcfce7;color:#14532d;border-radius:50%;padding:0 3px}
    /* Artwork occupies its own row instead of overlaying long header text. */
    #${ID}[data-theme] header{flex-wrap:wrap;padding-bottom:8px;min-height:0}
    #${ID}[data-theme] header:after{position:static;flex:0 0 100%;width:100%;height:30px;min-height:30px;grid-column:1 / -1;grid-row:3}
    #${ID} #spa-sound-bar{display:flex;flex:0 0 auto;align-items:center;justify-content:flex-end;gap:8px;padding:4px 9px;background:var(--spa-field);border-top:1px solid var(--spa-border);color:var(--spa-text);font-size:11px}
    #${ID} #spa-history-sound{display:none}
    #${ID} #spa-sound-switch{display:flex;align-items:center;justify-content:space-between;position:relative;width:62px;height:26px;min-height:26px;padding:2px 5px;border-radius:20px;background:var(--spa-button);border:1px solid var(--spa-border)}
    #${ID} #spa-sound-switch span{font-size:12px;z-index:1;line-height:18px}
    #${ID} #spa-sound-switch i{position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:var(--spa-accent);transition:transform .15s}
    #${ID} #spa-sound-switch[aria-checked=true] i{transform:translateX(35px)}
    #${ID}[data-bubble=true] #spa-sound-bar{display:none}
    @media(prefers-reduced-motion:reduce){#${ID} #spa-sound-switch i{transition:none}}
    /* Both rectangular modes resize; typography grows within readable limits. */
    #${ID}:not([data-bubble=true]){resize:both}
    #${ID}[data-mini=true]:not([data-bubble=true]) header{flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto;align-content:start}
    #${ID} main{font-size:clamp(13px,3.8cqi,16px)}
    #${ID}[data-density=large] main{font-size:clamp(16px,4.4cqi,19px)}
    #${ID} main small{font-size:clamp(11px,3.1cqi,14px)}
    #${ID}[data-density=large] main small{font-size:clamp(14px,3.8cqi,17px)}
    #${ID}[data-mini=true] #spa-compact strong{font-size:clamp(13px,5.5cqi,18px);white-space:normal;overflow-wrap:anywhere}
    #${ID}[data-mini=true] #spa-compact small{font-size:clamp(11px,4.6cqi,15px);white-space:normal;overflow-wrap:anywhere}
    #${ID}[data-mini=true][data-density=large] #spa-compact strong{font-size:clamp(16px,6cqi,20px)}
    #${ID}[data-mini=true][data-density=large] #spa-compact small{font-size:clamp(14px,5cqi,17px)}
    #${ID} header button{align-self:start}
    #${ID}[data-short=true]:not([data-mini=true]) header{max-height:28%}
    #${ID}[data-short=true] footer #spa-notice,#${ID}[data-short=true] footer #spa-credit{display:none}
    #${ID}[data-short=true] .spa-settings-body{max-height:32px}
    #${ID}[data-short=true] footer{padding:3px 6px}
    #${ID} #spa-sound-bar{padding-right:18px}
    /* Keep the persistent mute control inside short windows, including large text. */
    #${ID}:not([data-mini=true]) header{flex-shrink:1}
    #${ID}:not([data-mini=true]) footer{flex-shrink:1;overflow-y:auto}
    #${ID} #spa-compact .spa-source-link{display:inline;min-height:0;padding:0;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;white-space:normal;overflow-wrap:anywhere}
    /* Smaller compact rectangle; preserve artwork, scrolling and large-text preference. */
    #${ID}[data-mini=true]:not([data-bubble=true]) header{grid-template-columns:1fr repeat(3,24px);padding:5px;gap:3px}
    #${ID}[data-mini=true] header>button{width:24px;height:24px;min-height:24px}
    #${ID}[data-mini=true][data-theme] header:after{height:20px;min-height:20px;background-size:auto 20px}
    #${ID}[data-mini=true] #spa-compact{line-height:1.25}
    #${ID}[data-mini=true] #spa-compact strong{font-size:clamp(12px,5cqi,16px);line-height:1.25}
    #${ID}[data-mini=true] #spa-compact small{font-size:clamp(11px,4.4cqi,13px);line-height:1.25;margin-top:2px}
    #${ID}[data-mini=true][data-density=large] #spa-compact strong{font-size:16px}
    #${ID}[data-mini=true][data-density=large] #spa-compact small{font-size:14px}
    #${ID}[data-mini=true] #spa-sound-bar{padding:2px 18px 2px 6px;gap:4px}
    #${ID} #spa-compact .spa-source-link:hover{color:var(--spa-accent);background:transparent}
    #${ID} #spa-compact .spa-source-link:focus-visible{outline:2px solid var(--spa-accent);outline-offset:2px}
    #${ID} #spa-version{min-height:20px}
    #${ID} #spa-listing-differences{background:#fff3bf;color:#493500;border:1px solid #c69b24;border-radius:8px;padding:8px;margin-top:6px;font-size:12px;max-height:180px;overflow:auto} #${ID} #spa-listing-differences[hidden]{display:none} #${ID} #spa-listing-differences small{display:block;color:inherit;margin-top:4px} #${ID} #spa-listing-differences a{color:#604000}
    #${ID} #spa-history-priority{flex:none;width:100%;border:0;border-left:4px solid #ff637d;border-radius:0;padding:10px;text-align:left;background:#451924;color:#fff;font:700 12px/1.4 Arial,sans-serif;cursor:pointer;white-space:normal}
    #${ID} #spa-history-priority{max-height:40%;overflow-y:auto;padding:4px 8px;background:var(--spa-surface,#21222c)}
    #${ID} .spa-alert-strip{margin:0}#${ID} .spa-alert-strip>summary{padding:5px 0;font-size:11px;color:var(--spa-text);line-height:1.4}
    #${ID} .spa-alert-list{max-height:145px;overflow-y:auto}
    #${ID} .spa-history-ping{display:flex;align-items:center;gap:3px;margin:2px 0}
    #${ID} .spa-history-ping button:first-child{flex:1;text-align:left;min-width:0;overflow-wrap:anywhere;font-size:11px}
    #${ID} .spa-ping-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#ff4968;margin-right:6px;animation:spa-warning 1.5s ease-in-out infinite}
    @media(prefers-reduced-motion:reduce){#${ID} .spa-ping-dot{animation:none}}
    #${ID}[data-motion=steady] .spa-ping-dot{animation:none}
    #${ID} #spa-history-priority[hidden],#${ID}[data-bubble=true] #spa-history-priority{display:none!important}
    #${ID} #spa-history-priority{cursor:default;overflow:visible;max-height:none}
    #${ID} .spa-alert-strip{display:flex;flex-wrap:wrap;gap:4px 12px;padding:4px 0;color:var(--spa-text);font-size:12px;line-height:1.5}
    #${ID} .spa-alert-strip strong{white-space:normal}
    #${ID} details[data-exact-duplicate=true]>.spa-section-flag,#${ID} details[data-exact-duplicate=true]>summary .spa-section-flag{animation:spa-notification-dot 2s ease-in-out infinite}
    #${ID}[data-motion=steady] details[data-exact-duplicate=true]>summary .spa-section-flag{animation:none}
    @media(prefers-reduced-motion:reduce){#${ID} details[data-exact-duplicate=true]>summary .spa-section-flag{animation:none}}
    /* Keep themed artwork; history counts remain plainly visible above the header. */
    #${ID} #spa-history-bubble,#${ID} #spa-check-badge,#${ID} #spa-unit-badge{display:none!important}
    #${ID} #spa-territory-warning{margin-top:4px;padding-top:0;border-top:0}
    #${ID} header{padding:10px}
    #${ID} .spa-section>summary{padding:8px;line-height:1.4}
    #${ID} .spa-section-body p{margin:6px 0}
    #${ID} .spa-move-controls{display:inline-flex;flex:0 0 auto;gap:2px;margin-right:4px;vertical-align:middle}
    #${ID} .spa-move-controls button{min-height:22px;width:22px;padding:3px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;color:var(--spa-accent)}
    #${ID} [data-section-drag]{cursor:grab}
    #${ID} section[data-dragging=true]{opacity:.65}
    #${ID} section[data-drop=before]{border-top:3px solid var(--spa-accent)}
    #${ID} section[data-drop=after]{border-bottom:3px solid var(--spa-accent)}
    #${ID} .spa-section>summary{flex-wrap:nowrap;gap:5px}
    #${ID} .spa-section-title{flex:1 1 auto;min-width:0;text-align:left}
    #${ID} .spa-section>summary:after{flex:0 0 auto}
    /* Full-width status rows leave more room for results without changing fonts. */
    #${ID}:not([data-mini=true]):not([data-bubble=true]) header{display:grid;grid-template-columns:1fr repeat(3,30px);gap:3px 6px;padding:8px}
    #${ID}:not([data-mini=true]) header .spa-heading{display:contents}
    #${ID}:not([data-mini=true]) #spa-version{grid-column:1;grid-row:1;align-self:center}
    #${ID}:not([data-mini=true]) header>[data-action=mini]{grid-column:2;grid-row:1}
    #${ID}:not([data-mini=true]) header>[aria-label="Open settings"]{grid-column:3;grid-row:1}
    #${ID}:not([data-mini=true]) header>[aria-label="Bubble mode"]{grid-column:4;grid-row:1}
    #${ID}:not([data-mini=true]) #spa-title{grid-column:1 / -1;grid-row:2}
    #${ID}:not([data-mini=true]) #spa-subtitle{grid-column:1 / -1;grid-row:3}
    #${ID}:not([data-mini=true]) #spa-territory-warning{grid-column:1 / -1;grid-row:4}
    #${ID}:not([data-mini=true]) #spa-stop{grid-column:1 / -1;grid-row:5}
    #${ID}:not([data-mini=true])[data-theme] header:after{grid-column:1 / -1;grid-row:6;height:22px;min-height:22px;background-size:auto 22px}
    #${ID} #spa-notice:empty{display:none}
    #${ID} .spa-matched-sources{margin-top:3px;line-height:1.6;overflow-wrap:anywhere}
    #${ID} .spa-matched-sources a{display:inline;min-height:0;padding:0;border:0;background:transparent;color:var(--spa-accent);text-decoration:underline;text-underline-offset:3px;font:inherit}
    #${ID} #spa-extracted details{margin-top:5px}
    #${ID} .spa-section-recheck{width:24px;min-height:24px;padding:1px 3px;border-radius:6px;flex:0 0 auto;line-height:20px}
    #${ID} #spa-history-priority .spa-alert-strip{width:100%;border:0;background:transparent;color:var(--spa-text);padding:4px 0;text-align:left;justify-content:flex-start;gap:3px 6px;cursor:pointer;animation:none}
    #${ID} .spa-property-result{line-height:1.6;overflow-wrap:anywhere}
    #${ID} .spa-property-result .spa-matched-sources{display:inline;margin:0;font-size:inherit}
    #${ID}:not([data-mini=true]) #spa-retry-checks{grid-column:4;grid-row:2;justify-self:end}
    #${ID}:not([data-mini=true]) #spa-title{grid-column:1 / 4}
    #${ID}[data-mini=true] #spa-retry-checks{display:none}
    /* Compact company-style status cards, retaining the selected theme and artwork. */
    #${ID}:not([data-mini=true]):not([data-bubble=true]) main>section{padding:0;margin-bottom:7px;border-radius:9px}
    #${ID} .spa-section{margin-top:0}
    #${ID} .spa-section>summary{padding:9px 10px;min-height:38px}
    #${ID} .spa-section-preview{display:block;color:var(--spa-text);font-size:12px;font-weight:400;line-height:1.4;margin-top:3px;overflow-wrap:anywhere}
    #${ID} details[open]>.spa-section-preview,#${ID} details[open]>summary .spa-section-preview{display:none}
    #${ID} .spa-section-body .status{padding:6px 8px;margin:4px 0;border-radius:5px}
    #${ID} #spa-history-priority{padding:5px 8px;border-left:3px solid var(--spa-danger,#ff637d)}
    #${ID} #spa-history-priority .spa-alert-strip{gap:5px;padding:2px 0}
    #${ID} .spa-alert-chip{border:1px solid var(--spa-danger,#ff637d);border-radius:6px;padding:3px 6px;font-size:12px;line-height:1.35;color:var(--spa-text);background:var(--spa-surface);overflow-wrap:anywhere}
    #${ID}[data-mini=true] .spa-alert-chip{padding:2px 4px;font-size:11px}
    #${ID} #spa-history>p:first-child{font-size:12px;margin:0 0 5px}
    #${ID} #spa-history .spa-history-scroll .status{border-left-width:2px}
    #${ID} #spa-sound-bar{border-top:1px solid var(--spa-border);flex-shrink:0}
    #${ID} .spa-forms-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
    #${ID} .spa-forms-grid button{white-space:normal;overflow-wrap:anywhere}
    #${ID} #spa-calendar-alert{flex:none;margin:0;padding:6px 10px;border:0;border-left:3px solid var(--spa-danger);border-radius:0;color:var(--spa-text);background:var(--spa-surface);text-align:left}
    #${ID} #spa-calendar-alert:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--spa-danger);margin-right:6px;animation:spa-notification-dot 2s infinite}
    #${ID} #spa-calendar-alert[hidden],#${ID}[data-bubble=true] #spa-calendar-alert{display:none}
    #${ID}[data-motion=steady] #spa-calendar-alert:before{animation:none}
    @media(prefers-reduced-motion:reduce){#${ID} #spa-calendar-alert:before{animation:none}}
    @container (min-width:450px){#${ID}:not([data-mini=true]) main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:max-content;gap:7px;align-content:start;align-items:start}#${ID} main>section{margin:0!important}#${ID} main>section:has(details.spa-section[open]){grid-column:1 / -1}}
    @container (max-width:360px){
      #${ID} main,#${ID} .spa-section-body{padding:7px}
      #${ID} .row{flex-direction:column}
      #${ID} .row>*{flex:auto;width:100%}
      #${ID} .spa-section>summary{padding:8px}
      #${ID} footer{gap:5px;padding:6px}
      #${ID} footer>span{flex:1 0 100%;min-width:0}
      #${ID} footer>button{flex:1 0 100%}
      #${ID} #spa-theme{width:100%;max-width:100%;flex:1 0 100%}
    }
    `;(document.head||document.documentElement).append(style);
  }
  function displayPreferences(value){
    const p=value&&typeof value==='object'?value:{};
    return {density:['compact','comfortable','large'].includes(p.density)?p.density:'comfortable',motion:p.motion==='steady'?'steady':'pulse',distance:p.distance!==false,history:p.history!==false,property:p.property!==false,artwork:p.artwork!==false};
  }
  function applyDisplayPreferences(){
    const p=displayPreferences(savedValue('sixx-property-display-v1',{}));
    panel.dataset.density=p.density;panel.dataset.motion=p.motion;panel.dataset.artwork=String(p.artwork);
    return p;
  }
  function viewportBounds(width,height){
    return {width:Math.max(1,width-12),height:Math.max(1,height-12)};
  }
  function clamp(){
    // Hidden browser surfaces can briefly report a 1px viewport. Never turn that
    // transient value into a saved window size.
    if(!panel||innerWidth<160||innerHeight<120)return;
    const bounds=viewportBounds(innerWidth,innerHeight),mini=panel.dataset.mini==='true';
    panel.style.maxWidth=bounds.width+'px';panel.style.maxHeight=bounds.height+'px';
    for(const k of ['width','height']){
      const value=parseFloat(panel.style[k]);
      const minimum=Math.min(bounds[k],k==='width'?(mini?170:220):(mini?120:240));
      if(panel.dataset.bubble!=='true'&&Number.isFinite(value)&&value<minimum){
        const stored=Number(panel.dataset[k==='width'?(mini?'cw':'w'):(mini?'ch':'h')]);
        const fallback=k==='width'?(mini?210:320):(mini?170:480);
        panel.style[k]=Math.min(bounds[k],stored>=minimum?stored:fallback)+'px';
      }else if(Number.isFinite(value)&&value>bounds[k])panel.style[k]=bounds[k]+'px';
    }
    const r=panel.getBoundingClientRect();panel.dataset.short=String(r.height<350);
    panel.style.left=Math.max(6,Math.min(r.left,innerWidth-r.width-6))+'px';panel.style.top=Math.max(6,Math.min(r.top,innerHeight-r.height-6))+'px';panel.style.right='auto';
  }
  function save(){if(windowSync||(typeof document!=='undefined'&&document.hidden)||innerWidth<160||innerHeight<120)return;const r=panel.getBoundingClientRect();if(r.width<56||r.height<56)return;const minimized=panel.dataset.mini==='true';try{localStorage.setItem(KEY,JSON.stringify({left:r.left,top:r.top,width:minimized?Number(panel.dataset.w):r.width,height:minimized?Number(panel.dataset.h):r.height,compactWidth:panel.dataset.mini==='true'&&panel.dataset.bubble!=='true'?r.width:Number(panel.dataset.cw)||210,compactHeight:panel.dataset.mini==='true'&&panel.dataset.bubble!=='true'?r.height:Number(panel.dataset.ch)||170,minimized,bubble:panel.dataset.bubble==='true'}));}catch{}}
  function restore(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(!s)return;if(s.width===320&&s.height===480){s.width=520;s.height=440;}for(const k of ['left','top','width','height'])if(Number.isFinite(s[k]))panel.style[k]=s[k]+'px';panel.dataset.w=String(s.width||320);panel.dataset.h=String(s.height||480);const oldDefault=s.compactWidth===224&&s.compactHeight===220;panel.dataset.cw=String(oldDefault?210:s.compactWidth||210);panel.dataset.ch=String(oldDefault?170:s.compactHeight||170);panel.dataset.bubble=String(s.bubble===true);panel.dataset.mini=String(s.minimized===true||s.bubble===true);if(s.minimized===true&&!s.bubble){panel.style.width=panel.dataset.cw+'px';panel.style.height=panel.dataset.ch+'px';}panel.style.right='auto';miniLabel();clamp();}catch{}}
  function setPanelMode(mode){
    const r=panel.getBoundingClientRect();if(panel.dataset.mini!=='true'){panel.dataset.w=String(r.width);panel.dataset.h=String(r.height);}else if(panel.dataset.bubble!=='true'){panel.dataset.cw=String(r.width);panel.dataset.ch=String(r.height);}
    panel.dataset.bubble=String(mode==='bubble');panel.dataset.mini=String(mode!=='full');
    if(mode==='full'){panel.style.width=(Number(panel.dataset.w)||320)+'px';panel.style.height=(Number(panel.dataset.h)||480)+'px';}else if(mode==='compact'){panel.style.width=(Number(panel.dataset.cw)||210)+'px';panel.style.height=(Number(panel.dataset.ch)||170)+'px';}
    miniLabel();clamp();save();updateQuickBubble();
  }
  function quickBubbleState(current,history,distance,mobile){
    const count=history.rows.length,canada=current&&distanceEligible(current),km=distance?.km;
    const label=mobile?'MH':canada&&Number.isFinite(km)?String(Math.round(km)):count?'H'+count:canada&&!distance?.error?'…':'?';
    return {label,count,tone:mobile||count?'alert':'review',unit:!mobile&&canada&&Number.isFinite(km)?'km est.':mobile?'review':count?'history':'review',target:mobile?'spa-extracted':count?'spa-history':canada?'spa-distance':'spa-extracted'};
  }
  function propertyBubbleState(base,records,warning,unitReview,now=Date.now()){
    if(base.label==='MH')return {...base,label:'✕',unit:'Mobile home',target:'spa-extracted',tone:'alert',mobile:true};
    const fresh=records.filter(r=>Number.isFinite(r.readAt)&&now>=r.readAt&&now-r.readAt<LISTING_TTL);
    const types=[...new Set(fresh.map(r=>propertyLabel(r.type)))];
    if(warning||types.length>1)return {...base,label:'!',unit:'Type review',target:'spa-extracted',tone:'alert',unitReview:!!unitReview};
    const labels={'Single family home':'Single family',Townhouse:'Townhouse',Condo:'Condo','Multifamily home':'Multifamily',Duplex:'Duplex',Triplex:'Triplex',Apartment:'Apartment'};
    if(types.length!==1||!labels[types[0]])return base;
    return {...base,label:'✓',unit:labels[types[0]],target:'spa-extracted',tone:base.count?'alert':unitReview?'unit':'verified',unitReview:!!unitReview,verified:true};
  }
  function compactPropertySources(records,check,now=Date.now()){
    const fresh=records.filter(r=>Number.isFinite(r.readAt)&&now>=r.readAt&&now-r.readAt<LISTING_TTL&&['Zillow','Redfin','Realtor.com'].includes(r.source));
    const lines=[...new Set(fresh.map(r=>r.source+' — '+propertyLabel(r.type)))];
    if(lines.length)return lines.join('\n')+(check?.warning?'\n'+check.warning:'');
    return check?.warning||(/Checking/.test(check?.label||'')?'Checking property websites…':'Property websites: not verified');
  }
  function compactSourceLinks(records,check,now=Date.now()){
    const fresh=records.filter(r=>Number.isFinite(r.readAt)&&now>=r.readAt&&now-r.readAt<LISTING_TTL&&listingSource(r.url)===r.source);
    const types=[...new Set(fresh.map(r=>propertyLabel(r.type)))];
    if(types.length===1&&!check?.warning){
      const links=[...new Map(fresh.map(r=>[r.source,r])).values()].map(r=>{
        const url=new URL(r.url);if(url.username||url.password)return esc(r.source);
        return '<a class="spa-source-link" href="'+esc(url.href)+'" target="_blank" rel="noopener noreferrer" title="'+esc(r.source+' — '+types[0])+'">'+esc(r.source)+'</a>';
      });
      return esc(types[0])+'<br>Verified by '+links.join(' · ');
    }
    return compactPropertySources(records,check,now).split('\n').map(line=>{
      const record=records.find(r=>r.source+' — '+propertyLabel(r.type)===line&&Number.isFinite(r.readAt)&&now>=r.readAt&&now-r.readAt<LISTING_TTL&&listingSource(r.url)===r.source);
      if(!record)return esc(line);
      const url=new URL(record.url);if(url.username||url.password)return esc(line);
      return '<a class="spa-source-link" href="'+esc(url.href)+'" target="_blank" rel="noopener noreferrer" title="Open matching '+esc(record.source)+' listing">'+esc(line)+'</a>';
    }).join('<br>');
  }
  function compactSummary(current,distance,property,mobile,historyCount,flagCount,preferences={}){
    if(!current)return {title:'Waiting for lead',detail:'No lead loaded',alert:''};
    const canada=distanceEligible(current)&&preferences.distance!==false;
    const title=canada?(Number.isFinite(distance?.km)?Math.round(distance.km)+' km · estimate':distance?.error?'Distance unavailable':'Checking distance…'):(current.region||'Region unavailable');
    const detail=[canada?current.region||'':'',mobile?'Mobile/manufactured':preferences.property===false?'':property||'Property not verified',preferences.history!==false&&historyCount?historyCount+' history results':''].filter(Boolean).join(' · ');
    const alert=mobile?'Mobile home · review':flagCount?flagCount+' sections to review':historyCount?historyCount+' history results · review':'';
    return {title,detail,alert};
  }
  function updateQuickBubble(){
    const button=panel?.querySelector('#spa-quick-bubble');if(!button)return;
    if(!lead){updateNotifications([]);const urgent=panel.querySelector('#spa-history-priority');if(urgent)urgent.hidden=true;panel.dataset.historyAlert='false';}
    const history=lead?readAppointmentHistory():{rows:[]};
    const mobile=!!lead&&(manufacturedType(lead.type)||manufacturedType(listingType)||matchedListings.some(r=>manufacturedType(r.type+' '+r.style)));
    const unitReview=!!lead&&unitWarning(panel.querySelector('#spa-address')?.value||lead.address,lead.type,listingType,matchedListings.map(r=>r.type).join(' / '),lead.condoHint).show&&!unitAcknowledgments.has(unitReviewKey());
    const noteFlags=lead?yellowNoteFlags(lead.yellowNotes):[];
    const state=propertyBubbleState(quickBubbleState(lead,history,lead?distances.get(distanceKey()):null,mobile),lead?matchedListings:[],lead?.propertyCheck?.warning,unitReview);
    if(noteFlags.length){state.count+=noteFlags.length;state.tone='alert';if(!state.verified&&state.label==='?'){state.label='!';state.unit='Notes review';}state.target='spa-history';}
    const discrepancy=panel.querySelector('#spa-listing-differences');if(discrepancy&&!discrepancy.hidden){state.tone='alert';state.label='!';state.unit='Details differ';state.target='spa-extracted';}
    const guidance=[lead?historyGuidance(history).join(' '):'',...noteFlags.map(f=>'Yellow box notes: '+f.label+' — '+f.evidence)].filter(Boolean).join(' · ');
    const compact=panel.querySelector('#spa-compact');
    if(compact){
      const flags=panel.querySelectorAll('.spa-section-flag:not([hidden])').length;
      const prefs=displayPreferences(savedValue('sixx-property-display-v1',{}));
      const sources=lead&&prefs.property?compactPropertySources(matchedListings,lead.propertyCheck):'';
      const info=compactSummary(lead,lead?distances.get(distanceKey()):null,'',mobile,history.rows.length,lead?flags:0,{...prefs,property:false,history:false});
      const firstIssue=notificationItems[0]?.title;
      if(!mobile&&flags&&firstIssue)info.alert=firstIssue+(flags>1?' · +'+(flags-1)+' sections':'');
      compact.innerHTML='<strong>'+esc(info.title)+'</strong><small>'+esc(info.detail)+'</small>'+(sources?'<small class="spa-compact-sources">'+compactSourceLinks(matchedListings,lead.propertyCheck)+'</small>':'')+(info.alert?'<small class="spa-compact-alert">'+esc(info.alert)+'</small>':'');
      compact.title=[info.title,info.detail,sources,info.alert,'Restore for full details. Not confirmation clearance.'].filter(Boolean).join(' · ');
    }
    const summary=[lead?.name||'Waiting for lead',lead?.region||'',state.verified?'Property type read from a matching listing: '+state.unit:'',state.unitReview?'Check whether a unit number applies. Condos and townhouses do not always have one.':'',mobile?'Mobile/manufactured home: review required':'',history.rows.length+' history results needing review',guidance,panel.querySelector('#spa-title')?.textContent||'',panel.querySelector('#spa-subtitle')?.textContent||'','Open details. This indicator is not confirmation clearance.'].filter(Boolean).join(' · ');
    button.dataset.tone=state.tone;button.dataset.target=state.target;button.dataset.mobile=String(!!state.mobile);
    button.title=summary;button.setAttribute('aria-label',summary);
    button.innerHTML='<strong>'+esc(state.label)+'</strong><small>'+esc(state.unit)+'</small>'+(state.count?'<span class="spa-quick-count">'+Math.min(state.count,99)+(state.count>99?'+':'')+'</span>':'')+(state.unitReview?'<span class="spa-unit-dot" aria-hidden="true">!</span>':'');
  }
  function freshnessLabel(readAt,now=Date.now()){
    if(!Number.isFinite(readAt)||readAt>now)return 'Not verified';
    const age=Math.floor((now-readAt)/60000);
    return age===0?'Checked just now':age<15?'Checked '+age+' min ago':'Older result · Verify again';
  }
  // Made by Montana. Review is session-only, never eligibility clearance or a company-record edit.
  // Session-only inbox review never changes company records or erases underlying warnings.
  let notificationItems=[];
  function updateNotifications(items){notificationItems=items;}
  function workflowItems(history,mobileEvidence,route,isCanada,property){
    const items=[];
    const add=(kind,title,text,target,evidence)=>items.push({kind,title,text,target,evidence});
    if(mobileEvidence.length)add('warning','Mobile / manufactured home detected','Review the property source and applicable policy before proceeding. Conflicting sources need manual verification.','spa-extracted',mobileEvidence.join(' · '));
    if(history.notHomes.length>=2)add('warning','2+ Not Homes: leader review','Do not message-confirm. Contact Confirm Leaders in Cutting Edge before proceeding; review the notes and call the homeowner.','spa-history',history.notHomes.map(r=>r.history+' · '+r.dateText).join('\n'));
    if(history.demoNoSales.length>=2&&history.notHomes.length)add('warning','Price-increase review','Check the same-project quote date. Over one year: price-increase conversation. Within one year: sales-rep/manager escalation. Unclear cases need a leader.','spa-history',history.demoNoSales.concat(history.notHomes).map(r=>r.history+' · '+r.dateText).join('\n'));
    if(history.demoNoSales.length>=2)add('warning','2+ Demo No Sales: speak with homeowner','Do not message-confirm. Establish whether this is the same project and when it was quoted.','spa-history',history.demoNoSales.map(r=>r.history+' · '+r.dateText).join('\n'));
    if(history.noDemos.length)add('warning','No Demo: resolve prior issues','Read every No Demo result note and address the red flags with the homeowner before confirming.','spa-history',history.noDemos.map(r=>r.history+' · '+r.dateText).join('\n'));
    if(history.notHomes.length===1)add('review','1 Not Home: check timing and source','Same/next day may qualify for message confirmation; 2+ days needs Reply C or live confirmation. Source/proxy restrictions still apply.','spa-history',history.notHomes.map(r=>r.history+' · '+r.dateText).join('\n'));
    if(history.demoNoSales.length===1)add('review','Demo No Sale: check prior quote','Verify the project and actual quote date before confirming.','spa-history',history.demoNoSales.map(r=>r.history+' · '+r.dateText).join('\n'));
    if(isCanada){
      if(!Number.isFinite(route?.km))add('unknown','Distance not verified','Wait for the lookup or use Verify in Maps. Missing results do not mean the lead is within territory.','spa-distance',route?.error?'Distance service returned no usable result.':'Distance lookup has no result yet.');
      else if(route.precision==='address-review')add('warning','Map postal code differs','House and street match, but the map postal code differs. Verify the physical address before applying the cutoff.','spa-distance',route.km.toFixed(1)+' km · Map postal '+route.returnedPostal);
      else if(['postal','city','street'].includes(route.precision))add('unknown','Approximate distance: verify the house','This is an area estimate, not the house route. Verify before deciding the 150 km Central GTA cutoff.','spa-distance',route.km.toFixed(1)+' km · '+route.precision+' estimate');
      else if(route.km>147)add('review','Distance near / above Central cutoff','Verify the actual route and territory. The 150 km hard cutoff is Central GTA only; estimates may include tolls.','spa-distance',route.km.toFixed(1)+' km · '+(route.estimated?'estimated drive':'entered or Maps distance'));
    }
    if(property?.warning)add('review','Property details disagree','Open the source details and resolve the conflicting property descriptions.','spa-extracted',property.warning);
    else if(!property||/unavailable|checking|unverified/i.test(property.label||''))add('unknown','Property type not verified','A blocked or missing website result is not a property-type finding. Automatic checks try the available property sources.','spa-extracted',property?.label||'No matched listing result yet.');
    if(!history.loadedCount)add('unknown','History unavailable','Review the original history. No readable rows is not confirmation clearance.','spa-history','No readable appointment-history rows.');
    return items;
  }
  function historyReviewCopy(history){
    return ['Appointment history review',history.rows.length?history.rows.map(r=>r.history+' | '+r.dateText).join('\n'):'No matching outcomes in readable history; verify the original history.','Dates above are history-entry dates, not verified quote dates.','Guidance:',...historyGuidance(history),'Review original result notes. This summary does not authorize confirmation.'].join('\n');
  }
  function refreshWorkflow(){
    if(!panel||!lead)return;
    const main=panel.querySelector('main');if(!main)return;
    const history=readAppointmentHistory(),evidence=[];
    if(manufacturedType(lead.type))evidence.push('Enabled+ property field: '+lead.type);
    if(manufacturedType(listingType))evidence.push('Manually compared type: '+listingType);
    for(const r of matchedListings)if(manufacturedType(r.type+' '+r.style))evidence.push(r.source+': '+r.type+(r.style?' / '+r.style:''));
    const items=workflowItems(history,evidence,distances.get(distanceKey()),distanceEligible(lead),lead.propertyCheck);
    for(const flag of yellowNoteFlags(lead.yellowNotes))items.push({kind:'warning',title:'Yellow box notes: '+flag.label,text:'Review the note with the homeowner.',target:'spa-history',evidence:flag.evidence});
    const discrepancy=panel.querySelector('#spa-listing-differences');if(discrepancy&&!discrepancy.hidden)items.push({kind:'warning',title:'Listing details differ',text:'Review the listed differences.',target:'spa-extracted',evidence:discrepancy.textContent});
    const mapCheck=addressChecks.get(clean(panel.querySelector('#spa-address')?.value));
    if(mapCheck&&mapCheck.status!=='matched'&&(mapCheck.status==='not-found'||!matchedListings.length))items.push({kind:mapCheck.status==='not-found'?'review':'unknown',title:mapCheck.status==='not-found'?'Address needs review':'Maps address not verified',text:mapCheck.label+'. This does not establish that the address is invalid.',target:'spa-extracted',evidence:mapCheck.label});
    const dupes=panel.querySelector('#spa-dupes');
    if(dupes?.querySelector('a'))items.push({kind:'review',title:'Possible duplicate leads',text:'Compare the returned records before proceeding.',target:'spa-dupes',evidence:dupes.textContent});
    const unit=panel.querySelector('#spa-unit-warning');
    if(unit&&!unit.hidden)items.push({kind:'review',title:'Check whether a unit applies',text:'Condos and townhouses do not always require a unit number.',target:'spa-extracted',evidence:unit.textContent});
    const preservation=preservationCheck(lead);
    if(preservation){const result=preservationResults.get(JSON.stringify([lead.id,lead.address]));items.push({kind:/SF PIM · A\s*-|Individual landmark|Historic district|address differs/i.test(result||'')?'warning':'review',title:preservation.title,text:result||'Official property check pending. No clearance inferred.',target:'spa-preservation',evidence:preservation.message});}
    updateNotifications(items);
    updateSectionFlags(items);
  }
  function updateSectionFlags(items){
    const targets={distance:'spa-distance',history:'spa-history',property:'spa-extracted',preservation:'spa-preservation',forms:'spa-quick-forms'};
    for(const section of panel.querySelectorAll('details.spa-section')){
      const key=section.dataset.section,related=items.filter(i=>i.target===targets[key]);
      let count=related.length,tone=related.some(i=>i.kind==='warning')?'red':'amber';
      if(key==='duplicates'){const box=panel.querySelector('#spa-dupes');count=Number(box?.dataset.strongCount||0);tone='red';section.dataset.exactDuplicate=String(count>0);}
      const summary=section.querySelector(':scope > summary');if(!summary)continue;
      const label=summary.querySelector('.spa-section-title');
      if(label){
        let preview=label.querySelector('.spa-section-preview');
        if(!preview){preview=document.createElement('span');preview.className='spa-section-preview';label.append(preview);}
        const box=panel.querySelector('#'+(targets[key]||'spa-dupes'));
        const raw=clean(key==='preservation'?panel.querySelector('#spa-preservation-status')?.textContent:box?.querySelector('strong')?.textContent||box?.textContent);
        const value=key==='duplicates'?(Number(box?.dataset.strongCount)>0?box.dataset.strongCount+' exact duplicate match(es)':box?.querySelector('a')?'Possible matches · Review':/Phone unavailable/i.test(raw)?'Phone missing · Match unverified':/No other candidates/i.test(raw)?'No candidates returned':/unavailable|failed/i.test(raw)?'Check unavailable · Retry':'Checking…'):key==='property'?(lead?.propertyCheck?.label||raw):raw;
        const displayValue=key==='forms'?'10 forms · Prefill & review':value;
        const short=displayValue.length>115?displayValue.slice(0,112)+'…':displayValue;
        if(preview.textContent!==short)preview.textContent=short;
        preview.title=value;
      }
      section.dataset.attention=count?tone:'';
      let tag=summary.querySelector('.spa-section-flag');
      if(count){if(!tag){tag=document.createElement('span');tag.className='spa-section-flag';summary.append(tag);}const text=(tone==='red'?'! ':'Review ')+count;if(tag.textContent!==text)tag.textContent=text;tag.title='Open this section to review flagged or unverified information';}
      else tag?.remove();
    }
  }
  function refreshCheckFreshness(){
    if(!panel||!lead)return;
    const route=distances.get(distanceKey());
    for(const [id,text] of [['spa-distance',route?.error?'Distance check unavailable':freshnessLabel(route?.readAt)],['spa-extracted',['Zillow','Redfin','Realtor.com'].map(source=>{const r=matchedListings.find(r=>r.source===source);return source+': '+freshnessLabel(r?.readAt);}).join(' · ')]]){
      const box=panel.querySelector('#'+id);if(!box)continue;
      box.title=text;box.querySelector('.spa-freshness')?.remove();
    }
  }
  function snapBubbleToEdge(){
    if(panel.dataset.bubble!=='true'||!savedValue('sixx-property-edge-snap-v1',false))return;
    const r=panel.getBoundingClientRect();if(r.left<40)panel.style.left='6px';else if(innerWidth-r.right<40)panel.style.left=Math.max(6,innerWidth-r.width-6)+'px';clamp();
  }
  function safeIssueReport(){
    // Deliberate allowlist: never copy lead text, IDs, URLs, names, addresses, or raw errors.
    return ['Property Assistant v0.7.47','Mode: '+(panel.dataset.bubble==='true'?'bubble':panel.dataset.mini==='true'?'compact':'full'),'Theme: '+(Object.hasOwn(THEMES,panel.dataset.theme)?panel.dataset.theme:'unknown'),'Panel size: '+Math.round(panel.getBoundingClientRect().width)+' x '+Math.round(panel.getBoundingClientRect().height),'Lead loaded: '+!!lead,'Distance result present: '+!!(lead&&Number.isFinite(distances.get(distanceKey())?.km)),'Property sources with results: '+['Zillow','Redfin','Realtor.com'].filter(source=>matchedListings.some(r=>r.source===source)).join(', '),'Startup issue count: '+startupIssues.size,'Please describe what happened (do not include customer information).'].join('\n');
  }
  function miniLabel(){const b=panel.querySelector('[data-action=mini]');b.textContent=panel.dataset.mini==='true'?'+':'−';b.title=panel.dataset.mini==='true'?'Restore':'Minimize';b.setAttribute('aria-label',b.title);}
  async function copy(value){try{await navigator.clipboard.writeText(value);notice('Copied.');}catch{notice('Clipboard unavailable. Select the preview text and copy manually.');}}
  function notice(text){panel.querySelector('#spa-notice').textContent=text;}
  function resetLayout(){panel.dataset.bubble='false';panel.dataset.mini='false';panel.dataset.w='520';panel.dataset.h='440';panel.dataset.cw='210';panel.dataset.ch='170';panel.style.width='520px';panel.style.height='440px';panel.style.left=Math.max(6,innerWidth-536)+'px';panel.style.top=Math.min(88,Math.max(6,innerHeight-492))+'px';miniLabel();clamp();save();notice('Layout reset. Your results are unchanged.');}
  function refreshRoute(){
    if(!panel||!lead||!distanceEligible(lead))return;
    const box=panel.querySelector('#spa-distance');if(!box)return;
    const address=panel.querySelector('#spa-address').value,saved=savedValue(ROUTES_KEY,[]);
    const r=Array.isArray(saved)?saved.filter(r=>routeRecordValid(r,address,Date.now())).sort((a,b)=>b.readAt-a.readAt)[0]:null;
    if(!r){if(distances.get(distanceKey())?.automatic)distances.delete(distanceKey());return;}
    distances.set(distanceKey(),{km:r.km,automatic:true,readAt:r.readAt});
    box.textContent=r.km.toFixed(1)+' km · Google Maps driving route';
    box.dataset.tone=gtaMarket(lead.region)&&r.km>150?'red':'';
    updateHeader();
  }
  const estimateRequests=new Map();
  let lastGeocodeAt=0;
  function transientLookupFailure(message){return /timed out|unreachable|cancelled|(?:HTTP |returned )(?:408|500|502|503|504)\b/i.test(message);}
  function boundedRequest(options){return new Promise((resolve,reject)=>{
    if(typeof GM_xmlhttpRequest!=='function'){reject(Error('Network permission unavailable'));return;}
    let settled=false,request,timer;
    const finish=(error,value)=>{if(settled)return;settled=true;clearTimeout(timer);error?reject(error):resolve(value);};
    // Tampermonkey's anonymous/fetch mode can ignore its native timeout on Chrome.
    timer=setTimeout(()=>{finish(Error('Request timed out'));try{request?.abort();}catch{}},options.timeout||15000);
    try{request=GM_xmlhttpRequest({...options,onload:r=>finish(null,r),onerror:()=>finish(Error('Request unreachable')),ontimeout:()=>finish(Error('Request timed out')),onabort:()=>finish(Error('Request cancelled'))});}
    catch{finish(Error('Request unavailable'));}
  });}
  function estimateJson(url){
    const headers={Accept:'application/json'};
    if(url.startsWith('https://nominatim.openstreetmap.org/'))headers['User-Agent']='SixxPropertyAssistant/0.7.47 (+https://github.com/TheOfficialsixx/test)';
    return boundedRequest({method:'GET',url,anonymous:true,timeout:15000,headers}).then(r=>{if(r.status<200||r.status>=300)throw Error('Distance service returned '+r.status);return JSON.parse(r.responseText);});
  }
  async function geocodeJson(url){
    const execute=async()=>{
      const cache=typeof savedValue==='function'?savedValue('sixx-geocodes-v1',[]):[];
      const valid=Array.isArray(cache)?cache.filter(r=>r&&typeof r.url==='string'&&Array.isArray(r.data)&&Number.isFinite(r.at)&&Date.now()>=r.at&&Date.now()-r.at<86400000):[];
      const old=valid.find(r=>r.url===url);if(old)return old.data;
      const shared=typeof savedValue==='function'?Number(savedValue('sixx-geocode-last-v1',0))||0:0;
      const wait=Math.max(0,Math.min(1100,Math.max(lastGeocodeAt,shared)+1100-Date.now()));
      if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
      lastGeocodeAt=Date.now();if(typeof saveValue==='function')saveValue('sixx-geocode-last-v1',lastGeocodeAt);
      const data=await estimateJson(url);
      if(Array.isArray(data)&&typeof saveValue==='function')saveValue('sixx-geocodes-v1',[{url,data,at:Date.now()},...valid.filter(r=>r.url!==url)].slice(0,50));
      return data;
    };
    // Same-origin tabs share this lock, so opening several leads does not burst requests.
    if(typeof navigator!=='undefined'&&navigator.locks?.request){
      let entered=false;
      try{return await navigator.locks.request('sixx-property-geocoding',()=>{entered=true;return execute();});}
      catch(error){if(entered)throw error;}
    }
    return execute();
  }
  async function automaticDistance(){
    if(!lead||!distanceEligible(lead)||!panel)return;
    const address=clean(panel.querySelector('#spa-address')?.value),key=distanceKey(),leadId=lead.id;
    const box=panel.querySelector('#spa-distance');if(!box)return;
    if(!lead.street||!listingIdentity(address)||lead.uncertain){distances.set(key,{estimated:true,error:true});box.textContent='Distance unavailable: full physical address needs review.';updateHeader();return;}
    if(distances.get(key)&&!distances.get(key).estimated)return;
    const valid=()=>panel?.isConnected&&lead.id===leadId&&distanceKey()===key&&clean(panel.querySelector('#spa-address')?.value)===address;
    const cachedEstimate=estimateRequests.get(address);
    if(cachedEstimate?.failed&&(cachedEstimate.retryAt>Date.now()||!cachedEstimate.retryAt)){
      distances.set(key,{estimated:true,error:true});box.textContent='Distance unavailable.'+(cachedEstimate.retryAt?' Retrying automatically.':' Verify in Maps if needed.');
      const detail=panel.querySelector('#spa-distance-details');if(detail)detail.textContent=cachedEstimate.error||'Previous lookup failed. Use Retry checks.';updateHeader();return;
    }
    const attempts=(cachedEstimate?.attempts||0)+(cachedEstimate?.failed?1:0);
    if(cachedEstimate?.failed&&cachedEstimate.retryAt<=Date.now())estimateRequests.delete(address);
    if(cachedEstimate&&Date.now()-cachedEstimate.started>=LISTING_TTL)estimateRequests.delete(address);
    if(!estimateRequests.has(address)){
      const job=(async()=>{
        const places=await geocodeJson('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=ca&limit=5&q='+encodeURIComponent(address+', Canada'));
        // A first search hit can be a road or a neighbourhood, not the house.
        // Consider the bounded result set, but never route to a nonmatching hit.
        let match=distanceCandidate(places,address);
        if(!match){
          for(const fallback of distanceFallbackQueries(address)){
            if(!valid())throw Error('Lead changed');
            const candidates=await geocodeJson('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=ca&limit=5&q='+encodeURIComponent(fallback.query));
            match=areaDistanceCandidate(candidates,fallback);if(match)break;
          }
        }
        const p=match?.place,lat=Number(p?.lat),lon=Number(p?.lon);
        if(!p||!Number.isFinite(lat)||!Number.isFinite(lon)||lat<41||lat>84||lon< -141||lon> -52)throw Error('No usable address, postal-area or city location found. Verify in Maps.');
        // Area fallbacks are labelled approximations, never house verification or cutoff clearance.
        const route=await estimateJson('https://router.project-osrm.org/route/v1/driving/-79.6441,43.589;'+lon+','+lat+'?overview=false&steps=false');
        const metres=route?.routes?.[0]?.distance;
        if(route.code!=='Ok'||typeof metres!=='number'||!Number.isFinite(metres)||metres<0)throw Error('Driving route unavailable');
        return {km:metres/1000,precision:match.precision,returnedPostal:match.returnedPostal||''};
      })();
      estimateRequests.set(address,{promise:job,started:Date.now(),attempts:attempts||1});if(estimateRequests.size>50)estimateRequests.delete(estimateRequests.keys().next().value);
    }
    const retry=panel.querySelector('#spa-distance-retry');if(retry){retry.hidden=true;retry.style.display='none';}
    box.textContent='Calculating driving distance automatically…';
    try{
      const entry=estimateRequests.get(address),result=await entry.promise,km=result.km;if(!valid()||(distances.get(key)&&!distances.get(key).estimated))return;
      distances.set(key,{km,precision:result.precision,returnedPostal:result.returnedPostal,estimated:true,readAt:Date.now()});
      const approximate=result.precision!=='address';
      box.dataset.tone=!approximate&&gtaMarket(lead.region)&&km>150?'red':'';
      const area=result.precision==='postal'?'Postal-area':result.precision==='city'?'City-area':'Street';
      box.textContent=km.toFixed(1)+(result.precision==='address-review'?' km · Address candidate: postal differs ('+result.returnedPostal+'). Verify before using cutoff.':approximate?' km · Approximate · '+area+' estimate, NOT house distance.':' km · Driving estimate from Mississauga.');
      const detail=panel.querySelector('#spa-distance-details');if(detail)detail.textContent=approximate?area+' location only; actual house distance may differ substantially. Do not use this estimate to decide the 150 km cutoff. OpenStreetMap / OSRM; tolls may be included.':'OpenStreetMap / OSRM route. Toll avoidance is not verified.';updateHeader();
    }catch(e){const request=estimateRequests.get(address);if(request){request.failed=true;request.error=e.message;request.retryAt=transientLookupFailure(e.message)&&request.attempts<3?Date.now()+30000*request.attempts:0;}
      if(valid()){distances.set(key,{estimated:true,error:true});box.textContent='Distance unavailable.'+(request?.retryAt?' Retrying automatically.':' Verify in Maps if needed.');const detail=panel.querySelector('#spa-distance-details');if(detail)detail.textContent=e.message;updateHeader();}}
  }
  const housingChecks=new Map();
  function propertyChallenge(title,text=''){
    return /access (?:to this page has been )?denied|verify (?:you are|that you are) human|human verification|captcha|this is taking longer than usual|temporarily unavailable/i.test(clean(title))||/press\s*(?:&|and)\s*hold[\s\S]{0,120}(?:human|bot)|confirm\s+you\s+are\s+(?:a\s+)?human/i.test(clean(text).slice(0,2000));
  }
  function housingHtml(url){return boundedRequest({method:'GET',url,anonymous:true,timeout:18000}).then(r=>{
      if(r.status!==200)throw Error('Unavailable (HTTP '+r.status+')');
      let doc;try{doc=new DOMParser().parseFromString(r.responseText,'text/html');}catch{throw Error('Returned page could not be read');}
      const visible=doc.body?.cloneNode(true);visible?.querySelectorAll('script,style,noscript').forEach(n=>n.remove());
      const title=clean(doc.title),body=clean(visible?.textContent).slice(0,2000);
      if(/captcha|verify you are human|access denied|unusual traffic|pardon our interruption|enable javascript|turn on javascript/i.test(title+' '+body)||/\/sorry\//.test(r.finalUrl||''))throw Error('Site blocked automated access; no automatic result available');
      if(new URL(r.finalUrl||url).hostname==='www.google.com'&&/not redirected within a few seconds/i.test(body+' '+(doc.querySelector('noscript')?.textContent||'')))throw Error('Google requires a browser-rendered search; background browser lookup is needed');
      return {doc,url:r.finalUrl||url};
  });}
  function housingCandidates(doc,source,address=''){
    const found=[];
    for(const a of doc.querySelectorAll('a[href]')){
      try{let u=new URL(a.getAttribute('href'),'https://www.google.com');if(u.hostname==='www.google.com'&&u.pathname==='/url')u=new URL(u.searchParams.get('q')||u.searchParams.get('url'));
        if(['zillow.com','redfin.com','redfin.ca','realtor.com'].includes(u.hostname))u.hostname='www.'+u.hostname;
        if(u.username||u.password)continue;
        const words=normAddress(address.split(',')[0]).split(' ').filter(Boolean),text=normAddress(a.textContent||''),tokens=text.split(/\s+/);
        const redirect=u.protocol==='https:'&&u.hostname==='www.google.com'&&u.pathname==='/goto'&&u.searchParams.has('url')&&words.length>=2&&words.every(w=>tokens.includes(w))&&text.toLowerCase().includes(source.toLowerCase());
        if(listingSource(u.href)===source||redirect){u.hash='';if(!redirect)u.search='';if(!found.some(r=>r.url===u.href)){const haystack=normAddress((a.textContent||'')+' '+decodeURIComponent(u.pathname).replace(/-/g,' '));found.push({url:u.href,score:words.filter(w=>haystack.split(/\s+/).includes(w)).length});}}
      }catch{}
    }return found.sort((a,b)=>b.score-a.score).slice(0,3).map(r=>r.url);
  }
  function housingCandidate(doc,source,address=''){return housingCandidates(doc,source,address)[0]||'';}
  function zillowFacts(doc,url,now){
    const facts=[...doc.querySelectorAll('li')].map(n=>clean(n.textContent));
    const labelled=facts.filter(s=>/^Home type\s*:/i.test(s)).map(s=>clean(s.replace(/^Home type\s*:/i,'')));
    const glance=[...doc.querySelectorAll('[aria-label="At a glance facts"] [role="listitem"]')].map(n=>clean(n.textContent));
    // Read explicit property facts, never similar-home cards or an unscoped page keyword.
    return parseVisibleListing(doc.querySelector('h1')?.textContent||'',[...labelled,...glance].map(propertyLabel),facts,url,now);
  }
  function housingFacts(doc,url,address){
    const source=listingSource(url);if(!source)return null;
    const heading=doc.querySelector('h1')?.textContent||'';
    let result;
    if(source==='Redfin')result=parseRedfinFacts(heading,[...doc.querySelectorAll('#house-info .keyDetails-row')].map(n=>n.textContent),[...doc.querySelectorAll('li')].map(n=>clean(n.textContent)),url,Date.now());
    if(source==='Zillow')result=zillowFacts(doc,url,Date.now());
    if(source==='Realtor.com')result=parseVisibleListing(heading,[...doc.querySelectorAll('main dt,main span,main p')].filter(n=>!n.children.length&&/^Property type\s*:?$/i.test(clean(n.textContent))).map(n=>n.nextElementSibling?.textContent||''),[],url,Date.now());
    if(usableListing(result,address,Date.now()))return result;
    const structured=[];for(const node of doc.querySelectorAll('script[type="application/ld+json"]')){try{structured.push(JSON.parse(node.textContent));}catch{}}
    return structuredHousing(structured,url,address,Date.now());
  }
  // Made by Montana. Maps failures are not proof that an address is wrong.
  function mapsAddressResult(text,addresses,address){
    if(/captcha|unusual traffic|access denied|enable javascript|consent\.google/i.test(text))return {status:'unavailable',label:'Google Maps unavailable · verify address manually'};
    if(/(?:couldn[’']?t|cannot|can[’']?t) find|no results found|no matching results/i.test(text))return {status:'not-found',label:'No Google Maps match · check address spelling and unit'};
    if(addresses.some(a=>listingIdentity(a)&&listingIdentity(a)===listingIdentity(address)))return {status:'matched',label:'Google Maps address matched'};
    return {status:'unavailable',label:'Google Maps address not verified · use Verify address'};
  }
  const addressChecks=new Map();
  function showAddressCheck(){
    const box=panel?.querySelector('#spa-address-status');if(!box||!lead)return;
    const result=addressChecks.get(clean(panel.querySelector('#spa-address')?.value));
    box.title=result?.label||'Google Maps address not checked';
    box.textContent=result?.status==='matched'?'Address matched · Google Maps':result?.status==='not-found'?'Maps found no match · Review address':result?.status==='checking'?'Checking address…':'Address not verified';
    box.hidden=!!matchedListings.length&&(!result||['unavailable','checking'].includes(result.status));
    box.dataset.tone=result?.status==='matched'?'green':'';
  }
  async function automaticAddressCheck(){
    if(!lead||!panel)return;
    const address=clean(panel.querySelector('#spa-address')?.value),id=lead.id;
    if(!address)return;
    const old=addressChecks.get(address);
    if(old&&Date.now()-old.readAt<LISTING_TTL){showAddressCheck();return;}
    const valid=()=>panel?.isConnected&&lead?.id===id&&clean(panel.querySelector('#spa-address')?.value)===address;
    addressChecks.set(address,{status:'checking',label:'Checking Google Maps address…',readAt:Date.now()});showAddressCheck();
    try{
      if(lead.uncertain||!lead.street)throw Error('Physical address needs review');
      const page=await housingHtml(searchUrl('maps',address));
      if(!valid()){addressChecks.delete(address);return;}
      const url=new URL(page.url);
      if(url.hostname!=='www.google.com'||!url.pathname.startsWith('/maps'))throw Error('Maps redirected');
      const body=page.doc.body?.cloneNode(true);body?.querySelectorAll('script,style,noscript').forEach(n=>n.remove());
      const candidates=[...page.doc.querySelectorAll('[data-item-id="address"],[itemprop="streetAddress"]')].map(n=>clean(n.textContent).replace(/^Address:\s*/i,''));
      addressChecks.set(address,{...mapsAddressResult(clean(body?.textContent),candidates,address),readAt:Date.now()});
    }catch{
      if(!valid()){addressChecks.delete(address);return;}
      addressChecks.set(address,{status:'unavailable',label:'Google Maps unavailable · verify address manually',readAt:Date.now()});
    }
    if(addressChecks.size>50)addressChecks.delete(addressChecks.keys().next().value);
    if(valid()){showAddressCheck();refreshWorkflow();}
  }
  function retryFailedChecks(){
    if(!lead||!panel)return;
    const preservationKey=JSON.stringify([lead.id,lead.address]);
    if(/unavailable|needs review before/i.test(preservationResults.get(preservationKey)||'')){preservationResults.delete(preservationKey);automaticPreservation();}
    const address=clean(panel.querySelector('#spa-address')?.value);
    const map=addressChecks.get(address);
    if(map?.status!=='matched'&&map?.status!=='checking'){addressChecks.delete(address);automaticAddressCheck();}
    const route=distances.get(distanceKey()),request=estimateRequests.get(address);
    if(distanceEligible(lead)&&!Number.isFinite(route?.km)&&(!request||request.failed)){estimateRequests.delete(address);automaticDistance();}
    const housing=housingChecks.get(address);
    if(!housing||!Object.values(housing.statuses).some(s=>s==='Checking'||s==='Queued')){housingChecks.delete(address);propertyFallbacks.delete(address);saveValue(PROPERTY_JOBS_KEY,propertyJobs().filter(j=>j.identity!==listingIdentity(address)));automaticHousing(false).then(()=>automaticPropertyFallback(address)).catch(()=>{});}
    if(/unavailable/i.test(panel.querySelector('#spa-dupes')?.textContent||''))duplicateCheck().catch(()=>notice('Duplicate lookup unavailable.'));
  }
  async function automaticHousing(allowTabs=true){
    if(!lead||!panel)return;
    const address=clean(panel.querySelector('#spa-address')?.value);
    if(!lead.street||!listingIdentity(address)||lead.uncertain)return;
    // Start the sequential browser worker immediately, including after cached
    // direct-request failures. It chooses a housing source without a click.
    if(allowTabs)automaticPropertyFallback(address).catch(()=>{});
    const currentLeadId=lead.id,valid=()=>panel?.isConnected&&lead?.id===currentLeadId&&clean(panel.querySelector('#spa-address')?.value)===address;
    const existing=housingChecks.get(address),retryDue=existing?.retryAt&&existing.retryAt<=Date.now();
    if(existing&&!retryDue&&Date.now()<(existing.refreshAt||existing.started+LISTING_TTL))return;
    const state=retryDue?{...existing,started:Date.now(),refreshAt:Date.now()+LISTING_TTL,attempts:existing.attempts+1,retryAt:0}:{started:Date.now(),refreshAt:Date.now()+LISTING_TTL,attempts:1,retryAt:0,statuses:{Zillow:'Queued',Redfin:'Queued','Realtor.com':'Queued'}};housingChecks.set(address,state);
    if(housingChecks.size>30)housingChecks.delete(housingChecks.keys().next().value);
    for(const [key,source] of [['zillow','Zillow'],['redfin','Redfin'],['realtor','Realtor.com']]){
      const cached=sourceResults(savedValue(LISTINGS_KEY,[]),address,Date.now()).find(s=>s.source===source&&s.result)?.result;
      if(cached){state.statuses[source]='Matched';if(Number.isFinite(cached.readAt))state.refreshAt=Math.min(state.refreshAt,cached.readAt+LISTING_TTL);continue;}
      if(retryDue&&!transientLookupFailure(state.statuses[source]))continue;
      if(clean(panel.querySelector('#spa-address')?.value)!==address)return;
      state.statuses[source]='Checking';refreshListing();
      try{
        const search=await housingHtml(searchUrl(key,address));
        if(!valid()){if(housingChecks.get(address)===state)housingChecks.delete(address);return;}
        if(new URL(search.url).hostname!=='www.google.com')throw Error('Search redirected; manual check needed');
        let candidates=housingCandidates(search.doc,source,address);
        if(!candidates.length){
          const broad=await housingHtml('https://www.google.com/search?q='+encodeURIComponent(address+' '+source));
          if(!valid()){if(housingChecks.get(address)===state)housingChecks.delete(address);return;}
          if(new URL(broad.url).hostname!=='www.google.com')throw Error('Search redirected; manual check needed');
          candidates=housingCandidates(broad.doc,source,address);
        }
        if(!candidates.length)throw Error('Automated search found no readable listing link; a listing may still exist. Try Search address.');
        let result=null,mismatch=false;
        for(const candidate of candidates){
          const page=await housingHtml(candidate);
          if(!valid()){if(housingChecks.get(address)===state)housingChecks.delete(address);return;}
          if(listingSource(page.url)!==source)continue;
          result=housingFacts(page.doc,page.url,address);if(result)break;
          const actual=page.doc.querySelector('h1')?.textContent||'';
          saveListingMismatch(address,actual,page.url);mismatch=mismatch||listingAddressMismatch(address,actual);
        }
        if(!result)throw Error(mismatch?'Address mismatch: returned listings did not verify this address. Review manually.':'Listing links found, but address/property type could not be read. Review manually.');
        const old=savedValue(LISTINGS_KEY,[]);if(!saveValue(LISTINGS_KEY,[result,...(Array.isArray(old)?old.filter(r=>r&&!(r.identity===result.identity&&r.source===source)&&Date.now()-r.readAt<LISTING_TTL):[])].slice(0,30)))throw Error('Could not save listing result');
        state.statuses[source]='Matched';
      }catch(e){state.statuses[source]=e.message;}
      if(clean(panel.querySelector('#spa-address')?.value)===address)refreshListing();
    }
    if(state.attempts<3&&Object.values(state.statuses).some(transientLookupFailure))state.retryAt=Date.now()+30000*state.attempts;
    if(allowTabs&&valid())automaticPropertyFallback(address).catch(()=>{});
  }
  const propertyFallbacks=new Set();
  async function automaticPropertyFallback(address){
    if(propertyFallbacks.has(address)||savedValue(PROPERTY_TABS_KEY,true)!==true)return;
    propertyFallbacks.add(address);
    const id=lead?.id,valid=()=>lead?.id===id&&clean(panel?.querySelector('#spa-address')?.value)===address&&savedValue(PROPERTY_TABS_KEY,true)===true;
    // Canadian homes are often absent from the US-only sites. Start with Redfin
    // Canada automatically; still try the remaining sources if it cannot verify.
    const canadian=/\b[A-Z]\d[A-Z]\s?\d[A-Z]\d\b/i.test(address);
    const sources=canadian?['redfin','zillow','realtor']:['zillow','redfin','realtor'];
    const knownRecords=savedValue(LISTINGS_KEY,[]);
    if(Array.isArray(knownRecords)&&knownRecords.length){
      const names={zillow:'Zillow',redfin:'Redfin',realtor:'Realtor.com'},now=Date.now();
      sources.sort((a,b)=>Number(!!knownListingUrl(knownRecords,address,names[b],now))-Number(!!knownListingUrl(knownRecords,address,names[a],now)));
    }
    try{for(const source of sources){
      if(!valid()||sourceResults(savedValue(LISTINGS_KEY,[]),address,Date.now()).some(s=>s.result))return;
      // A fourth open lead must wait for a background slot, not silently skip all sources.
      const busy=()=>propertyJobs().filter(j=>!j.manual&&Date.now()-j.started<60000&&/^(Opening search|Reading listing|Waiting for matching property details)$/.test(j.status)).length>=3;
      for(let wait=0;wait<65&&valid()&&busy();wait++)await new Promise(resolve=>setTimeout(resolve,1000));
      if(!valid())return;
      if(busy()){propertyFallbacks.delete(address);return;}
      if(sourceResults(savedValue(LISTINGS_KEY,[]),address,Date.now()).some(s=>s.result))return;
      const token=openPropertyTabs(false,source);if(!token)continue;
      for(let i=0;i<65&&valid();i++){
        const job=propertyJobs().find(j=>j.token===token);
        if(!job||!/^(Opening search|Reading listing|Waiting for matching property details)$/.test(job.status))break;
        await new Promise(resolve=>setTimeout(resolve,1000));
      }
      if(valid())refreshListing();
    }}finally{if(!valid())propertyFallbacks.delete(address);}
  }
  function resumeAutomaticChecks(){
    if(!panel||!lead||document.hidden)return;
    discoverTerritory();
    const address=clean(panel.querySelector('#spa-address')?.value),now=Date.now();
    const distance=estimateRequests.get(address),housing=housingChecks.get(address);
    if(distance?.retryAt&&distance.retryAt<=now)automaticDistance();
    if(housing&&now>=(housing.refreshAt||housing.started+LISTING_TTL)&&!Object.values(housing.statuses||{}).some(s=>s==='Checking'||s==='Queued')){propertyFallbacks.delete(address);automaticHousing();}
    else{
      if(address&&!propertyFallbacks.has(address))automaticPropertyFallback(address).catch(()=>{});
      if(housing?.retryAt&&housing.retryAt<=now)automaticHousing();
    }
  }
  function housingStatus(address){
    const state=housingChecks.get(address);if(!state)return '';
    const verified=sourceResults(savedValue(LISTINGS_KEY,[]),address,Date.now());
    return '<small>'+esc(Object.entries(state.statuses).map(([site,status])=>site+': '+(verified.some(s=>s.source===site&&s.result)?'Verified':status)).join(' · '))+'</small>';
  }
  function renderListingDifferences(){
    if(!panel||!lead)return;
    const host=panel.querySelector('#spa-extracted');if(!host)return;
    let box=panel.querySelector('#spa-listing-differences');
    if(!box){box=document.createElement('div');box.id='spa-listing-differences';box.setAttribute('role','status');host.after(box);}
    const address=clean(panel.querySelector('#spa-address')?.value||lead.address),now=Date.now(),stored=savedValue('sixx-property-address-differences-v1',[]);
    const groups=(Array.isArray(stored)?stored:[]).filter(r=>r&&listingSource(r.url)===r.source&&r.expected===address&&now>=r.readAt&&now-r.readAt<900000&&!matchedListings.some(m=>m.source===r.source)).map(r=>({source:r.source,url:r.url,rows:addressDifferences(address,r.actual)})).filter(g=>g.rows.length);
    for(const r of matchedListings){if(lead.type&&propertyLabel(lead.type).toLowerCase()!==propertyLabel(r.type).toLowerCase()&&typeComparison(lead.type,r.type).tone!=='green')groups.push({source:r.source,url:r.url,rows:[{label:'Property type',lead:lead.type,listing:propertyLabel(r.type)}]});}
    box.hidden=!groups.length;
    const signature=JSON.stringify([address,groups]);
    if(groups.length&&box.dataset.signature!==signature){const section=box.closest('details');if(section)section.open=true;}
    box.dataset.signature=signature;
    box.innerHTML=groups.length?'<strong>Details differ · Review</strong>'+groups.map(g=>'<div><a href="'+esc(g.url)+'" target="_blank" rel="noopener noreferrer">'+esc(g.source)+'</a>'+g.rows.map(r=>'<small><b>'+esc(r.label)+'</b><br>Lead: '+esc(r.lead)+'<br>Listing: '+esc(r.listing)+'</small>').join('')+'</div>').join(''):'';
    if(groups.length)box.title='Differences require review. A similar address is not a verified match. Condo and building-type labels may describe different aspects of a property.';
  }
  function refreshListing(){
    if(!panel||!lead)return;
    const box=panel.querySelector('#spa-extracted');if(!box)return;
    const address=panel.querySelector('#spa-address')?.value||lead.address;
    const saved=savedValue(LISTINGS_KEY,[]);
    const sources=sourceResults(saved,address,Date.now());matchedListings=sources.map(s=>s.result).filter(Boolean);matchedListing=matchedListings[0]||null;
    showAddressCheck();
    lead.listingTypes=matchedListings.map(r=>r.type);
    const summary=propertyCheckSummary(matchedListings,housingChecks.get(clean(address)),lead.type);
    lead.propertyCheck=summary;
    const conflict=matchedListings.some((a,i)=>matchedListings.slice(i+1).some(b=>propertyLabel(a.type).toLowerCase()!==propertyLabel(b.type).toLowerCase()));
    box.dataset.tone=matchedListings.some(r=>manufacturedType(r.type+' '+r.style))?'red':'';
    if(!matchedListings.length){const checking=Object.values(housingChecks.get(clean(address))?.statuses||{}).some(s=>s==='Checking'||s==='Queued');box.innerHTML='<strong>'+esc(checking?'Checking property…':summary.label)+'</strong>';box.title=Object.entries(housingChecks.get(clean(address))?.statuses||{}).map(([site,status])=>site+': '+status).join('\n');updateHeader();return;}
    const types=[...new Set(matchedListings.map(r=>propertyLabel(r.type)))],developments=[...new Set(matchedListings.map(r=>r.development).filter(Boolean))];
    box.innerHTML=`<div class="spa-property-result"><strong>${esc(conflict?'Property types differ · Review':types[0])}</strong> · <span class="spa-matched-sources">Verified by ${matchedListings.map(r=>`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" title="${esc(propertyLabel(r.type)+' · '+r.address+' · '+new Date(r.readAt).toLocaleTimeString())}">${esc(r.source)}</a>`).join(' · ')}</span></div>${conflict?`<small>${esc(matchedListings.map(r=>r.source+': '+propertyLabel(r.type)).join(' · '))}</small>`:''}${developments.length?`<details><summary>Development details</summary><p>${esc(developments.join(' · '))}</p></details>`:''}`;box.title=typeComparison(lead.type,types[0]).text;updateHeader();
  }
  function updateHeader(){renderListingDifferences();const retry=panel.querySelector('#spa-distance-retry');if(retry){retry.hidden=!distances.get(distanceKey())?.error;retry.style.display=retry.hidden?'none':'';}const facts=panel.querySelector('#spa-extracted');if(facts)facts.querySelector('.housing-status')?.remove();const s=headerSummary(lead,distances.get(distanceKey()));panel.querySelector('#spa-title').textContent=s.title;panel.querySelector('#spa-subtitle').textContent=s.detail;panel.dataset.over=String(s.over);const stop=panel.querySelector('#spa-stop');stop.hidden=!(manufacturedType(lead.type)||manufacturedType(listingType)||matchedListings.some(r=>manufacturedType(r.type+' '+r.style)));stop.textContent=stop.hidden?'':"CAN'T DO WORK · Manufactured/mobile";stop.style.display=stop.hidden?'none':'block';
    let checkBadge=panel.querySelector('#spa-check-badge');if(!checkBadge){checkBadge=document.createElement('small');checkBadge.id='spa-check-badge';panel.querySelector('.spa-heading').append(checkBadge);}
    checkBadge.textContent=lead.propertyCheck?.warning||(!distanceEligible(lead)?lead.propertyCheck?.label:'')||'';checkBadge.hidden=!checkBadge.textContent;
    const warning=unitWarning(panel.querySelector('#spa-address')?.value||lead.address,lead.type,listingType,matchedListings.map(r=>r.type).join(' / '),lead.condoHint);
    const acknowledged=unitAcknowledgments.has(unitReviewKey());warning.show=warning.show&&!acknowledged;
    const badge=panel.querySelector('#spa-unit-badge');badge.hidden=!warning.show;badge.textContent=warning.show?'Check unit number':'';
    const detail=panel.querySelector('#spa-unit-warning');if(detail){detail.hidden=!warning.show;detail.textContent=warning.show?'Check whether a unit applies. Not all condos or townhouses need one.':'';}
    const unitButton=panel.querySelector('#spa-unit-reviewed');if(unitButton){unitButton.hidden=!(warning.show||acknowledged);unitButton.textContent=acknowledged?'No unit applies · Undo':'Checked: no unit applies';}
  }
  // Made by Montana. Preserve creator credit when reviewing this interface.
  function startPanel(){styles();panel=document.createElement('aside');panel.id=ID;panel.setAttribute('aria-label','Property Assistant test panel');panel.innerHTML='<header><div class="spa-heading"><small id="spa-version">TEST · v0.7.47</small><div id="spa-compact" aria-live="polite"></div><strong id="spa-title">Property Assistant · TEST</strong><small id="spa-subtitle"></small><span id="spa-stop" class="spa-stop" style="display:none"></span></div><button data-action="mini" aria-label="Minimize">−</button></header><main></main><footer><span id="spa-notice" role="status" aria-live="polite"></span><button id="spa-reset-layout" title="Restore default window position and size">Reset layout</button><small id="spa-credit" style="flex-basis:100%" title="Made by Montana. Authorized internal review and testing only. No reproduction, redistribution, republication, or removal of attribution without Montana’s prior written consent. Unofficial tool.">Made by Montana</small></footer>';document.body.append(panel);restore();panel.querySelector('#spa-reset-layout').onclick=resetLayout;
    const unitBadge=document.createElement('small');unitBadge.id='spa-unit-badge';unitBadge.hidden=true;panel.querySelector('.spa-heading').append(unitBadge);
    const audioControls=document.createElement('div');audioControls.className='spa-audio-settings';audioControls.innerHTML='<button type="button" id="spa-history-sound">Enable sound</button><button type="button" id="spa-history-ack" hidden>Acknowledge</button><small id="spa-audio-status" role="status"></small>';panel.querySelector('footer').append(audioControls);
    panel.querySelector('#spa-audio-status').onclick=unlockHistorySound;
    panel.querySelector('#spa-history-sound').onclick=()=>{const enabled=!historySoundEnabled();if(!saveValue(HISTORY_SOUND_KEY,enabled)){notice('Could not save sound preference.');return;}updateHistorySound();if(enabled)unlockHistorySound();};
    panel.querySelector('#spa-history-ack').onclick=()=>{historyAcknowledged=historyAlarmKey;updateHistorySound();};updateHistorySound();
    const themeSelect=document.createElement('select');themeSelect.id='spa-theme';themeSelect.setAttribute('aria-label','Color theme');
    const themeGroups=new Map();
    function favoriteThemes(){const value=savedValue('sixx-property-favorite-themes-v1',[]);return Array.isArray(value)?[...new Set(value.filter(key=>Object.hasOwn(THEMES,key)))]:[];}
    function rebuildThemes(){
    const current=panel.dataset.theme||savedValue(THEME_KEY,'destiny'),favorites=favoriteThemes();themeSelect.replaceChildren();themeGroups.clear();
    for(const [value,theme] of Object.entries(THEMES).sort(([a],[b])=>Number(favorites.includes(b))-Number(favorites.includes(a)))){const groupName=favorites.includes(value)?'Favorites':theme.group||'Original themes';if(!themeGroups.has(groupName)){const group=document.createElement('optgroup');group.label=groupName;themeGroups.set(groupName,group);themeSelect.append(group);}const option=document.createElement('option');option.value=value;option.textContent=theme.label;themeGroups.get(groupName).append(option);}
    themeSelect.value=current;
    }
    rebuildThemes();
    panel.querySelector('footer').prepend(themeSelect);applyTheme(savedValue(THEME_KEY,'destiny'));
    themeSelect.onchange=()=>{applyTheme(themeSelect.value);if(!saveValue(THEME_KEY,themeSelect.value))notice('Theme changed; could not save preference.');};
    const settings=document.createElement('details');settings.id='spa-settings';
    applyDisplayPreferences();
    const settingsTitle=document.createElement('summary');settingsTitle.textContent='⚙ Settings';settingsTitle.setAttribute('aria-label','Settings: appearance, minimized details, motion, sound and layout');settings.append(settingsTitle);
    const settingsBody=document.createElement('div');settingsBody.className='spa-settings-body';settings.append(settingsBody);
    const themeLabel=document.createElement('label');themeLabel.textContent='Color theme';themeLabel.append(themeSelect);settingsBody.append(themeLabel,audioControls,panel.querySelector('#spa-reset-layout'));
    function saveDisplay(key,value){
      const prefs=displayPreferences(savedValue('sixx-property-display-v1',{}));prefs[key]=value;
      if(!saveValue('sixx-property-display-v1',prefs)){notice('Could not save display preference.');return;}
      applyDisplayPreferences();updateQuickBubble();clamp();
    }
    const appearance=document.createElement('fieldset');appearance.className='spa-preferences';
    const legend=document.createElement('legend');legend.textContent='Display & accessibility';appearance.append(legend);
    for(const [key,label,options] of [['density','Spacing & text',[['compact','Compact spacing'],['comfortable','Comfortable'],['large','Large text']]],['motion','Notifications',[['pulse','Pulsing dots'],['steady','Steady dots (no animation)']]]]){
      const labelNode=document.createElement('label');labelNode.textContent=label;
      const select=document.createElement('select');select.id='spa-pref-'+key;
      for(const [value,text] of options){const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);}
      select.value=displayPreferences(savedValue('sixx-property-display-v1',{}))[key];select.onchange=()=>saveDisplay(key,select.value);
      labelNode.append(select);appearance.append(labelNode);
    }
    const minimized=document.createElement('fieldset');minimized.className='spa-preferences';
    const miniLegend=document.createElement('legend');miniLegend.textContent='Compact view details';minimized.append(miniLegend);
    for(const [key,label] of [['distance','Canadian distance'],['property','Property type']]){
      const labelNode=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='spa-pref-'+key;
      input.checked=displayPreferences(savedValue('sixx-property-display-v1',{}))[key];input.onchange=()=>saveDisplay(key,input.checked);
      labelNode.append(input,document.createTextNode(' '+label));minimized.append(labelNode);
    }
    minimized.title='History warnings always remain visible. Each main section remembers whether you leave it open or closed.';
    settingsBody.append(appearance,minimized);
    const companySettings=document.createElement('details');
    companySettings.innerHTML='<summary>Automatic lead updates</summary><label><input type="checkbox" id="spa-company-updates"> Update interaction notes and contract-ready details</label><button type="button" id="spa-company-retry">Retry lead updates</button><button type="button" id="spa-company-undo">Restore yellow-box backup</button><small>Restoring notes pauses automatic lead updates. Saved name/address changes are not undone by this button.</small>';
    settingsBody.append(companySettings);
    const companyToggle=companySettings.querySelector('input');companyToggle.checked=savedValue('sixx-company-updates-enabled-v1',true)===true;
    companyToggle.onchange=()=>{saveValue('sixx-company-updates-enabled-v1',companyToggle.checked);if(companyToggle.checked)document.dispatchEvent(new CustomEvent('sixx-recheck-company'));};
    companySettings.querySelector('#spa-company-retry').onclick=()=>document.dispatchEvent(new CustomEvent('sixx-recheck-company'));
    companySettings.querySelector('#spa-company-undo').onclick=()=>document.dispatchEvent(new CustomEvent('sixx-undo-company-notes'));
    watchValue('sixx-company-updates-enabled-v1',()=>{companyToggle.checked=savedValue('sixx-company-updates-enabled-v1',true)===true;});
    const autoLabel=document.createElement('label'),autoToggle=document.createElement('input');autoToggle.id='spa-auto-tabs';autoToggle.type='checkbox';autoToggle.checked=savedValue(PROPERTY_TABS_KEY,true)===true;
    autoLabel.title='Finds and reads matching listings automatically, one background tab at a time. Closes only tabs opened by this tool.';
    autoToggle.onchange=()=>{if(!saveValue(PROPERTY_TABS_KEY,autoToggle.checked)){autoToggle.checked=savedValue(PROPERTY_TABS_KEY,true)===true;return;}if(autoToggle.checked&&lead){const address=clean(panel.querySelector('#spa-address')?.value);propertyFallbacks.delete(address);automaticHousing();}};
    autoLabel.append(autoToggle,document.createTextNode(' Automatic property checks'));settingsBody.append(autoLabel);
    const resetOrder=document.createElement('button');resetOrder.type='button';resetOrder.textContent='Reset section order';
    resetOrder.onclick=()=>{if(saveValue(SECTION_ORDER_KEY,DEFAULT_SECTION_ORDER)){applySectionOrder();notice('Default section order restored.');}else notice('Could not save section order.');};settingsBody.append(resetOrder);
    const resetSizes=document.createElement('button');resetSizes.type='button';resetSizes.textContent='Reset section sizes';resetSizes.onclick=resetSectionHeights;settingsBody.append(resetSizes);
    const resetAppearance=document.createElement('button');resetAppearance.textContent='Reset appearance';
    resetAppearance.title='Reset theme, size and position only. Other preferences and results stay unchanged.';
    resetAppearance.onclick=()=>{applyTheme('destiny');saveValue(THEME_KEY,'destiny');resetLayout();notice('Appearance reset. Other preferences and results kept.');};settingsBody.append(resetAppearance);
    const artworkLabel=document.createElement('label'),artworkInput=document.createElement('input');artworkInput.type='checkbox';artworkInput.checked=displayPreferences(savedValue('sixx-property-display-v1',{})).artwork;
    artworkInput.onchange=()=>saveDisplay('artwork',artworkInput.checked);artworkLabel.append(artworkInput,document.createTextNode(' Show theme artwork'));appearance.append(artworkLabel);
    const favorite=document.createElement('button');favorite.textContent='☆ Toggle favorite for current theme';favorite.title='Add or remove the selected theme from Favorites at the top of the theme list.';
    favorite.onclick=()=>{const key=panel.dataset.theme,list=favoriteThemes();if(!saveValue('sixx-property-favorite-themes-v1',list.includes(key)?list.filter(v=>v!==key):[...list,key])){notice('Could not save favorites.');return;}rebuildThemes();notice(THEMES[key].label+(favoriteThemes().includes(key)?' added to favorites.':' removed from favorites.'));};
    const gallery=document.createElement('details'),galleryTitle=document.createElement('summary'),swatches=document.createElement('div');galleryTitle.textContent='Preview all themes';gallery.append(galleryTitle,swatches);swatches.className='spa-theme-previews';
    for(const [key,t] of Object.entries(THEMES)){
      const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Use '+t.label+' theme');button.style.background=t.bg;button.style.color=t.text;button.style.borderColor=t.border;
      const colors=document.createElement('span');colors.className='spa-theme-swatches';colors.setAttribute('aria-hidden','true');
      for(const color of [t.bg,t.surface,t.accent,t.pink]){const dot=document.createElement('i');dot.style.background=color;colors.append(dot);}
      button.append(colors,document.createTextNode(t.label));button.onclick=()=>{applyTheme(key);saveValue(THEME_KEY,key);};swatches.append(button);
    }
    themeLabel.after(favorite,gallery);
    const guide=document.createElement('details'),guideTitle=document.createElement('summary'),guideText=document.createElement('p');guideTitle.textContent='Version & update help';guideText.textContent='TEST v0.7.47 · Made by Montana. Install the new test script, disable older Property Assistant copies, then refresh your lead tabs. Keep the separate historic tool if you use it. Check marks mean a matching property type was read, not permission to confirm. Red X: mobile/manufactured; amber: review needed. External checks can be unavailable. Automatic contract-ready updates and yellow-box interaction summaries are enabled.';guide.append(guideTitle,guideText);settingsBody.append(guide);
    const snapLabel=document.createElement('label'),snapInput=document.createElement('input');snapInput.type='checkbox';snapInput.checked=savedValue('sixx-property-edge-snap-v1',false)===true;snapInput.onchange=()=>{if(!saveValue('sixx-property-edge-snap-v1',snapInput.checked))notice('Could not save edge snapping preference.');};snapLabel.append(snapInput,document.createTextNode(' Snap bubble near screen edges'));settingsBody.append(snapLabel);
    const report=document.createElement('button');report.textContent='Copy issue report';report.title='Copies tool diagnostics only. No homeowner information.';report.onclick=()=>copy(safeIssueReport());settingsBody.append(report);panel.querySelector('footer').prepend(settings);
    const soundBar=document.createElement('div');soundBar.id='spa-sound-bar';
    soundBar.innerHTML='<span id="spa-sound-label">Muted</span><button id="spa-sound-switch" type="button" role="switch" aria-label="Alert sound" aria-checked="false"><span aria-hidden="true">🔇</span><i aria-hidden="true"></i><span aria-hidden="true">🔊</span></button>';
    panel.append(soundBar);soundBar.querySelector('button').onclick=()=>panel.querySelector('#spa-history-sound').click();updateHistorySound();
    const header=panel.querySelector('header');
    const settingsShortcut=document.createElement('button');settingsShortcut.textContent='⚙';settingsShortcut.title='Settings';settingsShortcut.setAttribute('aria-label','Open settings');
    settingsShortcut.onclick=()=>{setPanelMode('full');settings.open=!settings.open;if(settings.open)settingsTitle.focus();};header.append(settingsShortcut);
    header.onpointerdown=e=>{if(e.button!==0||e.target.closest('button,a'))return;const r=panel.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;header.setPointerCapture(e.pointerId);header.onpointermove=m=>{panel.style.left=m.clientX-x+'px';panel.style.top=m.clientY-y+'px';panel.style.right='auto';clamp();};header.onpointerup=header.onpointercancel=()=>{header.onpointermove=null;save();};};
    panel.querySelector('[data-action=mini]').onclick=()=>setPanelMode(panel.dataset.mini==='true'?'full':'compact');
    const bubbleShortcut=document.createElement('button');bubbleShortcut.textContent='○';bubbleShortcut.title='Bubble mode';bubbleShortcut.setAttribute('aria-label','Bubble mode');bubbleShortcut.onclick=()=>setPanelMode('bubble');header.append(bubbleShortcut);
    const quick=document.createElement('button');quick.id='spa-quick-bubble';panel.append(quick);
    let dragged=false;
    quick.onpointerdown=e=>{if(e.button!==0)return;dragged=false;const r=panel.getBoundingClientRect(),x=e.clientX,y=e.clientY;quick.setPointerCapture(e.pointerId);quick.onpointermove=m=>{if(Math.hypot(m.clientX-x,m.clientY-y)>4)dragged=true;if(!dragged)return;panel.style.left=r.left+m.clientX-x+'px';panel.style.top=r.top+m.clientY-y+'px';panel.style.right='auto';clamp();};quick.onpointerup=quick.onpointercancel=()=>{quick.onpointermove=null;snapBubbleToEdge();save();};};
    quick.onclick=()=>{if(dragged){dragged=false;return;}const target=quick.dataset.target;setPanelMode('full');const item=panel.querySelector('#'+target);const section=item?.closest('details');if(section)section.open=true;item?.scrollIntoView({block:'nearest'});};
    updateQuickBubble();const quickTimer=setInterval(()=>{if(!quick.isConnected){clearInterval(quickTimer);return;}updateQuickBubble();refreshCheckFreshness();refreshWorkflow();},1500);
    if(typeof ResizeObserver==='function')new ResizeObserver(()=>{clearTimeout(saveTimer);saveTimer=setTimeout(()=>{clamp();save();},220);}).observe(panel);
    else {panel.addEventListener('pointerup',()=>{clamp();save();});startupIssues.add('Resize observer unavailable');}
    window.addEventListener('storage',e=>{if(e.key===KEY){windowSync=true;restore();setTimeout(()=>windowSync=false,500);}});
    window.addEventListener('resize',()=>{clamp();save();});
  }
  const SECTION_ORDER_KEY='sixx-property-section-order-v1';
  const DEFAULT_SECTION_ORDER=['distance','history','preservation','duplicates','property','forms'];
  function normalizedSectionOrder(value){
    const order=Array.isArray(value)?[...new Set(value.filter(k=>DEFAULT_SECTION_ORDER.includes(k)))]:[];
    return [...order,...DEFAULT_SECTION_ORDER.filter(k=>!order.includes(k))];
  }
  function reorderedSections(order,visible,key,target,after){
    const list=visible.filter(k=>k!==key),index=list.indexOf(target);
    if(index<0||key===target||!visible.includes(key))return order;
    list.splice(index+(after?1:0),0,key);
    let i=0;return normalizedSectionOrder(order).map(k=>visible.includes(k)?list[i++]:k);
  }
  function applySectionOrder(){
    const main=panel?.querySelector('main');if(!main)return;
    const order=normalizedSectionOrder(savedValue(SECTION_ORDER_KEY,[]));
    const sections=[...main.children].filter(n=>n.dataset.orderKey);
    const wanted=order.map(k=>sections.find(n=>n.dataset.orderKey===k)).filter(Boolean);
    if(panel.dataset.historyAlert==='true'){const index=wanted.findIndex(n=>n.dataset.orderKey==='history');if(index>0)wanted.unshift(wanted.splice(index,1)[0]);}
    if(wanted.some((n,i)=>n!==sections[i]))for(const node of wanted)main.append(node);
  }
  function moveSection(key,target,after=false){
    const main=panel?.querySelector('main');if(!main)return;
    const visible=[...main.children].map(n=>n.dataset.orderKey).filter(Boolean);
    const order=reorderedSections(normalizedSectionOrder(savedValue(SECTION_ORDER_KEY,[])),visible,key,target,after);
    if(!saveValue(SECTION_ORDER_KEY,order)){notice('Could not save section order.');return;}
    applySectionOrder();notice('Section order saved.');
  }
  function sectionMoveControls(section,host,key,title){
    section.dataset.orderKey=key;
    if(host.querySelector('.spa-move-controls'))return;
    const controls=document.createElement('span');controls.className='spa-move-controls';
    controls.innerHTML='<button type="button" draggable="true" data-section-drag aria-label="Drag '+esc(title)+' section" title="Drag to reorder"><svg viewBox="0 0 20 20" width="12" height="12" aria-hidden="true"><path d="M4 6h12M4 10h12M4 14h12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
    controls.onclick=e=>{e.preventDefault();e.stopPropagation();};
    const handle=controls.querySelector('[data-section-drag]');
    handle.ondragstart=e=>{section.parentElement.dataset.dragSection=key;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',key);section.dataset.dragging='true';};
    handle.ondragend=()=>{delete section.parentElement.dataset.dragSection;for(const n of section.parentElement.children){delete n.dataset.drop;delete n.dataset.dragging;}};
    section.ondragover=e=>{const moving=section.parentElement.dataset.dragSection;if(!moving||moving===key)return;e.preventDefault();e.dataTransfer.dropEffect='move';section.dataset.drop=e.clientY<section.getBoundingClientRect().top+section.offsetHeight/2?'before':'after';};
    section.ondragleave=e=>{if(!section.contains(e.relatedTarget))delete section.dataset.drop;};
    section.ondrop=e=>{const moving=section.parentElement.dataset.dragSection;if(!moving)return;e.preventDefault();e.stopPropagation();const after=section.dataset.drop==='after';delete section.parentElement.dataset.dragSection;for(const n of section.parentElement.children){delete n.dataset.drop;delete n.dataset.dragging;}moveSection(moving,key,after);};
    host.prepend(controls);
  }
  const SECTION_HEIGHT_KEY='sixx-property-section-heights-v1';
  let sectionSizeObservers=[];
  function sectionHeight(value){return typeof value==='number'&&Number.isFinite(value)?Math.max(72,Math.min(900,Math.round(value))):null;}
  function resetSectionHeights(){
    if(!saveValue(SECTION_HEIGHT_KEY,{})){notice('Could not reset section sizes.');return;}
    for(const body of panel.querySelectorAll('.spa-section-body'))body.style.height='';
    notice('Section sizes reset.');
  }
  function setupSections(main){
    for(const observer of sectionSizeObservers)observer.disconnect();sectionSizeObservers=[];
    const savedHeights=savedValue(SECTION_HEIGHT_KEY,{});
    let preferences={};try{preferences=JSON.parse(localStorage.getItem('sixx-property-sections-v1')||'{}')||{};}catch{}
    const definitions=[['distance','spa-distance'],['history','spa-history'],['preservation','spa-preservation'],['duplicates','spa-dupes'],['property','spa-extracted'],['forms','spa-quick-forms']];
    for(const [key,id] of definitions){
      const section=main.querySelector('#'+id)?.closest('section');if(!section)continue;
      const title=section.querySelector(':scope > strong');if(!title)continue;
      const details=document.createElement('details');details.className='spa-section';details.dataset.section=key;
      details.open=typeof preferences[key]==='boolean'?preferences[key]:key==='distance';
      const summary=document.createElement('summary'),label=document.createElement('span');label.className='spa-section-title';label.textContent=title.textContent;summary.append(label);
      const body=document.createElement('div');body.className='spa-section-body';title.remove();
      while(section.firstChild)body.append(section.firstChild);
      details.append(summary,body);section.append(details);
      if(key==='property'){
        const retry=body.querySelector('#spa-retry-checks');
        if(retry){const action=retry.onclick;retry.className='spa-section-recheck';retry.textContent='↻';retry.setAttribute('aria-label','Recheck failed checks');retry.onclick=e=>{e.preventDefault();e.stopPropagation();action?.call(retry,e);};panel.querySelector('header').append(retry);}
      }
      const height=sectionHeight(savedHeights?.[key]);if(height)body.style.height=height+'px';
      body.title='Drag the bottom-right corner to resize this section';
      summary.title='Click to expand or collapse';
      let previousHeight=body.style.height;
      const rememberHeight=()=>{
        if(!body.isConnected||!details.open||body.style.height===previousHeight)return;
        previousHeight=body.style.height;const next=sectionHeight(parseFloat(body.style.height));if(!next)return;
        const values=savedValue(SECTION_HEIGHT_KEY,{});
        saveValue(SECTION_HEIGHT_KEY,{...(values&&typeof values==='object'&&!Array.isArray(values)?values:{}),[key]:next});
      };
      if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(rememberHeight);observer.observe(body);sectionSizeObservers.push(observer);}
      body.addEventListener('pointerup',rememberHeight);
      sectionMoveControls(section,summary,key,title.textContent);
      details.addEventListener('toggle',()=>{try{const saved=JSON.parse(localStorage.getItem('sixx-property-sections-v1')||'{}')||{};saved[key]=details.open;localStorage.setItem('sixx-property-sections-v1',JSON.stringify(saved));}catch{}});
      main.append(section);
    }
    applySectionOrder();
  }

  const calendarStates=new Map();
  let formsCalendarToolkit;
  function toolkit(){return formsCalendarToolkit||(formsCalendarToolkit=createFormsCalendarToolkit());}
  const QUICK_FORMS=[['Pull Up','showPullUpForm'],['OB Set','showOBForm'],['Cancel Save','showCancelSaveForm'],['Cancelled Lead','showCancelledLeadForm'],['Result Change','showApptResultChangeForm'],['Rep to Result','showRepToResultForm'],['Bad Lead','showBadLeadsForm'],['Glitch Lead','showGlitchLeadsForm'],['Appointment Credit','showApptCreditForm'],['Out of Territory','showOOTForm']];
  function setupQuickForms(){
    const host=panel?.querySelector('#spa-quick-forms');if(!host)return;
    for(const [label,handler] of QUICK_FORMS){const button=document.createElement('button');button.type='button';button.textContent=label;button.title='Open and prefill for review. You submit the form.';button.onclick=()=>{button.dataset.leadId=String(lead?.id||'');toolkit().handlers[handler](button);};host.append(button);}
  }
  function paintCalendarState(){
    if(!panel||!lead)return;
    const state=calendarStates.get(String(lead.id));
    const box=panel.querySelector('#spa-calendar-glitch');if(box){box.textContent=state?[state.text,state.sub].filter(Boolean).join(' · '):'Calendar check pending';box.dataset.tone=state?.kind==='glitch'?'red':'';}
    let alert=panel.querySelector('#spa-calendar-alert');if(!alert){alert=document.createElement('button');alert.type='button';alert.id='spa-calendar-alert';panel.prepend(alert);}
    alert.hidden=state?.kind!=='glitch';alert.textContent='Possible appointment glitch · Review';alert.title=box?.textContent||'';
    alert.onclick=()=>{if(panel.dataset.mini==='true')panel.querySelector('[data-action=mini]')?.click();const section=box?.closest('details');if(section)section.open=true;box?.scrollIntoView({block:'nearest'});};
  }
  async function checkCalendarGlitch(){
    if(!lead||!panel)return;const current={...lead};
    if(document.querySelector('.ctk-fab,.ctk-popup')){calendarStates.set(String(current.id),{kind:'external',text:'Company toolkit is checking the calendar. Duplicate calendar scan paused.'});paintCalendarState();return;}
    if(calendarStates.has(String(current.id))){paintCalendarState();return;}
    calendarStates.set(String(current.id),{kind:'checking',text:'Checking appointment calendar…'});paintCalendarState();
    const run=async()=>{if(lead?.id===current.id)await toolkit().check(toolkit().store(),String(current.id),current.name,'','full');};
    try{
      if(navigator.locks?.request)await navigator.locks.request('sixx-calendar-check',{ifAvailable:true},async lock=>{if(lock)await run();else calendarStates.set(String(current.id),{kind:'unknown',text:'Calendar check busy in another tab. Recheck shortly.'});});
      else calendarStates.set(String(current.id),{kind:'unknown',text:'Calendar check unavailable: cannot coordinate browser tabs.'});
    }catch{calendarStates.set(String(current.id),{kind:'error',text:'Calendar check unavailable. Recheck before relying on it.'});}
    if(calendarStates.get(String(current.id))?.kind==='checking')calendarStates.set(String(current.id),{kind:'unknown',text:'Calendar coverage not verified. Recheck before relying on it.'});
    paintCalendarState();
  }
  // BEGIN TOOLKIT FORMS AND CALENDAR
  // ConfirmationMGR Confirmation Text Toolkit 10.9.5: selected non-messaging functions.
  // Source: https://gist.github.com/ConfirmationMGR/5786d89dce6368214b2f665c246d6eae
  // Original authorship retained. Integration by Montana; no SMS, promos, or webhook sending.
  function createFormsCalendarToolkit(){

function showToast(message){if(panel)notice(clean(message));}
function ctkOp(){return {CODES:{Chattanooga:'792',Cincinnati:'576',Georgia:'930',Indianapolis:'867',Knoxville:'790','Long Island':'800',Nashville:'791','New Jersey':'535','San Francisco':'890','South Bend':'868',Toronto:'914',Westchester:'534'}};}
function ctkDupSetState(st){if(st&&String(st.leadId)===String(lead?.id)){calendarStates.set(String(st.leadId),st);paintCalendarState();}}
function ctkDupApply(){}
const CTK_VER = (typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) ? GM_info.script.version : '10.9.5';

const PULL_UP_FORM_URL     = 'https://forms.monday.com/forms/1f1451588a12b259fec1b62c46bb4819?r=use1';

const ARC_FORM_URL = 'https://forms.monday.com/forms/49278cceb230f58458c2e58dd630fb90?r=use1';

const CAL_FORM_URL = 'https://forms.monday.com/forms/a84486242555294d3554f55e7df7a511?r=use1';

const CAL_TERRITORY_MAP = {
    'Chattanooga':'Chattanooga','Cincinnati':'Cincinnati','Georgia':'Georgia',
    'Indianapolis':'Indianapolis','Knoxville':'Knoxville','Long Island':'Long Island',
    'Nashville':'Nashville','New Jersey':'New Jersey','San Francisco':'San Francisco',
    'South Bend':'South Bend','Toronto':'GTA','Westchester':'Westchester'
  };

const CAL_APPT_TIMES = ['10:00 AM','10:30 AM','11:00 AM','2:00 PM','2:30 PM','3:00 PM','3:30 PM','6:30 PM','7:00 PM','7:30 PM'];

const CS_FORM_URL = 'https://forms.monday.com/forms/4ebb9d22e9060fee95a80cb61225d2b6?r=use1';

const OOT_FORM_URL = 'https://forms.monday.com/forms/47ff8dc5fad0a3e5d2e4d3c7e8c9e3c8?r=use1';

const OOT_CITIES = 'Washago|Brampton|Oakville|Oshawa|York|Etobicoke|Glencoe|Markham|Maple|East York|Hamilton|North York|Toronto|Mississauga|Richmond Hill|Burlington|Stoney Creek|Bowmanville|Orono|Uxbridge|Woodbridge|Ashton|Orleans|Wasaga Beach|Renfrew|London|Trenton|Guelph|Millbrook|Pickering|Stouffville|Sutton West|Tiny|Stittsville|Schomberg|Nepean|Port Colborne|Kanata|Ajax|Georgetown|Thornhill|Ottawa|Unionville|Whitby|Batawa|Bolton|Barrie|Newmarket|Carlisle|Courtice|Cambridge|Niagara Falls|Fergus|Kitchener|Port Severn|Milton|Waterloo|Port Robinson|Mount Hope|Tillsonburg|Goodwood|Simcoe|Caledon East|Mono|Keswick|Sault Ste. Marie|St Catharines|Innerkip|St Thomas|Paisley|Brantford|Norwood|Midhurst|Ancaster|Limehouse|Trent Lakes|Orangeville|Acton|Stirling|Caledon|Tottenham|Markdale|Monkland|Innisfil|Grimsby|Mount Albert|Courtland|Collingwood|Beeton|Victoria Harbour|Rockwood|Bancroft|Rosseau|Ridgeway|Concord|Ayr|East Gwillimbury|Westport|Welland|Manotick|Winchester|Exeter|Finch|Dunrobin|Kemptville|Flesherton|Harrowsmith|Chesterville|Inkerman|Carp|South Mountain|Osgoode|Killaloe|Madoc|Athens|Aurora|Wendover|Merrickville|Erin|Coldwater|Hagersville|Rockton|Maxville|Richmond|Castleton|Sunderland|Perth|Carleton Place|Alton|Woodville|Kaladar|Almonte|Huntsville|Bond Head|Carrying Place|Petersburg|Martintown|Smiths Falls|Manilla|Elora|Kars|Arnprior|Gananoque|Rockland|Hammond|Gilmour|Lefroy|Claremont|Lions Head|North Gower|Casselman|Woodlawn|Lakefield|Torrance|Saint-Pascal-Baylon|Milford Bay|Pakenham|Drayton|Cornwall|Kingston|Breslau|Kearney|Campbellville|Bracebridge|Port Hope|Aylmer|Newcastle|Lindsay|Seagrave|Oakwood|Reaboro|Havelock|Gravenhurst|Glen Williams|Eden Mills|Clinton|McNab/Braeside|Greely|Pembroke|Seguin|Egbert|Cameron|Beaverton|Port Perry|Cayuga|Haliburton|Inglewood|Caledonia|Alfred|Omemee|Prescott|Morewood|Nestleton Station|Golden Lake|Coe Hill|Clayton|Elmira|Holstein|Tamworth|Waubaushene|Metcalfe|Navan|Cobourg|Oxford Mills|Russell|Brockville|Ennismore|Embrun|Erinsville|Peterborough|Ethel|Dundas|Selwyn|Keene|Boulter|Bailieboro|Fort Erie|Stevensville|Thorold|Bradford|Lansdowne|Newtonville|Fonthill|Marmora|Palgrave|Norland|Beamsville|Kleinburg|Amaranth|Baltimore|Fenwick|Vineland|Puslinch|St Anns|Hawkesbury|Branchton|Orillia|Holland Landing|Durham|Kinburn|Drumbo|Paris|Union|Lucan|Algonquin Highlands|Shelburne|Lambton Shores|Alma|Angus|Mallorytown|Indian River|Bobcaygeon|Spencerville|Harley|Ingleside|Arthur|Niagara on the Lake|St. Pauls|Nobleton|Marlbank|Bridgewater|Indianapolis|Graniteville|Parsippany|Farmingdale|Caldwell|Asbury Park|Fort Wayne|Redding|South Ozone Park|South Bend|Carmel|Jersey City|Knoxville|Dunlap|Noblesville|Madison|Hampton|Pittsview|Cicero|Valparaiso|Columbus|Hinesville|Franklin|Cleveland|Ooltewah|Abingdon|Dandridge|Whitwell|Scottsboro|East Orange|Eastchester|Baldwin Place|New Canaan|Wilton|Cortlandt Manor|Stamford|Brielle|Nashville|Brooklyn|Freeport|Smyrna|Mableton|Waynesboro|Winston|Dayton|New Providence|Scotch Plains|South Lebanon|Newport|Dobbs Ferry|Bedminster|Oakland|Highlands|Ft Mitchell|La Porte|Gray|Marietta|Lyons|Hartford City|South Salem|West Orange|Hackensack|Atlantic Highlands|Morristown|Decatur|Chattanooga|Syosset|Pelham|Augusta|Bayonne|Fairfield|Clarksville|Springfield Gardens|East Northport|Bellbrook|Kokomo|Geneva|Clifton|New City|Soddy Daisy|Leo|Lake Village|Boonton|Jackson|Red Bank|Martinsville|Columbia City|Norwalk|Elmwood Park|Metuchen|West Chester|West Babylon|Lebanon|Cedar Hill|Columbia|Staten Island 10303|Bronx|Wood Ridge|Hampton Bays|Huntington Station|Muncie|Franklin Lakes|Palisades Park|Sidney|Hempstead|Fremont|San Jose|Westwood|Cincinnati|Hauppauge|Marion|Lawrenceville|West Nyack|Belle Mead|Montrose|Patterson|Katonah|Hasbrouck Heights|Middletown|Hermitage|Cambria Heights|Granger|Monte Rio|Kennesaw|Moraga|Tappan|Wapakoneta|Loudon|Staten Island|New Hyde Park|Livermore|Flushing|Willow Beach|Vankleek Hill|Virgil|Phelpston|Leamington|Grand Bend|Windsor|Waterdown|Jasper|Sarnia|Smithville|Hanover|Belfountain|Ohsweken|Colborne|McDonalds Corners|Dunnville|Utterson|Fenelon Falls|Mount Forest|Vanier|Alliston|Gores Landing|St Agatha|Midland|Apsley|Plainfield|Bright|Cookstown|Selkirk|King City|Owen Sound|Hillsburgh|Stonecliffe|Pefferlaw|Sauble Beach|Baysville|Listowel|Southampton|Maberly|Coboconk|Parkhill|Baden|Leeds and the Thousand Islands|Cedar Springs|Meaford|Essex|Elmvale|Dorchester|Lasalle|Allenford|Shakespeare|Hillsdale|Bridgenorth|Picton|Clarksburg|Freelton|Prince Edward|McGregor|Oro-Medonte|Onterio|Little Britain|Jordan Station|Ridgetown|Karwatha Lakes|Kirkfield|Woodstock|Severn|Wainfleet|Vittoria|Jacksons Point|Odessa|Ramara|Brechin|Grand Valley|Belleville|Conostgo|South Woodslee|Belwood|Bath|Stayner|Cambellville|King|Lombardy|Quinte West|Binbrook|Millgrove|New Tecumseth|Dresden|Tec|Tecumseh|Vars|Marysville|Chatham|Blue Mountains|Dutton|Waterford|Whitchurch-Stouffville|Brighton|Cheltenham|New Hamburg|Lynden|Arden|Thornbury|Sherkston|Hannon|Westmeath|Stratford|Conn|Loretto|Pontypool|Churchill|Ste Anne de Prescott|Gilford|Carlsbad Springs|Wilberforce|Deseronto|Warkworth|Ballinafad|North Bay|Wellington|Ingersoll|Malton|Cavan|Plattsville|Oceanside|Hawthorne|Larchmont|Yonkers|Parlin|Dunellen|Piscataway|Sparta|Whitehouse Station|Brick|Irvington|Mendham|Iselin|Rockaway|Spring Valley|Somerset|Barnegat|Tinton Falls|Randolph|Loveland|Oak Ridge|Dover|Holladay|Murphy|Signal Mountain|Far Rockaway|Bethpage|Islip|Manhasset|Southold|Carle Place|Woodmere|Copiague|Massapequa Park|Yorktown|Mc Cordsville|Walnut Creek|Vallejo|San Ramon|Emeryville|Burlingame|Los Gatos|San Leandro|Mill Valley|San Carlos|Novato|San Mateo|Santa Rosa|Union City|Felton|Hayward|Newnan|Alpharetta|Savannah|Macon|Grayson|Gainesville|Calhoun|Ellijay|Vidalia|Atlanta|Oxford|Rome|Jesup|Auburn|Dallas|Lizella|Covington|Suwanee|Eufaula|Darien|Maywood|Toms River|Roselle|Greenport|Baypoint|Milpitas|Blairsville|Verona|Roosevelt|Sag Harbor|Hephzibah|Landing|Wakarusa|Hercules|Ridgefield|Hastings on Hudson|Pound Ridge|Neptune|Maplewood|Fairview|Edison|Teaneck|Little Falls|Rutherford|Monmouth Junction|Hammonton|Manahawkin|Hewitt|Englishtown|Wharton|Hamburg|Newark|Hillsborough|South Plainfield|Suffern|Amelia|Kettering|Maryville|Jamestown|Lenoir City|Kodak|Mount Pleasant|Mount Juliet|West Hempstead|Seaford|Kings Park|Howard Beach|Massapequa|Nesconset|Fishers|Fowler|Shelbyville|Williamsport|Bluffton|Warsaw|Elkhart|Scotts Valley|El Cerrito|Forestville|Sausalito|Brentwood|Castro Valley|Pacifica|Gilroy|Redwood City|Dacula|Duluth|Union Point|Ray City|Buford|Palmetto|Greensboro|Evans|Albany|Talking Rock|Cumming|McDonough|Holmdel|New Lebanon|Port Washington|East Norwich|Mount Sinai|Roswell|Deer Park|Basking Ridge|Lavallette|Greenville|Wilmington|Centerport|Wyandanch|Vincennes|Trafalgar|Avon|Cupertino|Lilburn|White Plains|Mount Vernon|Thornwood|Danbury|Haledon|Fair Lawn|Dumont|Hillburn|Pearl River|Hazlet|Milford|Morganville|Garfield|Long Branch|Bayville|Batavia|Morrow|Sardinia|Springfield|Washburn|Murfreesboro|Christiana|Pikeville|Great River|West Islip|Mastic|Locust Valley|Lake Grove|Selden|Monroe City|Michigan City|Suisun City|Bay Point|American Canyon|Berkeley|Tucker|Moultrie|Powder Springs|Flowery Branch|Lithonia|Lafayette|Marlboro|Congers|Westbury|Scarsdale|North Salem|Garrison|Hopatcong|Wayne|Livingston|Newton|Manchester Township|Miamisburg|Maineville|Chickamauga|Lindenhurst|Hollis|Patchogue|Saint James|Rosedale|Ronkonkoma|Wabash|Foster City|Petaluma|Alameda|Morgan Hill|Warner Robins|Douglasville|Ellenwood|Opelika|Lyndhurst|Monroe Township|Long Beach|Hoboken|New York|Urbana|Ringgold|Chatsworth|Bellmore|Versailles|Ocilla|Fort Mitchell|Goodlettsville|McMinnville|East Newark|East Brunswick|Port Jervis|Florence|White House|Hixson|Elmont|Bellport|Baldwin|Port Jefferson Station|La Fontaine|Antioch|Oakley|Washington|Rex|Pooler|Ocean Beach|Stone Mountain|Ramsey|Northvale|Erlanger|Lewisburg|Harrison|Commack|Bay Shore|Aptos|Stockbridge|Villa Rica|Blakely|Holtsville|Valhalla|Chappaqua|Brewster|Keyport|Keansburg|Paramus|Walton|Independence|Sweetwater|Vanleer|Floral Park|Danville|Goshen|Pleasanton|Santa Clara|Loganville|Eastman|Avondale Estates|Barnesville|Mount Kisco|Monsey|South Vienna|Monroe|Seymour|Greenfield|Flat Rock|Union Mills|Martinez|Dawson|Rabun Gap|Snellville|Forest Park|Riverside|Cranford|River Edge|Phillipsburg|Hightstown|Corryton|Harriman|Tullahoma|Amityville|Queens Village|Scipio|Arcadia|Van Wert|Mishawaka|Benicia|Discovery Bay|Santa Cruz|Peachtree Corners|Yatesville|Winder|Elberton|Bayside|Tybee Island|South Amboy|Saddle Brook|Montville|Allendale|Old Bridge|Northport|Rego Park|Napa|Belmont|Mountain View|Big Canoe|Conyers|Adel|Grantville|Americus|Clarks Hill|Smiths Station|North Augusta|Byron|Aiken|Baxley|Rockville Centre|Cedarhurst|New Rochelle|Hope|Levittown|Darlington|Eatonton|Rossville|Millbrae|Ledgewood|North Bergen|Stockton|Westmoreland|El Sobrante|Orinda|Twin City|Roberta|Roanoke|Rumson|Morris Plains|Highland Lakes|La Fayette|Sagaponack|East Islip|Jamaica|Oakland Gardens|Lawrence|Leesburg|Hogansville|Park Ridge|Middlebury|Lithia Springs|Jonesboro|Pittsburg|Lincoln|New Market|Cambellford|Utopia|Jarvis|Newington|Ashburn|Copetown|Campbellford|Wooler|Janetville|Chalk River|Clarence Creek|Caledon Village|Clifford|Petawawa|Blackstock|Alexandria|Morrisburg|West Lorne|Oil Springs|Caistor Centre|Port Dover|Maitland|Queensville|Tobermory|St Marys|St Jacobs|Melancthon|Crystal Beach|Priceville|Flinton|Georgina|Tory Hill|Tweed|Amherstburg|Kincardine|Chute a Blondeau|Sandford|Georgian Bluffs|East Garafraxa|Embro|Roslin|Wallaceburg|Oxford Station|Ilderton|South Bruce Peninsula|Bourget|River Drive Park|St Davids|Dunvegan|Limoges|Moose Creek|Sarsfield|Amherstview|Port Lambton|Rama|Canfield|Vaughan|Halton Hills|The Nation / La Nation|Cottam|Everett|St Williams|Blenheim|Corunna|Roseneath|Lanark|Bloomfield|Vernon|Mount Brydges|Palmer Rapids|Minden|Staffa|Iroquois|Tavistock|Langton|Strathroy|Straffordville|Mulmur|Sharon|Caesarea|Bognor|Selby|Glencairn|Belle Ewart|Terra Cotta|St George|Kendal|Not Listed'.split('|');

const BAD_LEADS_FORM_URL = 'https://forms.monday.com/forms/a2f2810b2f9905ee55bc15d4f2e21314?r=use1';

const GLITCH_LEADS_FORM_URL = 'https://forms.monday.com/forms/96083a36f03978205fe5b21c960ad26a?r=use1';

const APPT_CREDIT_FORM_URL = 'https://forms.monday.com/forms/7d7cc56baa0e6d1c3719889473827a10?r=use1';

const OB_FORM_URL = 'https://forms.monday.com/forms/52108e04f57489584a6dd4d28e3126dc?r=use1';

const OB_TERRITORY_MAP = {
    'Chattanooga':'Chattanooga, TN (792)', 'Cincinnati':'Cincinnati-Dayton OH (576)',
    'Georgia':'Atlanta, GA (930)',         'Indianapolis':'Indianapolis, IN (867)',
    'Knoxville':'Knoxville, TN (790)',     'Long Island':'Long Island, NY (800)',
    'Nashville':'Nashville, TN (791)',     'New Jersey':'New Jersey-New York Metro (535)',
    'San Francisco':'San Francisco, CA (890)', 'South Bend':'South Bend, IN (868)',
    'Toronto':'Toronto, Ontario (914)',    'Westchester':'Westchester, NY (534)'
  };

function safeTrim(val){ try { return (val == null) ? '' : String(val).replace(/\u00a0/g,' ').trim(); } catch(e){ return ''; } }

function safeQS(sel){ try { return document.querySelector(sel); } catch(e){ return null; } }

function safeQSAll(sel){ try { return Array.from(document.querySelectorAll(sel)); } catch(e){ return []; } }

function safeText(sel){ try { const el = document.querySelector(sel); return el ? safeTrim(el.textContent) : ''; } catch(e){ return ''; } }

function safeVal(sel){ try { const el = document.querySelector(sel); return el ? safeTrim(el.value) : ''; } catch(e){ return ''; } }

function collectMondayLead(){
    try {
      const base = collectLeadData();
      const fullName = cleanPersonName(leadNameLink()?.textContent) || base.firstName || 'Enable+ Lead';

      const bodyTxt = document.body?.innerText || '';
      const lines = bodyTxt.split(/\r?\n/).map(s => s.trim());
      const lineVal = (label) => {
        const re = new RegExp('^' + label + '\\s*:?\\s*(.+)$', 'i');
        for (const ln of lines){ const m = ln.match(re); if (m && m[1].trim()) return m[1].trim(); }
        return '';
      };

      let phone  = lineVal('Cell');
      let email  = lineVal('Email');
      let source = lineVal('Source');

      if(!email){ const m = bodyTxt.match(/[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/i); if(m) email = m[0]; }
      if(!phone){ const m = bodyTxt.match(/\(?\d{3}\)?[\s.\-]?\d{3}[\s.\-]?\d{4}/); if(m) phone = m[0]; }

      const address = [base.address, base.cityStateZip].filter(Boolean).join(', ');
      const leadId  = currentLeadId() || safeText('#leadid, .lead-id') || '';
      const link  = currentLeadLink();

      const KNOWN_STORES = ['Chattanooga','Cincinnati','Georgia','Indianapolis','Knoxville','Long Island','Nashville','New Jersey','San Francisco','South Bend','Toronto','Westchester'];
      const storeRaw = (safeText('#selectedstorename') + ' ' + (base.storeName || '')).replace(/\u00a0/g,' ');
      const store = (KNOWN_STORES.find(k => storeRaw.toLowerCase().includes(k.toLowerCase())) || (base.storeName || '')).trim();

      let agent = '';
      {
        const rawSel = safeText('#selectedstorename');
        if (rawSel) {
          let segs = rawSel.split(/[-|\u2013\u2014]/).map(x => x.trim()).filter(Boolean);
          segs = segs.filter(x => !(store && x.toLowerCase().includes(store.toLowerCase())));
          segs = segs.filter(x => !/^(rba|renewal|andersen|moore|holdings|central|enable)\b/i.test(x));
          agent = segs.join(' ').replace(/\s+/g, ' ').trim();
        }
        if (!agent) {
          const m = bodyTxt.match(/My name is\s*(@[A-Za-z]+)?\s*-?\s*([A-Za-z][A-Za-z.'\- ]+?)\s+calling/i);
          if (m) { const p = (m[1] || '').trim(); const n = (m[2] || '').trim(); agent = (p ? p + ' ' : '') + n; }
        }
      }
      agent = agent.trim();

      const d = new Date();
      const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

      return { fullName, phone, email, source, address, leadId, link, store, agent, dateStr };
    } catch(e) {
      console.error('[CTK] collectMondayLead error:', e);
      return { fullName:'', phone:'', email:'', source:'', address:'', leadId:'', link: currentLeadLink(), store:'', agent:'', dateStr:'' };
    }
  }

function collectOBData(){
    try {
      const base = collectLeadData();
      const bodyTxt = document.body?.innerText || '';
      let hoLast = '';
      const fullNm = safeTrim(leadNameLink()?.textContent);
      if (fullNm){
        const parts = cleanPersonName(fullNm).split(' ').filter(Boolean);
        hoLast = parts.length > 1 ? parts[parts.length-1] : parts[0];
      }
      if (!hoLast && base.firstName) hoLast = base.firstName;

      const KNOWN = Object.keys(OB_TERRITORY_MAP);
      const storeRaw = (safeText('#selectedstorename') + ' ' + (base.storeName || '')).replace(/\u00a0/g,' ');
      const storeLong = KNOWN.find(k => storeRaw.toLowerCase().includes(k.toLowerCase())) || '';
      const territory = OB_TERRITORY_MAP[storeLong] || '';

      let agent = '';
      {
        const rawSel = safeText('#selectedstorename');
        if (rawSel){
          let segs = rawSel.split(/[-|\u2013\u2014]/).map(x=>x.trim()).filter(Boolean);
          segs = segs.filter(x => !(storeLong && x.toLowerCase().includes(storeLong.toLowerCase())));
          segs = segs.filter(x => !/^(rba|renewal|andersen|moore|holdings|central|enable)\b/i.test(x));
          agent = segs.join(' ').replace(/@\w+\s*/,'').replace(/\s+/g,' ').trim();
        }
        if (!agent){
          const m = bodyTxt.match(/My name is\s*(@[A-Za-z]+)?\s*-?\s*([A-Za-z][A-Za-z.'\- ]+?)\s+calling/i);
          if (m) agent = (m[2]||'').trim();
        }
      }

      let apptLocal = '';
      const raw = (base.latestAppointment || '').trim();
      {
        const dm = raw.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
        if (dm){
          let [, mo, da, yr] = dm;
          if (yr.length === 2) yr = '20' + yr;
          let hh = '10', mi = '00';
          const tm = raw.match(/(\d{1,2}):(\d{2})\s*([AaPp])?\.?[Mm]?/);
          if (tm){
            hh = parseInt(tm[1], 10); mi = tm[2];
            const ap = (tm[3]||'').toLowerCase();
            if (ap === 'p' && hh < 12) hh += 12;
            if (ap === 'a' && hh === 12) hh = 0;
            hh = String(hh).padStart(2,'0');
          }
          apptLocal = `${yr}-${String(mo).padStart(2,'0')}-${String(da).padStart(2,'0')}T${hh}:${mi}`;
        }
      }

      const d = new Date();
      const today = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

      let sdnd = '';
      if (apptLocal){
        const a = apptLocal.slice(0,10);
        const diff = Math.round((new Date(a) - new Date(today)) / 86400000);
        sdnd = (diff === 0 || diff === 1) ? 'YES' : 'NO';
      }

      return { agent, hoLast, territory, apptLocal, today, sdnd, link: currentLeadLink() };
    } catch(e) {
      console.error('[CTK] collectOBData error:', e);
      return { agent:'', hoLast:'', territory:'', apptLocal:'', today:'', sdnd:'', link: currentLeadLink() };
    }
  }

const STORE_ALIASES = [
    ['Chattanooga', /chattanooga/i], ['Cincinnati', /cincinnati|dayton/i], ['Georgia', /georgia|atlanta/i],
    ['Indianapolis', /indianapolis/i], ['Knoxville', /knoxville|tri[\s-]?cities/i], ['Long Island', /long\s*island/i],
    ['Nashville', /nashville/i], ['New Jersey', /new\s*jersey/i], ['San Francisco', /san\s*francisco/i],
    ['South Bend', /south\s*bend/i], ['Toronto', /toronto|\bGTA\b/i], ['Westchester', /westchester/i],
    // short codes — checked only after full names
    ['Georgia', /\bGA\s*[ENS]?\b/], ['Chattanooga', /\bchatt\b/i], ['Cincinnati', /\bcincy\b/i],
    ['Indianapolis', /\bindy\b/i], ['Knoxville', /\bknox\b/i], ['Nashville', /\bnash\b/i],
    ['Long Island', /\bLI\b/], ['New Jersey', /\bNJ\b/], ['San Francisco', /\bSF\b/],
    ['South Bend', /\bSB\b/], ['Westchester', /\bWC\b/]
  ];

function resolveStore(raw){
    try {
      const candidates = [];
      if (raw) candidates.push(String(raw));
      const sel = safeText('#selectedstorename');
      if (sel) { candidates.push(parseStoreFromLabel(sel)); candidates.push(sel); }
      try { const ls = localStorage.getItem('ctk_store'); if (ls) candidates.push(ls); } catch(e){}
      for (const c of candidates) {
        for (const [key, re] of STORE_ALIASES) { if (re.test(c)) return key; }
      }
    } catch(e){ console.warn('[CTK] resolveStore error:', e); }
    return '';
  }

const STORE_STATES = {
    'Chattanooga':['TN','GA','AL'], 'Cincinnati':['OH','KY','IN'], 'Georgia':['GA'], 'Indianapolis':['IN'],
    'Knoxville':['TN','VA','KY','NC'], 'Long Island':['NY'], 'Nashville':['TN','KY','AL'], 'New Jersey':['NJ','NY','PA'],
    'San Francisco':['CA'], 'South Bend':['IN','MI'], 'Toronto':['ON'], 'Westchester':['NY','CT']
  };

let CTK_STORE_NOTE = '';

function leadState(){
    try {
      const box = visibleQS('#leadinformation');
      const t = box ? (box.innerText || box.textContent || '') : '';
      const m = t.match(/,\s*([A-Z]{2})\s+(\d{5}|[A-Z]\d[A-Z])/) || t.match(/\b([A-Z]{2})\s+\d{5}(-\d{4})?\b/);
      return m ? m[1] : '';
    } catch(e) { return ''; }
  }

function leadStore(){
    CTK_STORE_NOTE = '';
    const sel = resolveStore(), st = leadState();
    if (!st || !Object.values(STORE_STATES).some(a => a.includes(st))) return sel;
    if (sel && (STORE_STATES[sel] || []).includes(st)) return sel;
    const fits = Object.keys(STORE_STATES).filter(k => STORE_STATES[k].includes(st));
    if (fits.length === 1) { CTK_STORE_NOTE = 'Store selected in Enable+ is ' + (sel || '?') + ' but the lead is in ' + st + ' \u2014 used ' + fits[0]; return fits[0]; }
    CTK_STORE_NOTE = 'Store selected in Enable+ is ' + (sel || '?') + ' but the lead is in ' + st + ' \u2014 please pick the territory';
    return '';
  }

const GLITCH_TERRITORY_MAP = {
    'Chattanooga':'Chatt','Cincinnati':'Cincy','Georgia':'GA','Indianapolis':'INDY','Knoxville':'Knox',
    'Long Island':'LI','Nashville':'Nash','New Jersey':'NJ','San Francisco':'SF','South Bend':'SB',
    'Toronto':'GTA','Westchester':'WC'
  };

function todayAppt(){ const d = new Date(); return { date: `${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}/${d.getFullYear()}`, time: '' }; }

function todayISO(){
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

function toISO(dateStr){
    try {
      const m = (dateStr||'').match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
      if (!m) return '';
      let [, mo, da, yr] = m;
      if (yr.length === 2) yr = '20' + yr;
      return `${yr}-${String(mo).padStart(2,'0')}-${String(da).padStart(2,'0')}`;
    } catch(e) { return ''; }
  }

function normTime(t){
    const m = String(t||'').match(/(\d{1,2}):(\d{2})\s*([AaPp])\.?[Mm]?/);
    return m ? `${parseInt(m[1],10)}:${m[2]} ${m[3].toUpperCase()}M` : '';
  }

function to24(t){
    const m = String(t||'').match(/(\d{1,2}):(\d{2})\s*([AaPp])/);
    if (!m) return '';
    let h = parseInt(m[1],10); const ap = m[3].toLowerCase();
    if (ap === 'p' && h < 12) h += 12;
    if (ap === 'a' && h === 12) h = 0;
    return `${String(h).padStart(2,'0')}:${m[2]}`;
  }

function pageTextForScrape(){
    try {
      return Array.from(document.body ? document.body.children : [])
        .filter(el => {
          const c = el.classList;
          if (c && (c.contains('ctk-popup') || c.contains('ctk-fab'))) return false;
          if (el.id === 'ctk-cal-frame' || el.id === 'ctk-toasts') return false;
          return el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE';
        })
        .map(el => el.innerText || '').join('\n');
    } catch(e) { return document.body ? (document.body.innerText || '') : ''; }
  }

const LOG_TIME_RE = /(\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}:\d{2}\s*[AaPp][Mm])/g;

function scrapeHistoryAppts(kind){
    const out = [];
    try {
      const txt = pageTextForScrape();
      const re = new RegExp(kind + '\\s+Appointment\\s*-?\\s*(\\d{1,2}\\/\\d{1,2}\\/\\d{2,4})\\s+(\\d{1,2}:\\d{2}\\s*[AaPp]\\.?[Mm]\\.?)', 'gi');
      let m;
      while ((m = re.exec(txt)) !== null) {
        const time = normTime(m[2]);
        if (!time) continue;
        const before = txt.slice(Math.max(0, m.index - 90), m.index);
        let logTime = '', lm; LOG_TIME_RE.lastIndex = 0;
        while ((lm = LOG_TIME_RE.exec(before)) !== null) logTime = lm[1];
        const after = txt.slice(m.index + m[0].length, m.index + m[0].length + 60);
        out.push({ date: m[1], time, combined: `${m[1]} at ${time}`, pos: m.index, logTime, timeChange: /time\s*change/i.test(after) });
      }
    } catch(e) { console.error('[CTK] scrapeHistoryAppts(' + kind + ') error:', e); }
    return out;
  }

function scrapeSetAppointments(){ return scrapeHistoryAppts('Set'); }

function scrapeDeletedAppointments(){ return scrapeHistoryAppts('Deleted'); }

function parseLogTime(s){
    const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})\s*([AaPp])/);
    if (!m) return 0;
    let h = parseInt(m[4], 10); const ap = m[7].toLowerCase();
    if (ap === 'p' && h < 12) h += 12; if (ap === 'a' && h === 12) h = 0;
    return new Date(+m[3], +m[1] - 1, +m[2], h, +m[5], +m[6]).getTime();
  }

function getApptChange(){
    const sets = scrapeSetAppointments(), dels = scrapeDeletedAppointments();
    sets.forEach(s => { s.logMs = parseLogTime(s.logTime); });
    dels.forEach(d => { d.logMs = parseLogTime(d.logTime); });
    const loggedSets = sets.filter(s => s.logMs), loggedDels = dels.filter(d => d.logMs);
    const haveLog = loggedSets.length > 0;                     // real history rows found -> ignore anything else on the page
    let S = haveLog ? loggedSets : sets.slice(), Dl = haveLog ? loggedDels : dels.slice(), newestDel = null, partner = null;
    if (haveLog) {
      S.sort((a, b) => b.logMs - a.logMs || a.pos - b.pos);
      Dl.sort((a, b) => b.logMs - a.logMs || a.pos - b.pos);
      for (const d of Dl) {                                    // newest Deleted row that has a Set row logged with it
        const cand = S.filter(s => Math.abs(s.logMs - d.logMs) <= 120000 && s.combined !== d.combined)
                      .sort((a, b) => Math.abs(a.logMs - d.logMs) - Math.abs(b.logMs - d.logMs));
        if (cand.length) { newestDel = d; partner = cand[0]; break; }
      }
      if (!newestDel) newestDel = Dl[0] || null;
    } else {
      newestDel = Dl[0] || null;                               // no logged times: fall back to page position
      if (newestDel) {
        const above = S.filter(s => s.pos < newestDel.pos);
        const p = above.length ? above[above.length - 1] : null;
        if (p && p.combined !== newestDel.combined) partner = p;
        if (!partner && newestDel.timeChange) partner = S.find(s => s.pos > newestDel.pos && s.combined !== newestDel.combined) || null;
      }
    }
    const rescheduled = !!partner;
    let newestSet = S[0] || null;
    if (!haveLog && rescheduled && (!newestSet || newestSet.pos > newestDel.pos)) newestSet = partner;
    const result = { newestSet, newestDel: rescheduled ? newestDel : (Dl[0] || null), rescheduled,
                     newAppt: rescheduled ? partner : null, original: rescheduled ? newestDel : newestSet };
    console.log('[CTK] Appt history:', result);
    return result;
  }

function apptNote(kind, a){ return a ? (kind + ' Appointment row' + (a.logTime ? ' \u2022 logged ' + a.logTime : '')) : ''; }

function isVisible(el){ try { return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)); } catch(e) { return true; } }

function visibleQS(sel){ const all = safeQSAll(sel); const vis = all.filter(isVisible); return vis.length ? vis[vis.length - 1] : (all[all.length - 1] || null); }

function leadNameLink(){
    const box = visibleQS('#leadinformation');
    if (!box) return null;
    const links = Array.from(box.querySelectorAll('a'));
    return links.find(a => cleanPersonName(a.textContent).split(' ').length >= 1 && /[A-Za-z]{2,}/.test(cleanPersonName(a.textContent))) || null;
  }

function cleanPersonName(s){
    return String(s || '').replace(/\u00a0/g, ' ').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/[#+]/g, ' ')
      .split(/\s+/).filter(t => t && /[A-Za-z]/.test(t) && !/\d/.test(t)).join(' ').trim();
  }

const LEAD_BAD_LINK_RE = /repeatcustomer|addnewlead/i;

const LEAD_ID_KEY_RE   = /lead[_-]?(id|num|no|number)\b|hdnlead|hflead|hidlead|lead[_-]?key/i;

const LEAD_OTHER_RE    = /repeat|orig|prev|parent|old|related|dup|source|phone|cell|zip/i;

let CTK_LEAD_SOURCE = '';

function addressBarLeadId(){ return LEAD_BAD_LINK_RE.test(location.search) ? '' : (new URLSearchParams(location.search).get('L') || ''); }

function currentLeadId(){
    const found = [];
    const add = (id, from) => { if (id && /^\d{5,}$/.test(id)) found.push([id, from]); };
    try {
      // 1) lead-ID fields Enable+ keeps in the page (hidden inputs / elements named like LeadID)
      safeQSAll('input[type=hidden], [id], [name]').forEach(el => {
        const key = (el.id || '') + ' ' + (el.getAttribute('name') || '');
        if (!LEAD_ID_KEY_RE.test(key) || LEAD_OTHER_RE.test(key)) return;
        const v = String(el.value != null && el.tagName === 'INPUT' ? el.value : (el.textContent || '')).trim();
        const m = v.match(/^\D{0,20}(\d{5,})\D{0,5}$/); if (m) add(m[1], 'lead-ID field');
      });
      // 2) page variables such as leadid = 18892957
      try {
        const PW = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
        ['leadid', 'leadId', 'LeadID', 'LeadId', 'currentLeadId', 'CurrentLeadID', 'selectedLeadId'].forEach(k => {
          try { const v = PW[k]; if (v != null && /^\d{5,}$/.test(String(v))) add(String(v), 'page variable'); } catch(e) {}
        });
      } catch(e) {}
      // 3) a "Lead ID / Lead # / Lead Number" label on screen (not "Original/Previous Lead ID")
      const txt = pageTextForScrape();
      const re = /\bLead\s*(?:ID|#|No\.?|Number)\s*[:#]?\s*(\d{5,})/gi; let m;
      while ((m = re.exec(txt)) !== null) {
        if (LEAD_OTHER_RE.test(txt.slice(Math.max(0, m.index - 20), m.index))) continue;
        add(m[1], 'Lead ID on screen'); break;
      }
      // 4) the lead name link (ignoring repeat-customer / add-new-lead links)
      const a = leadNameLink(), href = (a && a.getAttribute('href')) || '';
      if (!LEAD_BAD_LINK_RE.test(href)) { m = href.match(/[?&]L=(\d+)/i); if (m) add(m[1], 'lead name link'); }
      // 5) the page's own form address
      const f = document.forms && document.forms[0], act = f ? (f.getAttribute('action') || '') : '';
      if (!LEAD_BAD_LINK_RE.test(act)) { m = act.match(/[?&]L=(\d+)/i); if (m) add(m[1], 'page form'); }
    } catch(e) { console.warn('[CTK] currentLeadId error:', e); }
    // 6) address bar — only if it's a normal lead link
    add(addressBarLeadId(), 'address bar');
    const pick = found[0] || ['', 'not found'];
    CTK_LEAD_SOURCE = pick[1];
    if (new Set(found.map(x => x[0])).size > 1) console.warn('[CTK] lead number candidates:', found, '=> using', pick);
    return pick[0];
  }

function currentLeadLink(){
    const id = currentLeadId();
    if (!id) return '';
    if (id === addressBarLeadId()) return location.href.replace(/#.*$/, '');      // the lead's own address, exactly as Enable+ shows it
    return location.origin + '/Lead?L=' + id;                                     // address bar is another lead -> clean link
  }

function flashChip(chip, label){
    try {
      if (!chip) return;
      const orig = chip.dataset.label || chip.textContent;
      chip.textContent = label;
      chip.style.opacity = '0.75';
      setTimeout(() => { try { chip.textContent = chip.dataset.label || orig; chip.style.opacity = '1'; } catch(e){} }, 1400);
    } catch(e) { console.error('[CTK] flashChip error:', e); }
  }

function openForm(url, p, chip, missing, win, helper){
  if(!currentLeadId()||!chip?.dataset.leadId||chip.dataset.leadId!==currentLeadId()){try{win?.close();}catch{}showToast('Lead changed or could not be identified. Reopen the form from the correct lead.');return;}
  if(!/^https:\/\/forms\.monday\.com\/forms\/[a-f0-9]+(?:\?|$)/i.test(url))throw Error('Unexpected form destination');
    // v10.2.4 — unique ticket per click: the form only accepts details carrying this same ticket
    const nonce = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    p.set('sixxform', nonce);
    const full = url + (url.indexOf('?') >= 0 ? '&' : '?') + p.toString();
    // v10.1.4 — hand date/link values to the form-page helper (monday can't pre-fill those)
    try {
      if (typeof GM_setValue === 'function') {
        const tok = (url.match(/\/forms\/([a-z0-9]+)/i) || [])[1] || '';
        const fields = (helper || []).map(h => ({ title: h.title, kind: h.kind, value: h.value || '',
          appt: h.appt ? { date: h.appt.date, time: h.appt.time } : null, note: h.note || '' }));
        const leadId = currentLeadId();
        GM_setValue('sixx-form-payload-'+nonce, JSON.stringify({ token: tok, ts: Date.now(), nonce, lead: leadNameParts().full, leadId, ver: CTK_VER, debug: CTK_DEBUG, fields }));
        CTK_DEBUG = '';
      }
    } catch(e) { console.warn('[CTK] could not save helper values:', e); }
    try {
      if (win && !win.closed) win.location.href = full;
      else window.open(full, '_blank', 'noopener');
    } catch(e) { window.open(full, '_blank', 'noopener'); }
    flashChip(chip, '\u2713 Opened');
    try {
      const nm = leadNameParts().full, id = currentLeadId();
      if (id) showToast('Opened for: ' + (nm || 'unknown lead') + ' #' + id + ' (' + CTK_LEAD_SOURCE + ')', '#0E7A0D');
      else { showToast('Opened for: ' + (nm || 'unknown lead') + ' \u2014 couldn\u2019t confirm the lead number, E+ link left blank', '#B00020'); }
    } catch(e) {}
    if (CTK_STORE_NOTE) showToast(CTK_STORE_NOTE, '#B45309');
    if (missing && missing.length) showToast('Check & fill manually: ' + missing.join(' \u2022 '));
  }

function leadNameParts(){
    const full = cleanPersonName(leadNameLink()?.textContent);
    const parts = full.split(/\s+/).filter(Boolean);
    return { full, first: parts[0] || '', last: parts.length > 1 ? parts[parts.length-1] : (parts[0] || '') };
  }

let CTK_DEBUG = '';

function getPullUpChange(){
    const sets = scrapeSetAppointments().filter(s => (s.logMs = parseLogTime(s.logTime)));
    const dels = scrapeDeletedAppointments().filter(d => (d.logMs = parseLogTime(d.logTime)));
    const pairs = [];
    dels.forEach(d => {
      const cand = sets.filter(s => Math.abs(s.logMs - d.logMs) <= 120000 && s.combined !== d.combined)
                       .sort((a, b) => Math.abs(a.logMs - d.logMs) - Math.abs(b.logMs - d.logMs));
      if (cand.length) pairs.push({ original: d, newAppt: cand[0] });
    });
    pairs.sort((a, b) => (b.original.logMs - a.original.logMs) || ((b.original.timeChange ? 1 : 0) - (a.original.timeChange ? 1 : 0)));
    const newestSet = sets.slice().sort((a, b) => b.logMs - a.logMs)[0] || null;
    const result = { pair: pairs[0] || null, newestSet };
    console.log('[CTK] Pull Up time-change pairs:', pairs, '=>', result);
    const allS = scrapeSetAppointments(), allD = scrapeDeletedAppointments();
    CTK_DEBUG = ['History rows the toolkit saw:']
      .concat(allS.map(s => '  SET ' + s.combined + '  | logged: ' + (s.logTime || 'NONE (ignored)')))
      .concat(allD.map(d => '  DEL ' + d.combined + '  | logged: ' + (d.logTime || 'NONE (ignored)') + (d.timeChange ? ' | Time Change' : '')))
      .concat(['Chosen -> Original: ' + (result.pair ? result.pair.original.combined : 'none') + ' | New: ' + (result.pair ? result.pair.newAppt.combined : (newestSet ? newestSet.combined : 'none'))])
      .join('\n');
    return result;
  }

function showPullUpForm(chip){
    try {
      const D = collectOBData(), pu = getPullUpChange(), store = leadStore(), missing = [];
      const p = new URLSearchParams();
      if (D.agent) p.set('dup__of_who_is_this_pull_up_for_', D.agent);
      if (store) p.set('status5', store); else missing.push('Territory');
      if (D.hoLast) p.set('text_mksp3my0', D.hoLast); else missing.push('Customer Last Name');
      const original = pu.pair ? pu.pair.original : null;
      const newAppt  = pu.pair ? pu.pair.newAppt  : pu.newestSet;
      if (!original) missing.push('Original Appointment (no time change found in the Enable+ history)');
      if (!newAppt)  missing.push('New Appointment');
      // dates go through the form-page helper only (monday ignores dates in the link)
      openForm(PULL_UP_FORM_URL, p, chip, missing, null, [
        { title:"What's your name?", kind:'select', value: D.agent || '', fuzzy:true, note:'Your Enable+ name' },
        { title:'Who initiated this pull up?', kind:'select', value: D.agent || '', fuzzy:true, note:'Your name (the form says coaches/MGRs put their own name)' },
        { title:'Enabled Link',         kind:'link',     value: currentLeadLink() },
        { title:'Original Appointment', kind:'datetime', appt: original, note: original ? apptNote('Deleted', original) + (original.timeChange ? ' \u2022 Time Change' : '') : 'No time change in the history \u2014 fill manually' },
        { title:'New Appointment',      kind:'datetime', appt: newAppt,  note: apptNote('Set', newAppt) }
      ]);
    } catch(e) { console.error('[CTK] showPullUpForm error:', e); flashChip(chip, 'Error'); }
  }

function showOBForm(chip){
    try {
      const D = collectOBData(), ch = getApptChange(), ter = OB_TERRITORY_MAP[leadStore()] || '', missing = [];
      const p = new URLSearchParams();
      if (D.agent) p.set('status1', JSON.stringify([D.agent]));                 // multi-select = list format
      if (D.hoLast) p.set('text_mkspg1wc', D.hoLast); else missing.push('H/O Last Name');
      if (ter) p.set('dropdown9', ter); else missing.push('Territory');
      if (ch.newestSet) {
        const diff = Math.round((new Date(toISO(ch.newestSet.date) + 'T00:00') - new Date(todayISO() + 'T00:00')) / 86400000);
        p.set('status7', (diff === 0 || diff === 1) ? 'YES' : 'NO');
      } else { missing.push('Appt Date Time'); missing.push('SD/ND'); }
      p.set('text4', currentLeadLink());
      p.set('checkbox1', 'NO');
      openForm(OB_FORM_URL, p, chip, missing, null, [
        { title:'Name Dropdown', kind:'select', value: D.agent || '', fuzzy:true, note:'Your Enable+ name' },
        { title:'Appt Date Time', kind:'datetime', appt: ch.newestSet, note: apptNote('Set', ch.newestSet) },
        { title:'Date',           kind:'date',     appt: todayAppt(),  note: "Today's date" }
      ]);
    } catch(e) { console.error('[CTK] showOBForm error:', e); flashChip(chip, 'Error'); }
  }

function showCancelSaveForm(chip){
    try {
      const D = collectOBData();
      const p = new URLSearchParams();
      if (D.agent) p.set('multi_select2__1', JSON.stringify([D.agent]));
      p.set('label__1', 'SAVE VIA PHONE');
      p.set('e__link__1', currentLeadLink());
      openForm(CS_FORM_URL, p, chip, [], null, [
        { title:'Confirmer /SS Agent', kind:'select', value: D.agent || '', fuzzy:true, note:'Your Enable+ name' },
        { title:'Date of Submission', kind:'date', appt: todayAppt(), note: "Today's date" }
      ]);
    } catch(e) { console.error('[CTK] showCancelSaveForm error:', e); flashChip(chip, 'Error'); }
  }

const RESULT_CELL_RE = /^(result(ed)?\s*[-:]\s*)?(demo\s+no\s+sale|no\s+demo|not\s+home|not\s+covered|sold|ora|dns)\b|^result(ed)?\s*[-:]/i;

const SALES_RESULT_RE = /^(result(ed)?\s*[-:]\s*)?(demo\s+no\s+sale|no\s+demo|not\s+home|not\s+covered|sold|demo\s+sold|dns)\b/i;

const NOT_A_PERSON_RE = /\b(sales|rep|reps|schedule|scheduled|change|changed|reason|capacity|cancel|cancelled|canceled|resched\w*|unavailable|available|conflict|weather|sick|emergency|office|customer|homeowner|request|requested|time|area|ride|along|assigned|unassigned|confirmed|pending|appointment|confirm|message|text|call|note|notes|machine|voicemail|answer|result|lead|demo|sold|home|covered|ora)\b/i;

function cleanRepName(s){
    const t = String(s || '').replace(/^@\w+\s*[-\u2013:]\s*/, '').replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
    if (!CAL_NAME_RE.test(t)) return '';
    if (RESULT_CELL_RE.test(t) || NOT_A_PERSON_RE.test(t)) return '';
    return t;
  }

function scrapeResultRep(){
    try {
      const LOG = /(\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}:\d{2}\s*[AaPp][Mm])/;
      const lines = pageTextForScrape().split(/\r?\n/).map(s => s.replace(/\u00a0/g, ' ').trim()).filter(Boolean);
      const hits = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/(set|deleted)\s+appointment/i.test(line)) continue;
        const cells = line.split(/\t+/).map(c => c.trim()).filter(Boolean);
        const ci = cells.findIndex(c => c.length < 40 && SALES_RESULT_RE.test(c));
        if (ci < 0) continue;
        // rep = the cell right after the result; if the row wraps, the next line
        const rep = cleanRepName(cells[ci + 1] || (ci === cells.length - 1 ? (lines[i + 1] || '') : ''));
        if (!rep) continue;
        const lm = line.match(LOG) || (lines[i - 1] || '').match(LOG);
        hits.push({ rep, result: cells[ci], logTime: lm ? lm[1] : '', logMs: parseLogTime(lm ? lm[1] : ''), pos: i });
      }
      if (!hits.length) return null;
      hits.sort((a, b) => (b.logMs - a.logMs) || (a.pos - b.pos));         // newest result row
      console.log('[CTK] Result rows:', hits, '=>', hits[0]);
      return hits[0];
    } catch(e) { console.error('[CTK] scrapeResultRep error:', e); return null; }
  }

function mapCurrentResult(r){
    const t = String(r || '').toLowerCase();
    if (/demo\s+no\s+sale/.test(t)) return 'Demo No Sale';
    if (/no\s+demo/.test(t))        return 'No Demo';
    if (/not\s+home/.test(t))       return 'Not Home';
    if (/not\s+covered/.test(t))    return 'Not Covered';
    return '';
  }

function buildArcForm(type, chip, cal, win){
    try {
      const D = collectOBData(), ch = getApptChange(), ter = OB_TERRITORY_MAP[leadStore()] || '', hist = scrapeResultRep(), missing = [];
      // v10.8.8 — Rep to Result FAIL-SAFE: fill the rep only when we're sure it belongs to THIS appointment
      let rep = '', repNote = '', repWarn = '';
      const og = ch.original, ogTxt = og ? og.date + (og.time ? ' ' + og.time : '') : 'the OG appointment';
      if (cal) {
        const calRaw = (cal.found && cal.sure && cal.assignedRep) ? cal.assignedRep : '';   // v10.8.8 — only a certain block
        const calNA  = /not\s+assigned/i.test(calRaw);
        const calRep = (calRaw && !calNA) ? calRaw : '';
        // a history result row only counts if it was logged on/after the OG appointment's date (else it's an older appointment)
        const ogIso = og ? toISO(og.date) : '', ogStart = ogIso ? new Date(ogIso + 'T00:00').getTime() : 0;
        const histOK = !!(hist && hist.rep && ogStart && hist.logMs && hist.logMs >= ogStart);
        const histOld = !!(hist && hist.rep && !histOK);
        const same = (a, b) => String(a).toLowerCase().replace(/[^a-z]/g, '') === String(b).toLowerCase().replace(/[^a-z]/g, '');
        if (calRep && histOK && !same(calRep, hist.rep)) {
          repWarn = '\u26a0 Calendar shows ' + calRep + ' but the result row says ' + hist.rep + ' \u2014 check the calendar for ' + ogTxt + ' and type the correct rep.';
        } else if (calRep) {
          rep = calRep; repNote = '\u2713 From the Enable+ appointment calendar (' + ogTxt + ')' + (histOK ? ' \u2014 matches the result row' : '');
        } else if (calNA) {
          repWarn = '\u26a0 Calendar shows NOT ASSIGNED for ' + ogTxt + ' \u2014 check with the coach and type the rep.';
        } else if (histOK) {
          rep = hist.rep; repNote = '\u2713 From the result row for this appointment (' + hist.result + ' \u2022 logged ' + hist.logTime + ') \u2014 lead not found on the calendar';
        } else {
          repWarn = '\u26a0 Couldn\u2019t confirm the rep: ' + ((cal.found && !cal.sure) ? (cal.why || 'calendar block unclear') : 'lead not found on the calendar for ' + ogTxt)
                  + (histOld ? ' and the only result row (' + hist.rep + ', logged ' + hist.logTime + ') is from an older appointment' : '')
                  + ' \u2014 check the calendar and type the rep.';
        }
        console.log('[CTK] Rep to Result rep check:', { og, cal, hist, histOK, rep, repWarn });
      } else {
        rep = hist ? hist.rep : '';
        repNote = hist ? 'From the result row in Enable+ history (' + hist.result + (hist.logTime ? ' \u2022 logged ' + hist.logTime : '') + ')' : '';
      }
      const p = new URLSearchParams();
      if (D.agent) p.set('name', D.agent);
      p.set('multi_select7r2xra4b', JSON.stringify([type]));
      p.set('multi_selectxupu03ur', JSON.stringify(['Confirmation']));
      if (ter) p.set('territory_7_3_23', ter); else missing.push('Territory');
      p.set('text', currentLeadLink());
      if (rep) p.set('text_mknryjd6', rep); else missing.push(repWarn ? 'Which Sales Rep? ' + repWarn : 'Which Sales Rep? (no result row found in the Enable+ history)');
      if (!ch.original) missing.push('Date of OG Appointment');
      if (type === 'Rep to Result') p.set('single_select__1', ch.rescheduled ? 'Yes' : 'No');
      // this form can't take URL pre-fill (no edit access) — the helper fills these on the page
      const helper = [
        { title:'Your Name',              kind:'text', value: D.agent || '' },
        { title:'Which Sales Rep?',       kind:'text', value: rep, note: repWarn || repNote },
        { title:'Enabled+ Link',          kind:'text', value: currentLeadLink() },
        { title:'Date of OG Appointment', kind:'date', appt: ch.original, note: apptNote(ch.rescheduled ? 'Deleted' : 'Set', ch.original) }
      ];
      if (type === 'Appointment Result Change') {
        const cur = hist ? mapCurrentResult(hist.result) : '';
        if (cur) helper.splice(1, 0, { title:'Current Lead Result', kind:'select', value: cur, note: repNote });
      }
      if (type === 'Rep to Result' && ch.rescheduled) helper.push({ title:'Reset Date and Time', kind:'datetime', appt: ch.newAppt, note: apptNote('Set', ch.newAppt) });
      if (chip) chip.style.opacity = '1';
      openForm(ARC_FORM_URL, p, chip, missing, win || null, helper);
      if (cal) showToast(rep ? 'Sales Rep = ' + rep : repWarn, rep ? '#0E7A0D' : '#B91C1C');
    } catch(e) { console.error('[CTK] buildArcForm error:', e); flashChip(chip, 'Error'); try { win && win.close(); } catch(_){} }
  }

function showRepToResultForm(chip){
    let win = null;                                                         // open the tab NOW so the browser doesn't block it
    try {
      win = window.open('', '_blank');
      if (win) { try { win.opener = null; win.document.write('<p style="font:15px Tahoma,sans-serif;padding:24px">Checking the Enable+ appointment calendar for the sales rep\u2026</p>'); } catch(e){} }
    } catch(e) { win = null; }
    try {
      const ch = getApptChange(), nm = leadNameParts(), og = ch.original;
      if (chip) { chip.textContent = 'Checking calendar\u2026'; chip.style.opacity = '0.7'; }
      try { CTK_CAL_LEAD_SOURCE = collectMondayLead().source || ''; } catch(e) { CTK_CAL_LEAD_SOURCE = ''; }
      lookupCalendarRep(nm.full, og ? og.time : '', og ? og.date : '')
        .then(cal => buildArcForm('Rep to Result', chip, cal || { found:false }, win))
        .catch(() => buildArcForm('Rep to Result', chip, { found:false }, win));
    } catch(e) { console.error('[CTK] showRepToResultForm error:', e); flashChip(chip, 'Error'); try { win && win.close(); } catch(_){} }
  }

function showApptResultChangeForm(chip){ try { buildArcForm('Appointment Result Change', chip); } catch(e) { console.error('[CTK] showApptResultChangeForm error:', e); flashChip(chip, 'Error'); } }

function showOOTForm(chip){
    try {
      const D = collectOBData(), nm = leadNameParts(), ch = getApptChange(), appt = ch.newestSet, missing = [];
      let city = '';
      try { const m = String(collectLeadData().cityStateZip || '').match(/^\s*([A-Za-z .'\-]+?),?\s+([A-Z]{2})\b/); if (m) city = m[1].trim(); } catch(e) {}
      const key = c => String(c || '').toLowerCase().replace(/\bsaint\b/g, 'st').replace(/[^a-z]/g, '');
      const listed = city ? (OOT_CITIES.find(c => key(c) === key(city)) || '') : '';
      const pick = listed || (city ? 'Not Listed' : '');
      const p = new URLSearchParams();
      if (D.agent) p.set('name', D.agent); else missing.push('Confirmer');
      if (nm.first) p.set('text_mkp22d5e', nm.first); else missing.push('Lead First Name');
      if (nm.last)  p.set('text_mkp2c8r4', nm.last);  else missing.push('Lead Last Name');
      if (pick) p.set('dropdown_mkp2czd3', JSON.stringify([pick])); else missing.push('Lead City');
      if (pick === 'Not Listed') p.set('short_texthk3nkghe', city);
      p.set('text_mkp2vdke', currentLeadLink());
      if (!appt) missing.push('Appt Date');
      const helper = [
        { title:'Appt Date',       kind:'date',   appt: appt, note: apptNote('Set', appt) },
        { title:'Confirmer',       kind:'text',   value: D.agent || '' },
        { title:'Lead First Name', kind:'text',   value: nm.first || '' },
        { title:'Lead Last Name',  kind:'text',   value: nm.last || '' },
        { title:'Lead City',       kind:'select', value: pick, note: !city ? '' : listed ? 'From the lead\u2019s address' : city + ' isn\u2019t on the form\u2019s list \u2014 picked Not Listed' }
      ];
      if (pick === 'Not Listed') helper.push({ title:'Short text', kind:'text', value: city, note:'The lead\u2019s city' });
      helper.push({ title:'E+ Link', kind:'text', value: currentLeadLink() });
      openForm(OOT_FORM_URL, p, chip, missing, null, helper);
    } catch(e) { console.error('[CTK] showOOTForm error:', e); flashChip(chip, 'Error'); }
  }

function showBadLeadsForm(chip){
    try {
      const D = collectOBData(), L = collectMondayLead(), ter = OB_TERRITORY_MAP[leadStore()] || '', missing = [];
      const p = new URLSearchParams();
      if (D.agent) p.set('text_mm2h3xw2', D.agent);
      p.set('e__link_mkkhzskt', currentLeadLink());
      if (ter) p.set('store_mkkkt3j8', ter); else missing.push('Store');
      if (L.source) p.set('text_mkth6p95', L.source);
      openForm(BAD_LEADS_FORM_URL, p, chip, missing);
    } catch(e) { console.error('[CTK] showBadLeadsForm error:', e); flashChip(chip, 'Error'); }
  }

function showGlitchLeadsForm(chip){
    try {
      const ch = getApptChange(), ter = GLITCH_TERRITORY_MAP[leadStore()] || '', missing = [];
      const p = new URLSearchParams();
      if (!ch.newestSet) missing.push('Date of Appt');
      p.set('link', currentLeadLink());
      if (ter) p.set('status7', ter);
      openForm(GLITCH_LEADS_FORM_URL, p, chip, missing, null, [
        { title:'Date of Appt', kind:'date', appt: ch.newestSet },
        { title:'E+ Link',      kind:'link', value:currentLeadLink() }
      ]);
    } catch(e) { console.error('[CTK] showGlitchLeadsForm error:', e); flashChip(chip, 'Error'); }
  }

function showApptCreditForm(chip){
    try {
      const D = collectOBData(), ch = getApptChange(), missing = [];
      const p = new URLSearchParams();
      if (D.agent) p.set('short_text0__1', D.agent);
      p.set('nj_e__link', currentLeadLink());
      if (!ch.newestSet) missing.push('Appt Date');
      openForm(APPT_CREDIT_FORM_URL, p, chip, missing, null, [ { title:'Appt Date', kind:'datetime', appt: ch.newestSet } ]);
    } catch(e) { console.error('[CTK] showApptCreditForm error:', e); flashChip(chip, 'Error'); }
  }

const CALENDAR_URL = 'https://www.enabledplus.com/WebForms/AppointmentCalendar.aspx';

const CAL_TIME_RE       = /^\d{1,2}:\d{2}\s*[AaPp]\.?[Mm]\.?/;

const CAL_STATUS_RE     = /^[\s\-:()]*(live\s+|msg\s+|message\s+)?(confirmed|assigned|unconfirmed|pending|left\s+message|rescheduled|ride\s*-?\s*along)[\s\-:()]*$/i;

const CAL_UNASSIGNED_RE = /^[\s\-:()]*(not\s+assigned|unassigned|no\s+rep)[\s\-:()]*$/i;

const CAL_SETDATE_RE    = /^\d{1,2}\/\d{1,2}(\/\d{2,4})?\s*-?\s*\d{1,2}:\d{2}/;

const CAL_NAME_RE       = /^[A-Za-z][A-Za-z.'\-]*,?(\s+[A-Za-z][A-Za-z.'\-]*,?){1,3}$/;

let CTK_CAL_DEBUG = '';

let CTK_CAL_LEAD_SOURCE = '';

const CAL_SOURCE_WORDS_RE = /\b(home\s*show|show|event|kiosk|referral|internet|web|website|google|facebook|meta|tv|radio|mail|mailer|canvass\w*|self[\s-]?gen|lead|leads|ads?|digital|online|store|yelp|angi|angie'?s?|home\s*advisor|homeadvisor|thumbtack|bing|youtube|instagram|partner|retail|costco|lowe'?s|depot|fair|expo|booth|inbound|outbound|sweepstakes|promo|marketing|campaign|list|database|previous|customer|homeowner|source)\b/i;

function isCalRepName(c){
    if (!c || !CAL_NAME_RE.test(c)) return false;
    if (CAL_SOURCE_WORDS_RE.test(c) || NOT_A_PERSON_RE.test(c)) return false;
    if (STORE_ALIASES.some(([, re]) => re.test(c))) return false;            // a territory, not a person
    if (CTK_CAL_LEAD_SOURCE && normName(c) === normName(CTK_CAL_LEAD_SOURCE)) return false;
    return true;
  }

function normName(s){ return String(s||'').toLowerCase().replace(/\+/g,' ').replace(/[^a-z\s]/g,' ').replace(/\s+/g,' ').trim(); }

function nameTokens(s){ return normName(s).split(' ').filter(Boolean); }

function isLeadLine(line, leadTok){
    const t = nameTokens(line);
    if (!t.length || t.length > 5 || !leadTok.length) return false;
    return t.includes(leadTok[0]) && t.includes(leadTok[leadTok.length - 1]);
  }

function leadInText(txt, leadName){
    const tok = nameTokens(leadName), n = ' ' + normName(txt) + ' ';
    return tok.length > 0 && n.includes(' ' + tok[0] + ' ') && n.includes(' ' + tok[tok.length - 1] + ' ');
  }

function cleanRep(l){ return l.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim(); }

function parseCalendarText(text, leadName, apptTime){
    const res = { found:false, assignedRep:'', ridealong:false, ridealongRep:'' };
    const leadTok = nameTokens(leadName);
    if (!leadTok.length) return res;
    const lines = String(text||'').split(/\r?\n/).map(s => s.replace(/\u00a0/g,' ').trim()).filter(Boolean);
    const blocks = [];
    for (let i = 0; i < lines.length; i++) {
      if (!isLeadLine(lines[i], leadTok)) continue;
      const win = [];
      for (let j = i + 1; j < lines.length && win.length < 10; j++) {
        if (isLeadLine(lines[j], leadTok)) break;
        win.push(lines[j]);
        if (/^@/.test(lines[j])) break;
      }
      // time line: starts with a time, or a short line containing one (e.g. "Ridealong 6:30 PM")
      const tIdx = win.findIndex(l => CAL_TIME_RE.test(l) || (/\b\d{1,2}:\d{2}\s*[AaPp]\.?[Mm]\b/.test(l) && l.length <= 25 && !CAL_SETDATE_RE.test(l)));
      if (tIdx < 0) continue;
      let rep = '', repIdx = -1, repSure = false, repLine = '';
      // rep written on the same line as the time ("2:00 PM Matt Davis")
      const sameLine = cleanRep(win[tIdx].replace(CAL_TIME_RE, ''));
      if (sameLine && isCalRepName(sameLine)) { rep = sameLine; repIdx = tIdx; repSure = true; }
      // v10.6 — the rep can ONLY be the first line after the time (+ any status lines like "Confirmed").
      // If that line isn't a person's name (set date, source, @setter, territory…) there is no rep -> "Not Assigned".
      if (!rep) {
        for (let k = tIdx + 1; k < win.length; k++) {
          const l = win[k];
          if (CAL_UNASSIGNED_RE.test(l)) { rep = 'Not Assigned'; repIdx = k; repSure = true; break; }
          if (CAL_STATUS_RE.test(l)) continue;                  // "Confirmed" / "Assigned" -> rep is on the next line
          if (l.length <= 25 && STORE_ALIASES.some(([, re]) => re.test(l))) continue;   // territory line ("GA N", "Toronto")
          const c = cleanRep(l);
          if (isCalRepName(c)) { rep = c; repIdx = k; repSure = true; } else { rep = 'Not Assigned'; repLine = l; }   // v10.8.8 — unsure
          break;
        }
        if (!rep) { rep = 'Not Assigned'; repSure = true; }      // nothing after the time at all
      }
      const rideZone = win.slice(0, repIdx >= 0 ? Math.min(win.length, repIdx + 3) : Math.min(win.length, 5));
      const isRide = rideZone.some(l => /ride\s*-?\s*along/i.test(l));
      const hasSetter = win.some(l => /^@/.test(l) || CAL_SETDATE_RE.test(l));      // main appointment blocks carry these
      blocks.push({ time: normTime(win[tIdx]), rep, repSure, repLine, isRide, rideBy: isRide ? 'Ridealong label' : '', hasSetter, lines: win });
    }
    // Backup rule: same lead listed twice at the same time with different reps = the extra block is a ridealong.
    // The main appointment is the block with the set date / @setter line.
    const byTime = {};
    blocks.filter(b => !b.isRide).forEach(b => { (byTime[b.time] = byTime[b.time] || []).push(b); });
    Object.values(byTime).forEach(group => {
      if (group.length < 2 || new Set(group.map(b => b.rep)).size < 2) return;
      const main = group.find(b => b.hasSetter) || group[0];
      group.forEach(b => { if (b !== main) { b.isRide = true; b.rideBy = 'same lead & time listed twice'; } });
    });
    CTK_CAL_DEBUG = 'Calendar blocks found for ' + leadName + ':\n' + (blocks.length
      ? blocks.map((b, i) => '  #' + (i + 1) + ' ' + b.time + ' | rep: ' + (b.rep || '?') + ' | ' + (b.isRide ? 'RIDEALONG (' + b.rideBy + ')' : 'main') + '\n     ' + b.lines.join(' / ')).join('\n')
      : '  none');
    if (!blocks.length) return res;
    const want = normTime(apptTime);
    const pick = arr => (want && arr.find(b => b.time === want)) || arr[0] || null;
    const main = pick(blocks.filter(b => !b.isRide));
    const ride = pick(blocks.filter(b => b.isRide));
    res.found = !!(main || ride);
    if (main) res.assignedRep = main.rep;
    // v10.8.8 — FAIL-SAFE: is this rep certainly the one for THIS appointment?
    const mains = blocks.filter(b => !b.isRide), atTime = want ? mains.filter(b => b.time === want) : mains;
    res.sure = false; res.why = '';
    if (!main) res.why = 'only a ridealong block was found for this lead';
    else if (want && !atTime.length) res.why = 'the lead is on the calendar at ' + mains.map(b => b.time).join(', ') + ', not at the appointment time ' + want;
    else if (!want && mains.length > 1) res.why = 'the lead is on the calendar more than once and the appointment time is unknown';
    else if (new Set(atTime.map(b => normName(b.rep))).size > 1) res.why = 'the lead is listed more than once at ' + (want || 'that time') + ' with different reps (' + atTime.map(b => b.rep).join(' / ') + ')';
    else if (!main.repSure) res.why = 'the line under the time ("' + main.repLine + '") doesn\u2019t look like a rep name or "Not Assigned"';
    else res.sure = true;
    if (ride) { res.ridealong = true; res.ridealongRep = (ride.rep === 'Not Assigned') ? '' : ride.rep; res.rideBy = ride.rideBy; }
    console.log('[CTK] Calendar blocks for ' + leadName + ':', blocks, '=>', res);
    return res;
  }

function fetchCalendarText(){
    return fetch(CALENDAR_URL, { credentials:'include' })
      .then(r => r.ok ? r.text() : '')
      .then(html => {
        if (!html) return '';
        const prepped = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|tr|td|th|li|table|h[1-6])>/gi, '$&\n');
        const doc = new DOMParser().parseFromString(prepped, 'text/html');
        doc.querySelectorAll('script,style').forEach(n => n.remove());
        return doc.body ? (doc.body.textContent || '') : '';
      });
  }

function markRideAlongs(doc){
    try {
      const FW = doc.defaultView, RA = /ride\s*-?\s*along/i;
      doc.querySelectorAll('img, [title], [class], [style], [alt]').forEach(el => {
        if (el.getAttribute('data-ctk-ra')) return;
        const cls = typeof el.className === 'string' ? el.className : '';
        const style = el.getAttribute('style') || '';
        let hit = (el.tagName === 'IMG' && (RA.test(el.getAttribute('alt') || '') || /ride/i.test(el.getAttribute('src') || '')))
               || RA.test(el.getAttribute('title') || '') || /ride[\s_-]?along/i.test(cls)
               || (/url\(/i.test(style) && /ride/i.test(style));
        if (!hit && FW && FW.getComputedStyle) {
          for (const pseudo of ['::before', '::after']) {
            try { const c = FW.getComputedStyle(el, pseudo).content; if (c && RA.test(c)) { hit = true; break; } } catch(e) {}
          }
        }
        if (hit && !RA.test(el.textContent || '')) {
          el.setAttribute('data-ctk-ra', '1');
          const m = doc.createElement('div'); m.textContent = 'Ridealong'; m.setAttribute('data-ctk-ra', '1');
          if (el.tagName === 'IMG' && el.parentNode) el.parentNode.insertBefore(m, el); else el.appendChild(m);
        }
      });
    } catch(e) { console.warn('[CTK] markRideAlongs error:', e); }
  }

const CAL_NAV_BAD = /delete|remove|cancel|save|assign|log\s*out|sign\s*out|preview|context/i;

function navLabel(el){
    return [el.value, el.textContent, el.getAttribute('title'), el.getAttribute('alt'), el.getAttribute('aria-label'),
            el.id, el.getAttribute('name'), el.getAttribute('href'), el.getAttribute('src')].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  }

function clickCalendarNav(doc, dir){
    const want = dir === 'prev' ? /prev|«|‹|<<|◄|◀|←|&lt;&lt;/i : /next|»|›|>>|►|▶|→|&gt;&gt;/i;
    const cands = Array.from(doc.querySelectorAll('a, button, input[type=button], input[type=submit], input[type=image], [onclick], [role=button]'))
      .map(el => ({ el, l: navLabel(el) }))
      .filter(c => c.l && c.l.length < 160 && want.test(c.l) && !CAL_NAV_BAD.test(c.l));
    if (!cands.length) return false;
    cands.sort((a, b) => (/block/i.test(b.l) - /block/i.test(a.l)) || (a.l.length - b.l.length));   // prefer "… Block" buttons
    try { cands[0].el.click(); console.log('[CTK] Calendar: clicked', dir, '->', cands[0].l); return true; } catch(e) { return false; }
  }

function tryCalendarDateBox(doc, apptDate){
    const iso = toISO(apptDate); if (!iso) return false;
    const [y, m, d] = iso.split('-'), us = `${m}/${d}/${y}`;
    const box = Array.from(doc.querySelectorAll('input[type=text], input[type=date], input:not([type])'))
      .find(i => i.type === 'date' || /^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test((i.value || '').trim()));
    if (!box) return false;
    const val = box.type === 'date' ? iso : us;
    if ((box.value || '').trim() === val) return false;
    const FW = doc.defaultView || window;
    box.value = val;
    try { box.dispatchEvent(new FW.Event('change', { bubbles: true })); } catch(e) {}   // ASP.NET AutoPostBack fires on change
    const scope = box.form || (box.parentElement && box.parentElement.parentElement) || doc;
    const go = Array.from(scope.querySelectorAll('input[type=submit], input[type=button], button, a'))
      .find(b => { const l = navLabel(b); return /\b(go|search|view|show|find|refresh|load)\b/i.test(l) && !CAL_NAV_BAD.test(l); });
    if (go) setTimeout(() => { try { go.click(); } catch(e) {} }, 300);
    console.log('[CTK] Calendar: searched date', val, go ? '(+ clicked ' + navLabel(go) + ')' : '');
    return true;
  }

function calViewDates(doc){
    try {
      const out = [];
      doc.querySelectorAll('td, th').forEach(td => {
        const t = (td.textContent || '').replace(/\s+/g, ' ').trim();
        const d = t.match(/^(?:sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)[a-z]*\s*(\d{1,2})\/(\d{1,2})\/(\d{4})$/i);
        if (d && td.children.length <= 3) { const iso = d[3] + '-' + String(d[1]).padStart(2, '0') + '-' + String(d[2]).padStart(2, '0'); if (!out.includes(iso)) out.push(iso); }
      });
      return out;
    } catch(e) { return []; }
  }

function lookupCalendarRep(leadName, apptTime, apptDate){
  if(document.querySelector('.ctk-fab,.ctk-popup')||document.getElementById('ctk-dup-frame'))return Promise.resolve({found:false,sure:false});
    return new Promise(resolve => {
      const fail = { found:false, assignedRep:'', ridealong:false, ridealongRep:'' };
      if (!leadName) { resolve(fail); return; }
      const iso = toISO(apptDate || '');
      const diffDays = iso ? Math.round((new Date(iso + 'T00:00') - new Date(todayISO() + 'T00:00')) / 86400000) : 0;
      const maxSteps = Math.min(Math.abs(diffDays) + 1, 31);
      let frame = null, loads = 0, loadedAt = 0, navSince = 0, steps = 0, triedBox = false, done = false, poll = null;
      const started = Date.now();
      const finish = r => { if (done) return; done = true; if (poll) clearInterval(poll); try { frame && frame.remove(); } catch(e){} resolve(r || fail); };
      const fallbackFetch = () => { if (poll) clearInterval(poll); poll = null; fetchCalendarText().then(t => { const r = t ? parseCalendarText(t, leadName, apptTime) : fail; if (r.found) { r.sure = false; r.why = 'the calendar was read without its dates (backup method)'; } finish(r); }).catch(() => finish(fail)); };
      try {
        frame = document.createElement('iframe');
        frame.id = 'ctk-cal-frame';
        frame.name = 'ctk-cal-frame';                                          // tells the toolkit not to start inside this frame
        frame.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-forms'); // blocks frame-busting / popups
        frame.style.cssText = 'position:fixed;left:-12000px;top:0;width:1400px;height:900px;opacity:0;pointer-events:none;border:0;';
        frame.onload = () => { loads++; loadedAt = Date.now(); };
        frame.src = CALENDAR_URL + '#ctk-cal';
        document.body.appendChild(frame);
      } catch(e) { fallbackFetch(); return; }

      poll = setInterval(() => {
        let doc = null, txt = '';
        try { doc = frame.contentDocument; txt = (doc && doc.body) ? (doc.body.innerText || '') : ''; }
        catch(e) { fallbackFetch(); return; }                                 // frame not readable
        const vd = doc ? calViewDates(doc) : [];
        const onDate = !iso || vd.includes(iso);                              // v10.8.8 — view must show the appointment's date
        const dated = r => { if (r && r.found && iso && !vd.length) { r.sure = false; r.why = 'couldn\u2019t confirm the calendar was showing ' + apptDate; } return r; };
        if (txt && onDate && leadInText(txt, leadName)) {
          markRideAlongs(doc); txt = doc.body.innerText || txt;
          const r = parseCalendarText(txt, leadName, apptTime);
          if (r.found) { clearInterval(poll); poll = null; setTimeout(() => { try { finish(dated(parseCalendarText(frame.contentDocument.body.innerText, leadName, apptTime))); } catch(e) { finish(dated(r)); } }, 400); return; }
        }
        if (Date.now() - started > 30000) { finish(fail); return; }              // give up after ~30s
        if (navSince) {                                                         // waiting for the calendar to change days
          if (loadedAt > navSince) navSince = 0;                                // page reloaded (postback)
          else if (Date.now() - navSince > 4000) { navSince = 0; loadedAt = Date.now(); }  // updated in place
          else return;
        }
        if (!loads && !loadedAt) { if (Date.now() - started > 9000) fallbackFetch(); return; }
        if (Date.now() - loadedAt < 2500) return;                              // let the calendar finish drawing
        // lead isn't on this view — move toward the appointment date
        if (diffDays !== 0 && doc) {
          if (!triedBox) { triedBox = true; if (tryCalendarDateBox(doc, apptDate)) { navSince = Date.now(); return; } }
          if (steps < maxSteps && clickCalendarNav(doc, diffDays < 0 ? 'prev' : 'next')) { steps++; navSince = Date.now(); return; }
        }
        finish((txt && onDate && vd.length) ? parseCalendarText(txt, leadName, apptTime) : fail);   // never read another day's view
      }, 400);
    });
  }

function showCancelledLeadForm(chip){
    // open the tab NOW (during the click) so the browser doesn't block it while the calendar loads
    let win = null;
    try {
      win = window.open('', '_blank');
      if (win) { try { win.opener = null; win.document.write('<p style="font:15px Tahoma,sans-serif;padding:24px">Checking the Enable+ appointment calendar for the sales rep\u2026</p>'); } catch(e){} }
    } catch(e) { win = null; }
    try {
      const D = collectOBData(), ch = getApptChange(), nm = leadNameParts();
      const ter = CAL_TERRITORY_MAP[leadStore()] || '';
      const appt = ch.newestSet;
      const apptTime = appt ? appt.time : '';
      let lastMin = '';
      if (appt) {
        const iso = toISO(appt.date), t = to24(appt.time);
        if (iso && t) { const mins = (new Date(iso + 'T' + t) - new Date()) / 60000; lastMin = (mins >= 0 && mins <= 60) ? 'YES' : 'NO'; }
      }
      if (chip) { chip.textContent = 'Checking calendar\u2026'; chip.style.opacity = '0.7'; }
      try { CTK_CAL_LEAD_SOURCE = collectMondayLead().source || ''; } catch(e) { CTK_CAL_LEAD_SOURCE = ''; }

      lookupCalendarRep(nm.full, apptTime, appt ? appt.date : '').then(cal => {
        try {
          const missing = [];
          const p = new URLSearchParams();
          if (D.agent) p.set('dropdown', JSON.stringify([D.agent]));
          if (nm.first) p.set('short_textsky24kzc', nm.first); else missing.push('Homeowner First Name');
          if (nm.last)  p.set('short_textbnnhvcn5', nm.last);  else missing.push('Homeowner Last Name');
          if (ter) p.set('dup__of_territory', ter); else missing.push('Territory');
          // v10.8.8 — FAIL-SAFE: only fill the rep / RA when the calendar block is certainly this appointment
          const calOK = !!(cal.found && cal.sure && cal.assignedRep);
          const calWarn = !cal.found ? '\u26a0 Lead not found on the appointment calendar' + (appt ? ' for ' + appt.date + ' ' + apptTime : '') + ' \u2014 check the calendar and fill Sales Rep and RA REP? yourself.'
                        : !calOK ? '\u26a0 Couldn\u2019t confirm the rep: ' + (cal.why || 'no rep found') + ' \u2014 check the calendar and fill Sales Rep and RA REP? yourself.' : '';
          if (calOK) {
            p.set('name', cal.assignedRep);
            p.set('dropdown2', JSON.stringify([cal.ridealong ? 'yes' : 'no']));
          } else {
            missing.push('Sales Rep & RA REP? ' + calWarn);
          }
          if (apptTime && CAL_APPT_TIMES.includes(apptTime)) p.set('appt_time6', JSON.stringify([apptTime])); else missing.push('Appointment Time');
          if (lastMin) p.set('status3', lastMin);
          p.set('link', currentLeadLink());
          if (chip) chip.style.opacity = '1';
          const okTime = (apptTime && CAL_APPT_TIMES.includes(apptTime)) ? apptTime : '';
          CTK_DEBUG = CTK_CAL_DEBUG || 'Calendar: lead not found on the calendar view';
          openForm(CAL_FORM_URL, p, chip, missing, win, [
            { title:'Who is submitting this form? (Your name)', kind:'select', value: D.agent || '', fuzzy:true, note:'Your Enable+ name' },
            { title:'Sales Rep "Name" or "Not Assigned"', kind:'text',   value: calOK ? cal.assignedRep : '', note: calOK ? '\u2713 From the Enable+ appointment calendar (' + apptTime + ' block)' : calWarn },
            { title:'Appointment Time', kind:'select', value: okTime, note: apptNote('Set', appt) },
            { title:'RA REP?',          kind:'select', value: calOK ? (cal.ridealong ? 'yes' : 'no') : '',
              note: !calOK ? '' : cal.ridealong ? 'Ridealong block found' + (cal.ridealongRep ? ': ' + cal.ridealongRep : '') + (cal.rideBy ? ' (' + cal.rideBy + ')' : '')
                                                    : 'No ridealong block under this lead on the calendar' },
            { title:'E Link',           kind:'link',   value: currentLeadLink() },
            { title:"Today's Date",     kind:'date',   appt: todayAppt(), note: "Today's date" }
          ]);
          if (calOK) {
            showToast('Calendar: Rep = ' + cal.assignedRep + ' \u2022 RA = ' +
              (cal.ridealong ? ('Yes' + (cal.ridealongRep ? ' (' + cal.ridealongRep + ')' : '')) : 'No'), '#0E7A0D');
          } else showToast(calWarn, '#B91C1C');
          console.log('[CTK] Cancelled Lead rep check:', { appt, cal, calOK, calWarn });
        } catch(e) { console.error('[CTK] showCancelledLeadForm (after calendar) error:', e); flashChip(chip, 'Error'); try { win && win.close(); } catch(_){} }
      });
    } catch(e) { console.error('[CTK] showCancelledLeadForm error:', e); flashChip(chip, 'Error'); try { win && win.close(); } catch(_){} }
  }

function parseStoreFromLabel(val){
    if(!val) return '';
    const clean=val.replace(/\u00a0/g,' ').trim();
    if(clean.includes('-')){const parts=clean.split('-').map(s=>s.trim()).filter(Boolean);return parts[parts.length-1];}
    return clean;
  }

function getAppointmentFromWindow(){
    try {
      const d = String(window.appointmentdate  || '').trim();
      let   t = String(window.appointmenttime  || '').trim();
      // v10.1 — strip timezone suffix (ET, CT, PT, MT, EST, CST, etc.) that the page clock injects
      t = t.replace(/\s*[A-Z]{1,4}T$/i, '').trim();
      // Validate both look like actual date/time strings before combining
      if (d && t && /\d{1,2}\/\d{1,2}\/\d{2,4}/.test(d) && /\d{1,2}:\d{2}/.test(t)) {
        return `${d} at ${t}`;
      }
    } catch(e) {
      console.warn('[CTK] getAppointmentFromWindow error:', e);
    }
    return null;
  }

function scrapeAppointmentFallback(){
    const text = document.body?.innerText || '';

    // Attempt 1: dedicated combo pattern (most reliable)
    const combo = text.match(
      /Appointment\s*(?:Date|Day)[^0-9]*(\d{1,2}\/\d{1,2}\/\d{2,4})[^0-9]*Appointment\s*Time[^0-9]*(\d{1,2}:\d{2}\s?[AaPp][Mm])/i
    );
    if (combo) return `${combo[1]} at ${combo[2]}`;

    // Attempt 2: independent patterns — but SKIP the Enable+ page clock
    // The page clock shows "HH:MM AM/PM ET" with a timezone suffix — real
    // appointment times never have "ET", "CT", "PT", etc. after them.
    const dateMatch = text.match(/(\d{1,2}\/\d{1,2}\/\d{2,4})/);
    // Find all times on the page, filter out any followed by a timezone abbreviation
    const allTimes = [...text.matchAll(/\b((?:1[0-2]|0?[1-9]):[0-5]\d\s?[AaPp][Mm])(\s*[A-Z]{1,4}T)?\b/gi)];
    const apptTimes = allTimes.filter(m => !m[2]); // reject matches with timezone suffix (ET, CT, PT, etc.)
    if (dateMatch && apptTimes.length > 0) return `${dateMatch[1]} at ${apptTimes[0][1]}`;

    return null;
  }

function cleanAddressPart(s){
    return safeTrim(String(s || '')
      .replace(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, ' ')
      .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\s*(?:[AaPp]\.?[Mm]\.?)?(?:\s*\b[A-Z]{1,4}T\b)?/g, ' ')
      .replace(/\b(?:at|on)\s*$/i, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s,;\-]+|[\s,;\-]+$/g, ''));
  }

function collectLeadData(){
    try {
      const leadDiv=visibleQS('#leadinformation');
      const fullName=cleanPersonName((leadNameLink() || leadDiv?.querySelector('a'))?.textContent)||'';
      const firstName=fullName.split(' ')[0]||'';

      // v10.1 — glitch-safe address scraping with Enable+ selectors + body text fallback
      let address = '';
      let cityStateZip = '';

      // Try Enable+ specific selectors first
      const addrSelectors = [
        '.lead-attribute.address', '[data-address]', '.address',
        '#leadaddress', '.leadaddress', '[id*="address"]',
        '.lead-detail-address', '.lead-info-address'
      ];
      for (const sel of addrSelectors) {
        const val = safeTrim(safeQS(sel)?.textContent);
        if (val && val.length > 3) { address = val; break; }
      }

      const cszSelectors = [
        '.lead-attribute.city-state-zip', '[data-city-state-zip]', '.city-state-zip',
        '#leadcitystatezip', '.leadcitystatezip', '[id*="citystate"]',
        '.lead-detail-city', '.lead-info-city'
      ];
      for (const sel of cszSelectors) {
        const val = safeTrim(safeQS(sel)?.textContent);
        if (val && val.length > 3) { cityStateZip = val; break; }
      }

      // Fallback: scrape address from body text near the lead info
      if (!address || !cityStateZip) {
        try {
          const bodyTxt = document.body?.innerText || '';
          const lines = bodyTxt.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
          for (let i = 0; i < lines.length; i++) {
            const ln = lines[i];
            // Look for "Address:" label
            const addrLabel = ln.match(/^(?:Address|Street)\s*:?\s*(.+)$/i);
            if (addrLabel && addrLabel[1].trim().length > 3 && !address) { address = addrLabel[1].trim(); continue; }
            // Look for street address pattern (number + street name)
            if (!address && /^\d{1,5}\s+[A-Za-z]/.test(ln) && ln.length > 5 && ln.length < 80) {
              address = ln;
              // Next line is often city, state zip
              if (!cityStateZip && i + 1 < lines.length) {
                const next = lines[i + 1];
                if (/[A-Za-z]+,?\s*[A-Z]{2}\s+\d{5}/.test(next)) { cityStateZip = next; }
              }
              continue;
            }
            // Look for city/state/zip pattern
            if (!cityStateZip && /^[A-Za-z\s]+,?\s*[A-Z]{2}\s+\d{5}/.test(ln)) { cityStateZip = ln; }
          }
        } catch(e) { console.warn('[CTK] address body scrape fallback failed:', e); }
      }

      const storeName=parseStoreFromLabel(safeText('#selectedstorename'));

      // v10.1 — glitch-safe appointment scraping with validation
      let latestAppointment=null;
      try { const sa = scrapeSetAppointments(); if (sa.length) latestAppointment = sa[0].combined; } catch(e){}
      if(!latestAppointment) latestAppointment=getAppointmentFromWindow();
      if(!latestAppointment){
        try {
          const histCells=safeQSAll('.historycolumn, .history, .timeline, .appointment-history');
          const APPT_LINE=/(?:Set Appointment|Set Via Call|Assigned Appointment|Appointment)[^\d]*(\d{1,2}\/\d{1,2}\/\d{2,4})\s+(\d{1,2}:\d{2}\s?[AaPp][Mm])/i;
          histCells.some(entry=>{ const m=(entry.textContent||'').match(APPT_LINE); if(m){ latestAppointment=`${m[1]} at ${m[2].replace(/\s*[A-Z]{1,4}T$/i,'').trim()}`; return true; } });
          if(!latestAppointment) histCells.some(entry=>{ const m=(entry.textContent||'').match(/(\d{1,2}\/\d{1,2}\/\d{2,4})\s+(\d{1,2}:\d{2}\s?[AaPp][Mm])/); if(m){ latestAppointment=`${m[1]} at ${m[2].replace(/\s*[A-Z]{1,4}T$/i,'').trim()}`; return true; } });
        } catch(e) { console.warn('[CTK] history scrape failed:', e); }
      }
      if(!latestAppointment){
        try {
          let apptDate=safeTrim(safeQS('.lead-attribute.appointment-date, .appointment-date, [data-appointment-date]')?.textContent)
                        || safeVal('input[name="appointment_date"]');
          let apptTime=safeTrim(safeQS('.lead-attribute.appointment-time, .appointment-time, [data-appointment-time]')?.textContent)
                        || safeVal('input[name="appointment_time"]');
          // Strip timezone from appointment time field too
          if(apptTime) apptTime = apptTime.replace(/\s*[A-Z]{1,4}T$/i,'').trim();
          if(apptDate&&apptTime) latestAppointment=`${apptDate} at ${apptTime}`;
        } catch(e) { console.warn('[CTK] appt field scrape failed:', e); }
      }
      if(!latestAppointment) { try { latestAppointment=scrapeAppointmentFallback(); } catch(e) { console.warn('[CTK] appt fallback failed:', e); } }

      // v10.6 — strip any date/time that got scraped along with the address, and cut city/state/zip right after the ZIP
      address = cleanAddressPart(address);
      cityStateZip = cleanAddressPart(cityStateZip);
      { const z = cityStateZip.match(/^(.*?\b[A-Z]{2}\s*,?\s*(?:\d{5}(?:-\d{4})?|[A-Z]\d[A-Z]\s?\d[A-Z]\d))/); if (z) cityStateZip = z[1].trim(); }

      // v10.1 — validate scraped data before returning
      if (address && address.length < 3) address = '';
      if (cityStateZip && cityStateZip.length < 3) cityStateZip = '';
      if (latestAppointment && !/\d/.test(latestAppointment)) latestAppointment = null;

      return { firstName, address, cityStateZip, storeName, latestAppointment };
    } catch(e) {
      console.error('[CTK] collectLeadData error:', e);
      return { firstName:'', address:'', cityStateZip:'', storeName:'', latestAppointment:null };
    }
  }

function ctkMondayFormHelper(){
    const W = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
    const token = (location.pathname.match(/\/forms\/([a-z0-9]+)/i) || [])[1] || '';
    const urlNonce = new URLSearchParams(location.search).get('sixxform') || '';
    const readPayload = () => { try { return JSON.parse((typeof GM_getValue === 'function' ? GM_getValue('sixx-form-payload-'+urlNonce, '') : '') || 'null'); } catch(e) { return null; } };
    // ONLY the details whose ticket matches this tab's link. No ticket / old ticket = an old tab: never fill it.
    const matches = p => !!(p && Date.now()>=p.ts && Date.now()-p.ts<15*60*1000 && Array.isArray(p.fields) && p.fields.length && token && p.token === token && urlNonce && p.nonce === urlNonce);
    const recentForThisForm = p => !!(p && p.token === token && Date.now() - (p.ts || 0) < 3 * 60 * 1000);
    const first = readPayload();
    if (matches(first)) { runHelper(first); return; }
    if (!urlNonce) { if (recentForThisForm(first)) showOldTab(first); return; }   // an older form tab (opened before tickets / reloaded)
    // the newest details can reach this tab a moment late — wait for the ones with OUR ticket
    const t0 = Date.now();
    const waiter = setInterval(() => {
      const p = readPayload();
      if (matches(p)) { clearInterval(waiter); console.log('[CTK helper] details arrived after ' + (Date.now() - t0) + 'ms'); runHelper(p); }
      else if (Date.now() - t0 > 8000) {
        clearInterval(waiter);
        if (recentForThisForm(p) && p.nonce !== urlNonce) showOldTab(p); else showNotice('Toolkit: this lead\u2019s details didn\u2019t come through, so nothing was auto-filled. Close this tab and click the form button in Enable+ again.');
      }
    }, 250);
    function showOldTab(p){
      showNotice('\u26A0 This is an OLD form tab \u2014 its answers belong to a lead you worked earlier. The toolkit opened a NEW tab for '
        + (p.lead || 'your current lead') + (p.leadId ? ' #' + p.leadId : '') + '. Close this tab and use the new one.');
    }
    function showNotice(msg){
      const go = () => {
        if (!document.body) { setTimeout(go, 200); return; }
        const n = document.createElement('div');
        n.id = 'sixx-form-helper';
        n.style.cssText = 'position:fixed;right:16px;bottom:16px;width:330px;z-index:2147483647;background:#fff;border:3px solid #B00020;border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.3);font:700 13px/1.45 Tahoma,Verdana,Segoe UI,sans-serif;color:#7a0016;padding:12px;';
        n.textContent = msg;
        document.body.appendChild(n);
      };
      go();
    }

  function runHelper(payload){

    const pad = n => String(n).padStart(2, '0');
    const norm = s => String(s || '').replace(/[*"\u201C\u201D'\u2018\u2019]/g, '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const SKIP_TYPES = ['hidden', 'checkbox', 'radio', 'file', 'submit', 'button'];
    const CTRL_SEL = '[role="combobox"], [aria-haspopup], [class*="select"], [class*="Select"], [class*="dropdown"], [class*="Dropdown"], button';

    function parts(appt){
      if (!appt) return null;
      const m = String(appt.date || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
      if (!m) return null;
      let [, mo, da, yr] = m; if (yr.length === 2) yr = '20' + yr;
      const t = String(appt.time || '').match(/(\d{1,2}):(\d{2})\s*([AaPp])/);
      const h12 = t ? parseInt(t[1], 10) : 0, mi = t ? t[2] : '00', ap = t ? t[3].toUpperCase() + 'M' : '';
      let h24 = h12; if (ap === 'PM' && h24 < 12) h24 += 12; if (ap === 'AM' && h24 === 12) h24 = 0;
      return { iso: `${yr}-${pad(mo)}-${pad(da)}`, us: `${pad(mo)}/${pad(da)}/${yr}`, eu: `${pad(da)}/${pad(mo)}/${yr}`,
               day: String(parseInt(da, 10)), yr, t24: t ? `${pad(h24)}:${mi}` : '', t12: t ? `${h12}:${mi} ${ap}` : '', hasTime: !!t };
    }
    function displayValue(f){
      if (f.kind === 'date' || f.kind === 'datetime') {
        const p = parts(f.appt); if (!p) return '';
        return (f.kind === 'datetime' && p.hasTime) ? `${p.us} ${p.t12}` : p.us;
      }
      return f.value || '';
    }
    function fire(el, type){
      try { const Ev = /mouse|click/.test(type) ? W.MouseEvent : W.Event; el.dispatchEvent(new Ev(type, { bubbles: true, cancelable: true })); } catch(e) {}
    }
    // Set a value the way React-based forms recognise it
    function setVal(input, val){
      try {
        const proto = input.tagName === 'TEXTAREA' ? W.HTMLTextAreaElement.prototype : W.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        input.focus();
        setter.call(input, val);
        input.dispatchEvent(new W.Event('input', { bubbles: true }));
        input.dispatchEvent(new W.Event('change', { bubbles: true }));
        input.blur();
      } catch(e) { console.warn('[CTK helper] setVal failed:', e); }
    }

    // Find the question with this exact title -> { box, inputs, ctrl }
    function findQuestion(title, needInput){
      const target = norm(title);
      const els = document.querySelectorAll('label, legend, h1, h2, h3, h4, h5, h6, p, span, div');
      // titles of the OTHER questions we fill — a question's inputs must come before the next one of these
      const others = new Set(payload.fields.map(x => norm(x.title)).filter(t => t !== target));
      const innermost = (el, t) => !Array.from(el.children).some(c => norm(c.textContent) === t);
      for (const el of els) {
        if (el.closest('#ctk-form-helper')) continue;
        if (el.children.length > 4 || norm(el.textContent) !== target) continue;
        if (!innermost(el, target)) continue;                                  // use the deepest element holding the title
        let stopAt = null;
        for (const o of els) {
          if (o.closest('#ctk-form-helper') || !(el.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING) || el.contains(o)) continue;
          const t = norm(o.textContent);
          if (others.has(t) && innermost(o, t)) { stopAt = o; break; }
        }
        const after = x => !!(el.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING)
                        && (!stopAt || !!(x.compareDocumentPosition(stopAt) & Node.DOCUMENT_POSITION_FOLLOWING));
        let node = el;
        for (let i = 0; i < 6 && node; i++) {
          node = node.parentElement;
          if (!node) break;
          if ((node.innerText || '').length > target.length + 260) break;   // grew into other questions — stop
          const inputs = Array.from(node.querySelectorAll('input, textarea'))
            .filter(x => !SKIP_TYPES.includes(x.type) && !x.closest('#ctk-form-helper') && after(x));
          const ctrl = Array.from(node.querySelectorAll(CTRL_SEL)).find(after) || inputs[0] || null;
          if (inputs.length || (!needInput && ctrl)) return { box: node, inputs, ctrl };
        }
      }
      return null;
    }

    // Is this label already showing as the selected answer?
    // ---- name matching (capitalisation, nicknames, small typos: Gwen/Gwendolyn, Elliot/Elliott, Gweondolyn, Ciarra) ----
    function lev(a, b){
      const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
      let prev = Array.from({ length: n + 1 }, (_, j) => j);
      for (let i = 1; i <= m; i++) {
        const cur = [i];
        for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = cur;
      }
      return prev[n];
    }
    const nameToks = s => norm(s).replace(/[^a-z\s-]/g, ' ').split(/\s+/).filter(Boolean);
    function nameScore(opt, want){
      const o = nameToks(opt), w = nameToks(want);
      if (!o.length || !w.length || o.length > 4) return 0;
      if (o.join(' ') === w.join(' ')) return 100;
      const f = w[0], l = w[w.length - 1];
      const sim = (x, y) => x === y || (x.length >= 3 && y.length >= 3 && (x.startsWith(y) || y.startsWith(x)))
                          || (Math.min(x.length, y.length) >= 4 && lev(x, y) <= 2);
      if (w.length > 1 && o.includes(f) && o.includes(l)) return 90;
      if (o.length >= 2 && w.length >= 2 && sim(o[0], f) && sim(o[o.length - 1], l)) return 80;
      if (o.length === 1 && o[0] === f) return 50;                       // list only has a first name ("Frankie")
      return 0;
    }

    function selectedHas(box, label, fuzzy){
      const clone = box.cloneNode(true);
      clone.querySelectorAll('[role="listbox"], [role="option"]').forEach(n => n.remove());
      // read each text piece separately — chips often sit flush against other text ("2:00 PMSelect")
      const pieces = [], tw = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
      let n; while ((n = tw.nextNode())) pieces.push(n.nodeValue);
      if (fuzzy) return pieces.some(t => t.split(',').some(x => nameScore(x, label) >= 70));
      return pieces.some(t => new RegExp('(^|[^a-z0-9])' + reEsc(label) + '($|[^a-z0-9])', 'i').test(t.trim()) || norm(t) === norm(label)
                              || t.split(',').some(x => norm(x) === norm(label)));
    }
    function selectOption(f, q){
      if (selectedHas(q.box, f.value, f.fuzzy)) return 'filled';      // already selected (e.g. by pre-fill) — don't toggle it off
      const ctrl = q.ctrl;
      if (!ctrl) return 'notfound';
      fire(ctrl, 'mousedown'); fire(ctrl, 'mouseup'); fire(ctrl, 'click');
      try { ctrl.focus(); } catch(e) {}
      setTimeout(() => {
        const want = norm(f.value);
        const opts = Array.from(document.querySelectorAll('[role="option"], li, [class*="option"], [class*="Option"]'))
          .filter(o => !o.closest('#ctk-form-helper') && !q.box.contains(o) || o.getAttribute('role') === 'option');
        let opt = null;
        if (f.fuzzy) {
          let best = 0, firstNameOnly = [];
          opts.forEach(o => {
            const sc = nameScore(o.textContent, f.value);
            if (sc === 50) firstNameOnly.push(o);
            if (sc >= 70 && sc > best) { best = sc; opt = o; }
          });
          if (!opt && firstNameOnly.length === 1) opt = firstNameOnly[0];  // only if that first name is unique in the list
          if (!opt) f._nomatch = true;
          else f._picked = (opt.textContent || '').trim();
        } else {
          opt = opts.find(o => norm(o.textContent) === want) || null;
        }
        if (opt) { fire(opt, 'mousedown'); fire(opt, 'mouseup'); fire(opt, 'click'); }
        setTimeout(() => { try { ctrl.dispatchEvent(new W.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); } catch(e) {} }, 150);
      }, 400);
      return 'filled';
    }

    // Type a value one character at a time, like a person (for masked / picker inputs)
    function typeVal(input, val){
      try {
        const proto = input.tagName === 'TEXTAREA' ? W.HTMLTextAreaElement.prototype : W.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        input.focus();
        setter.call(input, ''); input.dispatchEvent(new W.Event('input', { bubbles: true }));
        let cur = '';
        for (const ch of String(val)) {
          input.dispatchEvent(new W.KeyboardEvent('keydown', { key: ch, bubbles: true }));
          cur += ch; setter.call(input, cur);
          try { input.dispatchEvent(new W.InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' })); }
          catch(e) { input.dispatchEvent(new W.Event('input', { bubbles: true })); }
          input.dispatchEvent(new W.KeyboardEvent('keyup', { key: ch, bubbles: true }));
        }
        input.dispatchEvent(new W.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        input.dispatchEvent(new W.Event('change', { bubbles: true }));
        input.blur();
      } catch(e) { console.warn('[CTK helper] typeVal failed:', e); }
    }
    function clearThenSet(input, val){
      try {
        const proto = input.tagName === 'TEXTAREA' ? W.HTMLTextAreaElement.prototype : W.HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(input, '');
        input.dispatchEvent(new W.Event('input', { bubbles: true }));
        input.dispatchEvent(new W.Event('change', { bubbles: true }));
      } catch(e) {}
      setVal(input, val);
    }
    // date strategies, tried in order until the form shows the right date
    const DATE_STRATEGIES = ['standard', 'clear', 'type', 'iso'];

    function tryFill(f, attempt){
      const val = displayValue(f);
      if (!val) return 'missing';
      const q = findQuestion(f.title, f.kind !== 'select');
      if (!q) return 'notfound';
      if (f.kind === 'select') return selectOption(f, q);
      const inputs = q.inputs, first = inputs[0];
      if (f.kind === 'text' || f.kind === 'link') {
        if (first.value !== f.value) setVal(first, f.value);
        return 'filled';
      }
      const strategy = DATE_STRATEGIES[Math.min(attempt || 0, DATE_STRATEGIES.length - 1)];
      const put = strategy === 'type' ? typeVal : strategy === 'clear' ? clearThenSet : setVal;
      const p = parts(f.appt);
      const ph = (first.placeholder || '').toUpperCase();
      let dv = p.us;                                                          // US accounts default to MM/DD/YYYY
      if (first.type === 'date' || /YYYY-MM-DD/.test(ph) || strategy === 'iso') dv = p.iso;
      else if (first.type === 'datetime-local') dv = `${p.iso}T${p.t24}`;
      else if (/^DD/.test(ph)) dv = p.eu;
      f._busyFill = true;
      if (f.kind === 'datetime' && p.hasTime && first.type !== 'datetime-local') {
        if (inputs.length >= 2) {
          put(first, dv);
          const second = inputs[1], ph2 = (second.placeholder || '').toUpperCase();
          put(second, (second.type === 'time' || /^HH:MM$/.test(ph2)) ? p.t24 : p.t12);
        } else {
          put(first, `${dv} ${p.t12}`);
        }
      } else {
        put(first, dv);
      }
      f._busyFill = false;
      return 'filled';
    }

    // Does the text in the form hold exactly this date? (MM/DD/YYYY, YYYY-MM-DD or "Oct 20, 2026")
    const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
    function formDateMatches(v, p, euFirst){
      const s = String(v || '');
      let m, mo, da, yr;
      if ((m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) { yr = m[1]; mo = m[2]; da = m[3]; }
      else if ((m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/))) { yr = m[3].length === 2 ? '20' + m[3] : m[3]; mo = euFirst ? m[2] : m[1]; da = euFirst ? m[1] : m[2]; }
      else if ((m = s.match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/))) { yr = m[3]; mo = String(MONTHS.indexOf(m[1].toLowerCase()) + 1); da = m[2]; }
      else if ((m = s.match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?,?\s+(\d{4})/))) { yr = m[3]; mo = String(MONTHS.indexOf(m[2].toLowerCase()) + 1); da = m[1]; }
      else return false;
      const [py, pm, pd] = p.iso.split('-');
      return +yr === +py && +mo === +pm && +da === +pd;
    }

    function verify(f){
      const q = findQuestion(f.title, f.kind !== 'select');
      if (!q) return false;
      if (f.kind === 'select') return selectedHas(q.box, f._picked || f.value, f.fuzzy);
      const v = q.inputs.map(i => i.value || '').join(' ');
      f._formVal = v.trim();
      if (f.kind === 'text' || f.kind === 'link') return v.indexOf(f.value) >= 0;
      const p = parts(f.appt);
      return !!p && formDateMatches(v, p, /^DD/.test((q.inputs[0].placeholder || '').toUpperCase()));
    }

    // Stop auto-correcting a field as soon as a person clicks or types in it
    let userTouchedPage = false;
    function watchUser(){
      ['mousedown', 'keydown', 'touchstart'].forEach(type => document.addEventListener(type, ev => {
        if (!ev.isTrusted || (ev.target && ev.target.closest && ev.target.closest('#ctk-form-helper'))) return;
        userTouchedPage = true;
        state.forEach(s => {
          if (s.userTouched || s.f.kind === 'select') return;
          const q = findQuestion(s.f.title, true);
          if (q && q.box.contains(ev.target)) s.userTouched = true;
        });
      }, true));
    }

    // ---------- panel ----------
    const state = payload.fields.map(f => ({ f, status: displayValue(f) ? 'waiting' : 'missing', tries: 0 }));
    const LABELS = {
      waiting:  ['\u2026 Looking',            '#555'],
      nomatch:  ['\u270B Not in list \u2014 pick manually', '#B45309'],
      fixing:   ['\u21BB Auto-fixing\u2026',    '#0B4DA2'],
      reloading:['\u21BB Reloading form\u2026', '#0B4DA2'],
      ok:       ['\u2713 Filled',              '#0E7A0D'],
      check:    ['\u26A0 Check / paste',       '#B45309'],
      notfound: ['\u270B Fill manually',       '#B45309'],
      missing:  ['Not found in Enable+',       '#B00020']
    };
    let panel = null;
    function render(){
      if (!document.body) return;
      if (!panel) {
        panel = document.createElement('div');
        panel.id = 'sixx-form-helper';
        panel.style.cssText = 'position:fixed;right:16px;bottom:16px;width:340px;max-height:70vh;overflow:auto;z-index:2147483647;background:#fff;border:2px solid #009612;border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.3);font:13px/1.4 Tahoma,Verdana,Segoe UI,sans-serif;color:#111;';
        document.body.appendChild(panel);
      }
      const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
      let html = '<div style="background:#009612;color:#fff;font-weight:900;padding:9px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;">'
        + '<span>Toolkit ' + esc(payload.ver ? 'v' + payload.ver : '') + ' \u2014 ' + esc(payload.lead || 'from Enable+') + (payload.leadId ? ' (#' + esc(payload.leadId) + ')' : '') + '</span>'
        + '<span><button data-act="refill" style="font:700 11px Tahoma,sans-serif;border:0;border-radius:5px;padding:4px 8px;cursor:pointer;background:#fff;color:#0E7A0D;">Fill again</button> '
        + '<button data-act="close" style="font:900 13px Tahoma,sans-serif;border:0;background:transparent;color:#fff;cursor:pointer;">\u2715</button></span></div>';
      state.forEach((s, i) => {
        const [lbl, col] = LABELS[s.status] || LABELS.waiting;
        const val = displayValue(s.f);
        html += '<div style="padding:9px 12px;border-top:1px solid #e3e3e3;">'
          + '<div style="display:flex;justify-content:space-between;gap:8px;"><b>' + esc(s.f.title) + '</b>'
          + '<span style="color:' + col + ';font-weight:800;white-space:nowrap;">' + lbl + '</span></div>'
          + (val ? '<div style="display:flex;gap:8px;align-items:center;margin-top:4px;">'
                 + '<span style="flex:1;word-break:break-all;background:#F1F4DD;border:1px solid #cdd3b8;border-radius:5px;padding:4px 7px;">' + esc(val) + '</span>'
                 + '<button data-copy="' + i + '" style="font:800 12px Tahoma,sans-serif;border:1px solid #0E7A0D;background:#0E7A0D;color:#fff;border-radius:5px;padding:5px 9px;cursor:pointer;">Copy</button></div>'
                 : '')
          + (s.f.note ? '<div style="margin-top:3px;font-size:11px;' + (/^\u26a0/.test(s.f.note) ? 'color:#B91C1C;font-weight:900;font-size:12px;background:#FEE2E2;border:1px solid #B91C1C;border-radius:5px;padding:5px 7px;' : 'color:#666;') + '">' + esc(s.f.note) + '</div>' : '')
          + ((s.f.kind === 'date' || s.f.kind === 'datetime') && s.f._formVal !== undefined
              ? '<div style="margin-top:3px;font-size:11px;color:' + (s.status === 'ok' ? '#0E7A0D' : '#B00020') + ';">Form shows: ' + esc(s.f._formVal || '(empty)')
                + (s.userTouched ? ' \u2022 you edited this field, auto-fix paused' : '') + (s.autoFixes ? ' \u2022 auto-fixed ' + s.autoFixes + 'x' : '') + '</div>' : '')
          + '</div>';
      });
      html += '<div style="padding:8px 12px;border-top:1px solid #e3e3e3;text-align:right;"><button data-act="details" style="font:700 11px Tahoma,sans-serif;border:1px solid #888;background:#f3f3f3;border-radius:5px;padding:4px 8px;cursor:pointer;">Copy support details</button></div>';
      panel.innerHTML = html;
      panel.querySelector('[data-act="close"]').onclick = () => { panel.remove(); panel = null; stopped = true; try { GM_setValue('sixx-form-payload-'+urlNonce, ''); } catch(e) {} };
      panel.querySelector('[data-act="refill"]').onclick = () => { state.forEach(s => { if (s.status !== 'missing') { s.status = 'waiting'; s.tries = 0; s.autoFixes = 0; s.userTouched = false; } }); stopped = false; started = Date.now(); loop(); };
      panel.querySelector('[data-act="details"]').onclick = (ev) => {
        const lines = ['Toolkit v' + (payload.ver || '?') + ' | Lead: ' + (payload.lead || '?') + ' #' + (payload.leadId || '?') + ' | Form: ' + token,
          ...state.map(s => s.f.title + ' -> toolkit: ' + (displayValue(s.f) || '(none)') + ' | form shows: ' + (s.f._formVal === undefined ? '(not read)' : (s.f._formVal || '(empty)')) + ' | ' + s.status + (s.f.note ? ' | ' + s.f.note : '')),
          payload.debug || ''];
        try { navigator.clipboard.writeText(lines.join('\n')); } catch(e) {}
        ev.target.textContent = '\u2713 Copied \u2014 paste it to Claude'; setTimeout(() => { ev.target.textContent = 'Copy support details'; }, 2500);
      };
      panel.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => {
        const v = displayValue(state[+b.dataset.copy].f);
        try { navigator.clipboard.writeText(v); } catch(e) {}
        b.textContent = '\u2713 Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1200);
      });
    }

    // ---------- fill loop ----------
    // Dates: up to 4 different entry methods, then watched for 90s and re-fixed if they change,
    // then (only if nobody has touched the form) ONE automatic reload. Text/dropdowns: 2 tries.
    const MAX_TRIES = f => (f.kind === 'date' || f.kind === 'datetime') ? DATE_STRATEGIES.length : 2;
    const RELOAD_KEY = 'sixx_form_reload_' + token + '_' + (payload.ts || 0);
    let started = Date.now(), stopped = false, timer = null, watchdog = null;
    function loop(){
      clearTimeout(timer);
      if (stopped) return;
      let pending = false;
      state.forEach(s => {
        if (s.status === 'ok' || s.status === 'missing' || s.status === 'check' || s.status === 'nomatch' || s.busy || s.userTouched) return;
        if (userTouchedPage && s.tries > 0) { s.status = verify(s.f) ? 'ok' : 'check'; return; }   // person is working the form — hands off
        if (s.tries >= MAX_TRIES(s.f)) { s.status = 'check'; return; }
        const r = tryFill(s.f, s.tries);
        if (r === 'notfound') { s.status = 'notfound'; pending = true; return; }
        s.tries++; s.busy = true; pending = true;
        if (s.tries > 1) s.status = 'fixing';
        setTimeout(() => { s.busy = false; s.status = verify(s.f) ? 'ok' : s.f._nomatch ? 'nomatch' : (s.tries >= MAX_TRIES(s.f) ? 'check' : 'fixing'); render(); },
                   s.f.kind === 'select' ? 1200 : 900);
      });
      render();
      if (pending && Date.now() - started < 30000) { timer = setTimeout(loop, 1500); return; }
      afterFill();
    }
    function afterFill(){
      const badDates = state.filter(s => (s.f.kind === 'date' || s.f.kind === 'datetime') && s.status === 'check' && !s.userTouched);
      let reloaded = false;
      try { reloaded = sessionStorage.getItem(RELOAD_KEY) === '1'; } catch(e) {}
      if (badDates.length && !userTouchedPage && !reloaded) {
        try { sessionStorage.setItem(RELOAD_KEY, '1'); } catch(e) {}
        console.log('[CTK helper] date still wrong after all methods — reloading the form once');
        state.forEach(s => { if (badDates.includes(s)) s.status = 'reloading'; }); render();
        setTimeout(() => location.reload(), 800);
        return;
      }
      startWatchdog();
    }
    // Keep checking the dates for 90s; if one flips to a wrong date, put the right one back (max 3 times)
    function startWatchdog(){
      if (watchdog) return;
      const until = Date.now() + 90000;
      watchdog = setInterval(() => {
        if (stopped || userTouchedPage || Date.now() > until) { clearInterval(watchdog); watchdog = null; return; }
        state.forEach(s => {
          if (s.status !== 'ok' || s.userTouched || s.busy || !(s.f.kind === 'date' || s.f.kind === 'datetime')) return;
          if (verify(s.f)) return;
          if ((s.autoFixes || 0) >= 3) { s.status = 'check'; render(); return; }
          s.autoFixes = (s.autoFixes || 0) + 1; s.status = 'fixing'; s.busy = true; render();
          tryFill(s.f, s.autoFixes % DATE_STRATEGIES.length);
          setTimeout(() => { s.busy = false; s.status = verify(s.f) ? 'ok' : 'fixing'; render(); }, 900);
        });
      }, 1500);
    }
    function startWhenReady(){
      if (!document.body) { setTimeout(startWhenReady, 200); return; }
      watchUser();
      render();
      setTimeout(loop, 800);
    }
    startWhenReady();
  }
  }

const CTK_DUP = { DAYS: 30, MAX_BLOCKS: 12, NO_DATE_BLOCKS: 7, CACHE_MIN: 15, KEY: 'sixx_toolkit_calendar_v1', LOCK: 'sixx_toolkit_calendar_lock' };

const CTK_DUP_LEAD_HREF = /\/Lead(?:\.aspx)?\/?\?(?:[^#]*&)?(?:L|LeadID)=(\d+)/i;

const CTK_DUP_NOT_NAME  = /^(comments?|lead disposition|disposition|history|notes?|edit|view|open|details?|confirmed|unconfirmed|demo no sale|no demo|sale|cancell?ed(?: sale)?|see .*)$/i;

const CTK_DUP_RIDE = /ride\s*-?\s*along/i;

let ctkDupRanFor = '', ctkDupBusy = false;

function ctkDupGet(k, d){ try { return (typeof GM_getValue === 'function') ? GM_getValue(k, d) : d; } catch(e) { return d; } }

function ctkDupSet(k, v){ try { if (typeof GM_setValue === 'function') GM_setValue(k, v); } catch(e) {} }

function ctkDupSleep(ms){ return new Promise(r => setTimeout(r, ms)); }

async function ctkDupUntil(fn, ms){ const end = Date.now() + ms; while (Date.now() < end) { try { if (fn()) return true; } catch(e) {} await ctkDupSleep(200); } return false; }

function ctkDupIsoPlus(iso, n){ const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

function ctkDupMD(iso){ const p = String(iso || '').split('-'); return p.length === 3 ? (+p[1]) + '/' + (+p[2]) : ''; }

const CTK_DUP_XMARK = 'CTKXMARK';

function ctkDupMarkX(doc){
    let n = 0;
    try {
      const FW = doc.defaultView;
      const cs = (el, p) => { try { return FW.getComputedStyle(el, p || null); } catch(e) { return null; } };
      const XCHARS = /^[xX\u2715\u2716\u2717\u2718\u00d7\u274c\u274e]$/;
      const X_NAME = /(^|[\/_\-.\s])(x|xx|x\d|cross|crossed|cancel+ed|cancel|void|voided|deleted?|removed?|(green|black|blk|grn|gr|bl|red)[_-]?x|x[_-]?(green|black|grn|blk|mark|icon|out))([\/_\-.\s]|$)/i;
      const RIDE = /ride/i;
      const smallBlock = el => { const t = (el.textContent || '').replace(/\s+/g, ' ').trim(); return t.length > 0 && t.length <= 400; };
      const blockOf = el => { let b = el; for (let k = 0; k < 4 && b && b.parentElement && !smallBlock(b); k++) b = b.parentElement; return b && smallBlock(b) ? b : el.parentElement; };
      const mark = blk => {
        if (!blk || blk.getAttribute('data-ctk-x')) return;
        blk.setAttribute('data-ctk-x', '1');
        const m = doc.createElement('span'); m.setAttribute('data-ctk-xm', '1'); m.style.cssText = 'font-size:1px;opacity:0;';
        m.textContent = CTK_DUP_XMARK + ' ';
        blk.insertBefore(m, blk.firstChild);
        n++;
      };
      // 1) the big see-through X: a background picture on the block (or its ::before / ::after)
      doc.querySelectorAll('div, td, span, table, p, li, font, a, center').forEach(el => {
        if (el.getAttribute('data-ctk-x') || !smallBlock(el)) return;
        for (const p of [null, '::before', '::after']) {
          const s = cs(el, p); if (!s) continue;
          const bg = String(s.backgroundImage || '');
          if (/url\(/i.test(bg) && !RIDE.test(bg)) { mark(el); return; }
        }
      });
      // 2) a picture of an X inside / over the block
      doc.querySelectorAll('img, input[type=image]').forEach(img => {
        const name = [img.getAttribute('src'), img.getAttribute('alt'), img.getAttribute('title')].filter(Boolean).join(' ');
        if (RIDE.test(name) || img.getAttribute('data-ctk-ra')) return;
        const big = Math.max(img.offsetWidth || 0, img.width || 0, img.naturalWidth || 0) >= 30;
        if (X_NAME.test(name) || big) mark(blockOf(img));
      });
      // 3) an X character or an X icon class/tooltip
      doc.querySelectorAll('span, font, b, i, strong, div, em, label, svg').forEach(el => {
        if (el.getAttribute('data-ctk-xm')) return;
        const own = Array.from(el.childNodes).filter(c => c.nodeType === 3).map(c => c.nodeValue).join('').trim();
        const tip = (el.getAttribute('title') || '') + ' ' + (typeof el.className === 'string' ? el.className : '');
        let hit = (own && XCHARS.test(own) && el.children.length === 0) ||
                  (/\b(x|cross|cancel+ed|void|deleted)\b/i.test(tip) && (el.textContent || '').trim().length <= 2);
        if (!hit) for (const p of ['::before', '::after']) {
          const s = cs(el, p); const c = s ? String(s.content || '').replace(/["']/g, '').trim() : '';
          if (c && XCHARS.test(c)) { hit = true; break; }
        }
        if (hit) mark(blockOf(el));
      });
    } catch(e) { console.warn('[CTK] X-mark scan error:', e); }
    return n;
  }

function ctkDupIdsOn(doc){
    const all = [];
    doc.querySelectorAll('a[href]').forEach(a => {
      const m = a.href.match(CTK_DUP_LEAD_HREF); if (!m) return;
      const t = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || !/[a-z]/i.test(t) || CTK_DUP_NOT_NAME.test(t)) return;
      all.push({ a, id: m[1] });
    });
    const names = new Set(all.map(x => x.a)), out = {};
    all.forEach(x => {
      let txt = '';
      try {
        const tw = doc.createTreeWalker(doc.body, 4); tw.currentNode = x.a; let n;
        while ((n = tw.nextNode()) && txt.length < 260) {
          if (x.a.contains(n)) continue;
          const pa = n.parentElement && n.parentElement.closest('a');
          if (pa && names.has(pa)) break;
          if (n.nodeValue.indexOf(CTK_DUP_XMARK) >= 0) break;            // next block is an X'd one
          txt += ' ' + n.nodeValue;
        }
      } catch(e) {}
      if (x.a.closest('[data-ctk-x]')) return;                           // this block has an X over it
      let pre = '';
      try { let p = x.a.previousSibling, k = 0; while (p && k < 3 && pre.length < 40) { pre = (p.textContent || '') + pre; p = p.previousSibling; k++; } } catch(e) {}
      if (!CTK_DUP_RIDE.test(txt) && txt.indexOf(CTK_DUP_XMARK) < 0 && pre.indexOf(CTK_DUP_XMARK) < 0) out[x.id] = (out[x.id] || 0) + 1;
    });
    return out;
  }

function ctkDupCount(entry, leadName, leadId){
    const tok = nameTokens(leadName), hits = [];
    let byId = 0, xed = 0;
    (entry.blocks || []).forEach(b => {
      if (leadId) byId += (b.ids && b.ids[leadId]) || 0;
      if (!tok.length) return;
      const lines = b.lines || [];
      for (let i = 0; i < lines.length; i++) {
        if (!isLeadLine(lines[i], tok)) continue;
        const win = [];
        let times = 0;
        for (let j = i + 1; j < lines.length && win.length < 10; j++) {
          if (isLeadLine(lines[j], tok)) break;
          if (lines[j].indexOf(CTK_DUP_XMARK) >= 0) break;                 // an X'd block starts here (the mark is always at a block's start)
          const isTime = CAL_TIME_RE.test(lines[j]) || (/\b\d{1,2}:\d{2}\s*[AaPp]\.?[Mm]\b/.test(lines[j]) && lines[j].length <= 25 && !CAL_SETDATE_RE.test(lines[j]));
          if (isTime && ++times > 1) break;                       // next customer's block started
          win.push(lines[j]);
          if (/^@/.test(lines[j])) break;
        }
        const tl = win.find(l => CAL_TIME_RE.test(l) || (/\b\d{1,2}:\d{2}\s*[AaPp]\.?[Mm]\b/.test(l) && l.length <= 25 && !CAL_SETDATE_RE.test(l)));
        if (!tl) continue;
        if (win.slice(0, 6).some(l => CTK_DUP_RIDE.test(l))) continue;          // ridealong block
        const xAbove = i > 0 && lines[i - 1].indexOf(CTK_DUP_XMARK) >= 0 && lines[i - 1].replace(new RegExp(CTK_DUP_XMARK, 'g'), '').trim().length <= 3;
        if (lines[i].indexOf(CTK_DUP_XMARK) >= 0 || xAbove) { xed++; continue; }   // X'd block
        hits.push({ time: normTime(tl), week: b.dates && b.dates.length ? ctkDupMD(b.dates[0]) + '\u2013' + ctkDupMD(b.dates[b.dates.length - 1]) : '' });
      }
    });
    return { count: Math.max(hits.length, byId), hits, byId, xed };
  }

async function ctkDupScan(code, terrVal, onBlock){
    let frame = null, loads = 0, lastLoad = 0, acted = 0, origS = '', origT = '';
    const W = () => { try { return frame.contentWindow; } catch(e) { return null; } };
    const D = () => { try { return frame.contentDocument; } catch(e) { return null; } };
    const cmb = id => { try { const w = W(); return w && w.$find ? w.$find('ctl00_MainContentRoot_' + id) : null; } catch(e) { return null; } };
    const updating = () => { try { const P = W().Sys.WebForms.PageRequestManager; return !!(P && P.getInstance().get_isInAsyncPostBack()); } catch(e) { return false; } };
    const settled = () => { const d = D(); return !!(loads && d && d.body && d.readyState === 'complete' && Date.now() - lastLoad > 700 && Date.now() - acted > 800 && !updating()); };
    const val = id => { const c = cmb(id); return c ? String(c.get_value()) : ''; };
    const pick = async (id, v) => { const c = cmb(id), it = c && c.findItemByValue(v); if (!it) return false; acted = Date.now(); it.select();
                                    return ctkDupUntil(() => settled() && val(id) === v, 20000); };
    const blockKey = d => { const vd = calViewDates(d).sort(); return vd.length ? vd.join() : 'x' + (d.body.textContent || '').length; };
    const out = {};
    try {
      frame = document.createElement('iframe');
      frame.id = 'ctk-dup-frame';
      frame.name = 'ctk-cal-frame';                                              // the toolkit doesn't start inside this frame
      frame.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-forms');
      frame.style.cssText = 'position:fixed;left:-12000px;top:0;width:1400px;height:900px;opacity:0;pointer-events:none;border:0;';
      frame.onload = () => { loads++; lastLoad = Date.now(); };
      frame.src = CALENDAR_URL + '#ctk-dup';
      document.body.appendChild(frame);
      if (!(await ctkDupUntil(() => settled() && cmb('radcmbStores'), 45000))) throw new Error('calendar took too long to load');
      origS = val('radcmbStores'); origT = val('radcmbTerritories');
      if (origS !== code && !(await pick('radcmbStores', code))) throw new Error('couldn\u2019t switch the calendar to store ' + code);

      const T = cmb('radcmbTerritories');
      const terrs = T ? T.get_items().toArray().map(i => String(i.get_value())).filter(v => v && v !== '0') : [];
      const targets = !terrs.length ? [''] : (terrVal && terrs.includes(String(terrVal))) ? [String(terrVal)] : terrs;
      const today = todayISO(), limit = ctkDupIsoPlus(today, CTK_DUP.DAYS);

      for (const t of targets) {
        if (t && val('radcmbTerritories') !== t && !(await pick('radcmbTerritories', t))) continue;
        // start on the block that has today in it
        const vd0 = calViewDates(D());
        if (vd0.length && !vd0.includes(today)) {
          const k = blockKey(D()), cur = Array.from(D().querySelectorAll('a, input[type=submit], button')).find(x => /current\s*block/i.test(x.textContent || x.value || ''));
          if (cur) { acted = Date.now(); cur.click(); await ctkDupUntil(() => settled() && blockKey(D()) !== k, 20000); }
        }
        const entry = { at: Date.now(), code, terr: t, blocks: [], through: '' }, seen = new Set();
        while (entry.blocks.length < CTK_DUP.MAX_BLOCKS) {
          const d = D(), k = blockKey(d);
          if (seen.has(k)) break;
          seen.add(k);
          try { markRideAlongs(d); } catch(e) {}
          const xmarks = ctkDupMarkX(d);
          const dates = calViewDates(d).sort();
          const lines = String(d.body.innerText || '').split(/\r?\n/).map(s => s.replace(/\u00a0/g, ' ').trim()).filter(Boolean);
          entry.blocks.push({ dates, lines, ids: ctkDupIdsOn(d), xmarks });
          if (dates.length) entry.through = dates[dates.length - 1];
          try { onBlock && onBlock(entry); } catch(e) {}
          if (dates.length ? entry.through >= limit : entry.blocks.length >= CTK_DUP.NO_DATE_BLOCKS) break;
          if (!clickCalendarNav(d, 'next')) break;
          acted = Date.now();
          if (!(await ctkDupUntil(() => settled() && blockKey(D()) !== k, 30000))) break;
        }
        out[code + '|' + t] = entry;
        // put the calendar back on the current block
        const cur = Array.from(D().querySelectorAll('a, input[type=submit], button')).find(x => /current\s*block/i.test(x.textContent || x.value || ''));
        if (cur && entry.blocks.length > 1) { const k = blockKey(D()); acted = Date.now(); cur.click(); await ctkDupUntil(() => settled() && blockKey(D()) !== k, 20000); }
      }
    } finally {
      try {                                                                     // never leave the store / territory switched
        if (origS && val('radcmbStores') !== origS) await pick('radcmbStores', origS);
        if (origT && origT !== '0' && val('radcmbTerritories') !== origT) await pick('radcmbTerritories', origT);
      } catch(e) {}
      try { frame && frame.remove(); } catch(e) {}
    }
    return out;
  }

let CTK_DUP_STATE = null;

function ctkDupGlitchState(leadId, info, entry, partial){
    const where = info.hits.length ? info.hits.map(h => h.time + (h.week ? ' (' + h.week + ')' : '')).join(' \u2022 ') : 'same Lead ID listed ' + info.count + '\u00d7';
    return { leadId, kind: info.byId>1?'glitch':'review', text: '\u26a0 CHECK \u2014 POSSIBLE GLITCH: this lead is on the calendar ' + info.count + '\u00d7' + (partial ? '' : ' in the next ' + CTK_DUP.DAYS + ' days'),
             sub: where + (partial ? ' \u2014 still checking later blocks' : ' \u2014 checked ' + new Date(entry.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })) };
  }

async function ctkDupLeadCheck(storeName, leadId, leadName, terr, mode){
    mode = mode || 'full';
    try {
      const code = ctkOp().CODES[storeName];
      if (!code || !leadName) { if (mode === 'full') console.warn('[CTK] Duplicate check skipped:', { storeName, leadId, leadName }); return; }
      if (ctkDupLeadCheck['ran_' + mode] === leadId + '|' + leadName) return;
      ctkDupLeadCheck['ran_' + mode] = leadId + '|' + leadName;
      terr = terr || (leadId ? ctkDupGet('ctk_lead_terr_' + leadId, '') : '') || '';
      const lookup = maxMin => {
        const all = ctkDupGet(CTK_DUP.KEY, {}) || {};
        const keys = Object.keys(all).filter(k => k.split('|')[0] === code && all[k] && Date.now() - all[k].at < maxMin * 60000 && (!terr || k === code + '|' + terr || k === code + '|'));
        return keys.length ? keys.map(k => all[k]) : null;
      };
      const evaluate = entries => entries.map(e => ({ e, info: ctkDupCount(e, leadName, leadId) })).sort((a, b) => b.info.count - a.info.count)[0];
      const stillHere = () => { try { return !currentLeadId() || currentLeadId() === leadId; } catch(e) { return true; } };
      const show = (best, partial) => {
        if (!stillHere()) return;
        try { window.CTK_DUP_DEBUG = { leadName, leadId, store: code, territory: best.e.terr, through: best.e.through, blocks: best.e.blocks.length,
                                      found: best.info, firstBlockSample: ((best.e.blocks[0] || {}).lines || []).slice(0, 60) }; } catch(e) {}
        if (best.info.count > 1) ctkDupSetState(ctkDupGlitchState(leadId, best.info, best.e, partial));
        else if (!partial && !(CTK_DUP_STATE && CTK_DUP_STATE.kind === 'glitch' && CTK_DUP_STATE.leadId === leadId))
          ctkDupSetState({ leadId, kind: 'clear', text: 'No repeat seen in scanned calendar blocks · through ' + ctkDupMD(best.e.through) + (best.e.through < ctkDupIsoPlus(todayISO(), CTK_DUP.DAYS) ? ' · incomplete coverage' : '') }, 5000);
      };

      if (mode === 'quick') {
        const saved = lookup(60);
        if (saved) { const best = evaluate(saved); if (best.info.count > 1) show(best, false); }
        return;
      }

      let entries = lookup(CTK_DUP.CACHE_MIN);
      if (entries) { show(evaluate(entries), false); return; }
      if (!(CTK_DUP_STATE && CTK_DUP_STATE.kind === 'glitch' && CTK_DUP_STATE.leadId === leadId))
        ctkDupSetState({ leadId, kind: 'checking', text: '\ud83d\udd0e Checking the calendar for duplicates of this lead\u2026' });

      const lock = ctkDupGet(CTK_DUP.LOCK, null);
      if (lock && Date.now() - lock.at < 180000) { await ctkDupUntil(() => !!lookup(CTK_DUP.CACHE_MIN), 180000); entries = lookup(CTK_DUP.CACHE_MIN); }
      if (!entries) {
        if (ctkDupBusy) return;
        ctkDupBusy = true;
        ctkDupSet(CTK_DUP.LOCK, { at: Date.now(), code });
        try {
          // flag it as soon as the second copy is seen, without waiting for the rest of the blocks
          const got = await ctkDupScan(code, terr, entry => { const info = ctkDupCount(entry, leadName, leadId); if (info.count > 1) show({ e: entry, info }, true); });
          const all = ctkDupGet(CTK_DUP.KEY, {}) || {};
          Object.keys(all).forEach(k => { if (!all[k] || Date.now() - all[k].at > 3600000) delete all[k]; });
          Object.assign(all, got);
          ctkDupSet(CTK_DUP.KEY, all);
        } catch(err) {
          console.warn('[CTK] Duplicate check error:', err);
          if (stillHere() && !(CTK_DUP_STATE && CTK_DUP_STATE.kind === 'glitch')) ctkDupSetState({ leadId, kind: 'error', text: 'Duplicate check couldn\u2019t read the calendar: ' + (err.message || err) }, 10000);
          return;
        } finally { ctkDupBusy = false; ctkDupSet(CTK_DUP.LOCK, null); }
        entries = lookup(CTK_DUP.CACHE_MIN);
      }
      if (!entries) { ctkDupSetState(null); console.warn('[CTK] Duplicate check: calendar not read for store ' + code); return; }
      const best = evaluate(entries);
      console.log('[CTK] Duplicate check:', leadName, '#' + leadId, '| store', code, '| territory', best.e.terr || '(one)', '| through', best.e.through, '|', best.info);
      show(best, false);
    } catch(e) { console.warn('[CTK] Duplicate check error:', e); }
  }
return {handlers:{showPullUpForm,showOBForm,showCancelSaveForm,showCancelledLeadForm,showApptResultChangeForm,showRepToResultForm,showBadLeadsForm,showGlitchLeadsForm,showApptCreditForm,showOOTForm},helper:ctkMondayFormHelper,check:ctkDupLeadCheck,store:leadStore,count:ctkDupCount,ids:ctkDupIdsOn,markX:ctkDupMarkX,openForm};
}
  // END TOOLKIT FORMS AND CALENDAR
  function preservationCheck(current){
    const line=clean(current.cityLine),region=clean(current.region);
    if(/^Savannah\s*,?\s+(?:GA|Georgia)\b/i.test(line))return {kind:'sav',title:'Savannah historic check',message:'Check local and National Register district boundaries.',url:'https://www.sagis.org/?page=SAGIS-Viewer-1_6',guidance:'Review any historic or boundary warning with a leader before confirming. A map result does not establish project eligibility.',source:'https://gist.github.com/ConfirmationMGR/44649451ce5d130294955068059036d5'};
    const sf=/^San\s+Francisco(?:\s*,?\s+CA|\s*,\s*California)\b/i.test(line);
    if(sf)return {kind:'sf',title:'SF classification check',message:'Check every San Francisco city property in PIM before confirming.',url:'https://sfplanninggis.org/pim/?search='+encodeURIComponent(current.street)+'&tab=Historic%20Preservation',guidance:'Class A: use SF Class A - Follow Up first. Ask original vs replaced vinyl/aluminum and street visibility. Record class, material and visibility in Yellow Box. Do not remove a Class A lead without asking about the windows. Unclear original/non-visible cases need leader review.',source:'https://confirmdailycalender.netlify.app/sf-class-a-properties'};
    const city=line.match(/^(Bronx|Manhattan|New York(?: City)?|Queens|Brooklyn)(?:\s*,?\s+NY|\s*,\s*New York)\b/i)?.[1]?.toLowerCase();
    if(!city)return null;
    const nj=/\b(?:NJ|New Jersey)\b/i.test(region),li=/\b(?:LI|Long Island)\b/i.test(region);
    const applicable=nj&&!li?['bronx','manhattan','new york','new york city'].includes(city):li&&!nj?['queens','brooklyn','bronx'].includes(city):true;
    const market=nj&&!li?'NJ':li&&!nj?'LI':'Confirm assigned region';
    return {kind:'ny',title:'NY historic check · '+market,message:applicable?'Check individual-landmark and historic-district status before confirming.':'City/assigned region differs from saved wiki scope. Verify the assigned market with a leader.',url:'https://experience.arcgis.com/experience/fa1bcaad31374a88839da3f0166e640a/page/Page',guidance:market==='NJ'?'Saved NJ wiki: if historic, discuss no street-facing replacement and no all-wood product; document agreement. Historic-district previous-sale exception requires verifying history and scope.':market==='LI'?'Saved LI wiki: historic/landmark properties need customer contact and Andersen referral. Previous sale: ask a coach first. Follow the wiki contact, disposition and quarantine process.':'Bronx may belong to NJ or LI. Check the assigned sales region before applying policy. Do not infer regional policy from postal code.',source:'https://confirmdailycalender.netlify.app/confirm-wiki'};
  }
  // BEGIN COMPANY HISTORIC ENGINE
  // Adapted from ConfirmationMGR Historic Check 2.1; original authorship retained.
  // https://gist.github.com/ConfirmationMGR/44649451ce5d130294955068059036d5
  function createCompanyHistoricEngine(){
  // ---------- Sources ----------
  // SF:  SF Planning "Historic Resources" by parcel (same category as the Property Information Map)
  // NYC: City Planning GeoSearch (address -> point + BBL), LPC map layers (historic districts,
  //      individual landmarks, scenic landmarks), plus PLUTO / LPC tax-lot records
  // DataSF moved from data.sfgov.org to data.sf.gov in 2026; the old host only redirects.
  const SF_HOSTS = ['https://data.sf.gov', 'https://data.sfgov.org'];
  const SF_DATASET = '3tsw-4idn';
  const CENSUS_GEO = 'https://geocoding.geo.census.gov/geocoder/locations/onelineaddress';
  // NYC Landmarks Preservation Commission map — the script reads its layers straight from this map
  const LPC_EXPERIENCE = 'fa1bcaad31374a88839da3f0166e640a';
  const LPC_MAP_URL = 'https://experience.arcgis.com/experience/fa1bcaad31374a88839da3f0166e640a/page/Page';
  const AGOL_ITEMS = 'https://www.arcgis.com/sharing/rest/content/items/';
  // Savannah: SAGIS historic layers (same data as the SAGIS Viewer)
  const SAV_MAP = 'https://pub.sagis.org/arcgis/rest/services/OpenData/Historic/MapServer';
  const SAGIS_VIEWER = 'https://www.sagis.org/?page=SAGIS-Viewer-1_6';
  const NYC_GEO = 'https://geosearch.planninglabs.nyc/v2/search';
  const NYC_PLUTO = 'https://data.cityofnewyork.us/resource/64uk-42ks.json';
  const NYC_LPC = 'https://data.cityofnewyork.us/resource/buis-pvji.json';

  const clean = s => String(s == null ? '' : s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const esc = s => clean(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- HTTP ----------
  // Tries Tampermonkey's request first; if that's blocked (extension site access, @connect,
  // a work firewall on the extension, etc.) it retries as a normal browser request.
  const hostOf = u => { try { return new URL(u).host; } catch (e) { return 'the data site'; } };
  function gmJSON(url) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest !== 'function') return reject(Object.assign(new Error('Tampermonkey request unavailable'), { net: true }));
      GM_xmlhttpRequest({
        method: 'GET', url, timeout: 15000,
        headers: { Accept: 'application/json' },
        onload: r => {
          if (r.status === 0) return reject(Object.assign(new Error('Blocked'), { net: true }));
          if (r.status < 200 || r.status >= 300) return reject(new Error(`HTTP ${r.status} from ${hostOf(url)}`));
          try { resolve(JSON.parse(r.responseText)); } catch (e) { reject(new Error(`Unreadable reply from ${hostOf(r.finalUrl || url)}`)); }
        },
        onerror: r => reject(Object.assign(new Error(clean(r && r.error) || 'Network error'), { net: true })),
        ontimeout: () => reject(Object.assign(new Error('Timed out'), { net: true })),
      });
    });
  }
  async function fetchJSON(url) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const t = ctl && setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(url, { headers: { Accept: 'application/json' }, credentials: 'omit', signal: ctl && ctl.signal });
      if (!r.ok) throw new Error(`HTTP ${r.status} from ${hostOf(url)}`);
      return await r.json();
    } finally { if (t) clearTimeout(t); }
  }
  async function getJSON(url) {
    const endpoint=new URL(url);
    if(endpoint.protocol!=='https:'||!(/(^|\.)arcgis\.com$/.test(endpoint.hostname)||['data.sf.gov','data.sfgov.org','data.cityofnewyork.us','geosearch.planninglabs.nyc','geocoding.geo.census.gov','pub.sagis.org'].includes(endpoint.hostname)))throw Error('Unexpected historic data host');
    try {
      return await gmJSON(url);
    } catch (e) {
      if (!e.net) throw e;
      try { return await fetchJSON(url); }
      catch (e2) {
        const why = /HTTP \d/.test(e2.message) ? e2.message : `${hostOf(url)} couldn't be reached (${e.message})`;
        console.warn('[Historic check]', url, e, e2);
        throw new Error(why);
      }
    }
  }
  const qs = o => Object.entries(o).map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v)).join('&');

  // ---------- Which market is this lead in? ----------
  const OTHER_STATE_RE = /\b(NJ|CT|PA|GA|TN|OH|IN|KY|NEW JERSEY|CONNECTICUT|PENNSYLVANIA|GEORGIA|TENNESSEE|OHIO|INDIANA|ONTARIO|ON)\b/;
  function detectMarket(csz) {
    const s = clean(csz).toUpperCase().replace(/\./g, '');
    const zip = (s.match(/\b(\d{5})(?:-\d{4})?\b/) || [])[1] || '';
    // Savannah, GA
    if (/\bSAVANNAH\b/.test(s) && !/\b(NY|CA|NEW YORK|CALIFORNIA)\b/.test(s)) return { market: 'SAV', label: 'Savannah', zip };
    if (/\b(GA|GEORGIA)\b/.test(s) && /^314(0\d|1\d)$/.test(zip)) return { market: 'SAV', label: 'Savannah', zip };
    // San Francisco
    if (/\bSAN FRANCISCO\b/.test(s) && !OTHER_STATE_RE.test(s)) return { market: 'SF', zip };
    if (/^941[0-8]\d$/.test(zip) && /\b(CA|CALIFORNIA)\b/.test(s)) return { market: 'SF', zip };
    // NYC by zip: 104xx = Bronx, 100xx-102xx = Manhattan (these zips only exist in NY)
    if (/^104\d\d$/.test(zip)) return { market: 'NYC', borough: 'Bronx', zip };
    if (/^10[0-2]\d\d$/.test(zip)) return { market: 'NYC', borough: 'Manhattan', zip };
    if (/^112\d\d$/.test(zip)) return { market: 'NYC', borough: 'Brooklyn', zip };
    if (OTHER_STATE_RE.test(s.replace(/\bNEW YORK\b/g, ''))) return null;
    // NYC by city name (state spelled out, missing, or zip missing)
    if (/\bBRONX\b/.test(s)) return { market: 'NYC', borough: 'Bronx', zip };
    if (/\bBROOKLYN\b/.test(s)) return { market: 'NYC', borough: 'Brooklyn', zip };
    if (/\bMANHATTAN\b/.test(s)) return { market: 'NYC', borough: 'Manhattan', zip };
    if (/\b(NEW YORK|NYC)\b/.test(s) && !zip) return { market: 'NYC', borough: 'Manhattan', zip };
    return null;
  }

  // ---------- Read the lead's address from the page ----------
  function isVisible(el) {
    if (!el) return false;
    if (el.offsetWidth || el.offsetHeight) return true;
    return !!(el.getClientRects && el.getClientRects().length);
  }
  function firstVisibleText(selectors) {
    for (const sel of selectors) {
      let els = [];
      try { els = document.querySelectorAll(sel); } catch (e) { continue; }
      for (const el of els) {
        if (!isVisible(el)) continue;
        const t = clean(el.innerText || el.textContent);
        if (t.length > 3) return t;
      }
    }
    return '';
  }
  const TARGET_CITY_RE = /\b(SAN FRANCISCO|BRONX|BROOKLYN|NEW YORK|MANHATTAN|NYC|SAVANNAH)\b/i;
  const STREET_RE = /^\d{1,6}(?:-\d{1,4})?[A-Za-z]?\s+\S.{2,}$/;
  const UNIT_RE = /^(APT|APARTMENT|UNIT|STE|SUITE|FL|FLOOR|#|BLDG|RM|PH)\b/i;
  const CITY_SPLIT_RE = /^(.*?\d.*?)[,\s]+((?:SAN FRANCISCO|BRONX|BROOKLYN|NEW YORK|MANHATTAN|NYC|SAVANNAH)\b.*)$/i;

  function splitCombined(line) {
    // "123 Main St, San Francisco, CA 94110"  /  "235 W 102nd St Apt 4 New York NY 10025"
    const t = clean(line);
    let m = t.match(/^(.+?),\s*([A-Za-z .'-]+,?\s+(?:[A-Za-z]{2}|New York|California)\s*,?\s*\d{5}(?:-\d{4})?)$/i);
    if (m && STREET_RE.test(clean(m[1]))) return { street: clean(m[1]), csz: clean(m[2]) };
    m = t.match(CITY_SPLIT_RE);
    if (m && STREET_RE.test(clean(m[1]))) return { street: clean(m[1].replace(/,\s*$/, '')), csz: clean(m[2]) };
    return null;
  }
  function firstVisibleEl(selectors) {
    for (const sel of selectors) {
      let els = [];
      try { els = document.querySelectorAll(sel); } catch (e) { continue; }
      for (const el of els) if (isVisible(el) && clean(el.innerText || el.textContent).length > 3) return el;
    }
    return null;
  }
  const textOf = el => String((el && (el.innerText || el.textContent)) || '');

  function readLeadAddress() {
    const streetEl = firstVisibleEl(['.lead-attribute.address', '[data-address]', '#leadaddress', '.leadaddress', '.lead-detail-address', '.lead-info-address']);
    const cszEl = firstVisibleEl(['.lead-attribute.city-state-zip', '[data-city-state-zip]', '#leadcitystatezip', '.leadcitystatezip', '.lead-detail-city', '.lead-info-city']);
    let street = clean(textOf(streetEl));
    let csz = clean(textOf(cszEl));
    if (street) {
      const c = splitCombined(street);
      if (c && (!csz || TARGET_CITY_RE.test(c.csz))) return c;
      // City / state / zip can be split across elements: read the rest of the address block
      if (!/\d{5}/.test(csz)) {
        const block = streetEl.parentElement && streetEl.parentElement.parentElement;
        for (const box of [streetEl.parentElement, block]) {
          if (!box) continue;
          const lines = textOf(box).split(/\r?\n/).map(clean).filter(Boolean);
          const i = lines.findIndex(l => l.includes(street));
          const tail = lines.slice(i + 1, i + 4).filter(l => !UNIT_RE.test(l)).join(' ');
          if (/\d{5}|\b(NY|CA|GA|New York|Georgia)\b/i.test(tail)) { csz = clean(csz + ' ' + tail); break; }
        }
      }
      if (csz) return { street, csz };
    }

    // Fallback: scan the visible page text for one of our cities / zips
    const lines = textOf(document.body).split(/\r?\n/).map(clean).filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const ours = TARGET_CITY_RE.test(ln) || /\b(10[0-2]\d\d|104\d\d|112\d\d|941[0-8]\d|314[01]\d)\b/.test(ln);
      if (!ours) continue;
      const c = splitCombined(ln);
      if (c) return c;
      if (!detectMarket(ln)) continue;
      for (let j = i - 1; j >= Math.max(0, i - 3); j--) {   // street may be 1-3 lines up (unit lines in between)
        if (STREET_RE.test(lines[j]) && !/\d{5}/.test(lines[j])) return { street: lines[j], csz: ln };
        if (!UNIT_RE.test(lines[j])) break;
      }
    }
    return null;
  }

  // ---------- Street parsing ----------
  const TYPES = {
    ST: 'ST', STREET: 'ST', AVE: 'AVE', AV: 'AVE', AVENUE: 'AVE', BLVD: 'BLVD', BOULEVARD: 'BLVD',
    DR: 'DR', DRIVE: 'DR', WAY: 'WAY', CT: 'CT', COURT: 'CT', PL: 'PL', PLACE: 'PL', TER: 'TER',
    TERRACE: 'TER', LN: 'LN', LANE: 'LN', RD: 'RD', ROAD: 'RD', HWY: 'HWY', ALY: 'ALY', ALLEY: 'ALY',
    CIR: 'CIR', CIRCLE: 'CIR', PLZ: 'PLZ', PLAZA: 'PLZ', PARK: 'PARK', WALK: 'WALK', STWY: 'STWY'
  };
  function ordinal(n) {
    const v = n % 100;
    if (v >= 11 && v <= 13) return n + 'TH';
    return n + ({ 1: 'ST', 2: 'ND', 3: 'RD' }[n % 10] || 'TH');
  }
  function parseStreet(line) {
    let s = clean(line).toUpperCase()
      .replace(/[.,]/g, ' ')
      .replace(/\s+(APT|UNIT|STE|SUITE|FL|FLOOR|RM|BLDG|#)\s*\S*.*$/, '')
      .replace(/#\s*\S+$/, '')
      .replace(/\s+/g, ' ').trim();
    const m = s.match(/^(\d+)(?:-\d+)?[A-Z]?\s+(.+)$/);
    if (!m) return null;
    const num = parseInt(m[1], 10);
    const parts = m[2].split(' ');
    let type = '';
    if (parts.length > 1 && TYPES[parts[parts.length - 1]]) type = TYPES[parts.pop()];
    let name = parts.join(' ');
    if (/^\d+$/.test(name)) name = ordinal(parseInt(name, 10));
    return { num, name, type };
  }
  function nameVariants(name) {
    const out = [name];
    const m = name.match(/^(\d)(ST|ND|RD|TH)$/);
    if (m) out.push('0' + name);               // 3RD -> 03RD
    const m2 = name.match(/^0(\d)(ST|ND|RD|TH)$/);
    if (m2) out.push(name.slice(1));          // 03RD -> 3RD
    return out;
  }

  // ---------- San Francisco ----------
  // The PIM adds ", SAN FRANCISCO, CA" itself and doesn't decode commas, so send the street only.
  function pimLink(street) {
    const st = clean(street)
      .replace(/[,\s]+(APT|APARTMENT|UNIT|STE|SUITE|FL|FLOOR|RM|PH|BLDG)\b.*$/i, '')
      .replace(/\s*#\s*\S+.*$/, '')
      .replace(/[,.]/g, ' ')
      .replace(/\s+/g, ' ').trim().toUpperCase();
    return 'https://sfplanninggis.org/pim/?search=' + encodeURIComponent(st);
  }
  const SF_LABEL = {
    'A*': { cls: 'hist', title: 'Class A* — Historic', note: 'Landmark or in a designated historic district (Article 10/11).' },
    'A': { cls: 'hist', title: 'Class A — Historic', note: 'Known historic resource.' },
    'B': { cls: 'info', title: 'Class B', note: 'Not a known historic resource. The building is 45+ years old.' },
    'C': { cls: 'ok', title: 'Class C — Not historic', note: 'No historic resource present.' },
  };
  const SF_RANK = ['A*', 'A', 'B', 'C'];

  async function sfQuery(params) {
    let last;
    for (const h of SF_HOSTS) {
      try { return await getJSON(`${h}/resource/${SF_DATASET}.json?` + qs(params)); }
      catch (e) { last = e; if (/HTTP 4\d\d/.test(e.message)) throw e; }   // bad query: same on both hosts
    }
    throw last;
  }
  // Field names have changed between versions of the dataset, so read them flexibly
  function codeOf(r) {
    for (const k of ['ceqacode', 'ceqa_code', 'ceqa', 'historic_resource_status', 'hist_status', 'status_code', 'category']) {
      if (r[k] != null && /^(A\*?|B|C)$/i.test(clean(r[k]))) return clean(r[k]).toUpperCase();
    }
    const k = Object.keys(r).find(k => /ceqa|hist|status|cat|code/i.test(k) && /^(A\*?|B|C)$/i.test(clean(r[k])));
    return k ? clean(r[k]).toUpperCase() : '';
  }
  const apnOf = r => clean(r.apn || r.blklot || r.mapblklot || r.parcel_number || r.parcel || '');

  // Read a parcel row's address range, whatever the columns are called this year
  function rowAddr(r) {
    const keys = Object.keys(r);
    const k = re => keys.find(x => re.test(x));
    const lo = k(/^lowstnum$|^(low|from|lo|start)_?(st_?)?(num|no|number)$/i);
    const hi = k(/^highstnum$|^(high|to|hi|end)_?(st_?)?(num|no|number)$/i);
    const nm = k(/^stname$|^(st|street)_?name$/i);
    const ty = k(/^sttype$|^(st|street)_?(type|suffix)$/i);
    if (lo && nm) {
      const l = parseFloat(r[lo]), h = parseFloat(r[hi] != null ? r[hi] : r[lo]);
      if (!isNaN(l)) return { lo: l, hi: isNaN(h) ? l : h, name: clean(r[nm]).toUpperCase(), type: ty ? clean(r[ty]).toUpperCase() : '' };
    }
    const ak = k(/^(address|addr|from_address|full_address|situs)/i);
    if (ak && typeof r[ak] === 'string') {
      const m = clean(r[ak]).toUpperCase().match(/^(\d+)(?:\s*-\s*(\d+))?\s+(.+?)(?:\s+(ST|AVE|AV|BLVD|DR|WAY|CT|PL|TER|LN|RD|ALY|CIR|PLZ|HWY))?$/);
      if (m) return { lo: +m[1], hi: +(m[2] || m[1]), name: m[3], type: m[4] ? (TYPES[m[4]] || m[4]) : '' };
    }
    return null;
  }
  function rowMatches(r, p) {
    const a = rowAddr(r);
    if (!a) return false;
    const names = nameVariants(p.name);
    const nameOk = names.some(n => a.name === n || a.name.startsWith(n + ' '));
    if (!nameOk || p.num < Math.min(a.lo, a.hi) || p.num > Math.max(a.lo, a.hi)) return false;
    // odd and even numbers are on opposite sides of the street
    if (Number.isInteger(a.lo) && Number.isInteger(a.hi) && a.lo % 2 === a.hi % 2 && p.num % 2 !== a.lo % 2) return false;
    return true;
  }
  function preferType(rows, p) {
    if (!p.type) return rows;
    const typed = rows.filter(r => { const a = rowAddr(r); return !a || !a.type || a.type === p.type; });
    return typed.length ? typed : rows;
  }

  async function sfByStreet(p) {
    // 1) by street name, then match the house number to the parcel's number range here
    //    (works whether the number columns are stored as numbers or text)
    const nm = p.name.replace(/'/g, "''");
    const variants = nameVariants(p.name).map(n => `'${n.replace(/'/g, "''")}'`).join(',');
    try {
      const rows = await sfQuery({ $where: `upper(stname) in (${variants})`, $limit: 5000 });
      return preferType(rows.filter(r => rowMatches(r, p)), p);
    } catch (e) {
      if (!/HTTP 4\d\d/.test(e.message)) throw e;
    }
    // 2) column names changed: full-text search for the street, then match the number
    const rows = await sfQuery({ $q: nm, $limit: 5000 });
    return preferType(rows.filter(r => rowMatches(r, p)), p);
  }

  function sfGeocode(addr) {
    const zip = (clean(addr.csz).match(/\b\d{5}\b/) || [''])[0];
    return getJSON(CENSUS_GEO + '?' + qs({ address: `${addr.street}, San Francisco, CA ${zip}`.trim(), benchmark: 'Public_AR_Current', format: 'json' }))
      .then(g => ({ match: (g && g.result && g.result.addressMatches && g.result.addressMatches[0]) || null }), err => ({ err }));
  }

  // Distance (meters) from a point to a GeoJSON polygon / multipolygon; 0 if inside
  function distToGeom(geom, lng, lat) {
    if (!geom || !geom.coordinates) return Infinity;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
    const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 111320;
    let best = Infinity;
    for (const poly of polys) {
      const ring = poly[0] || [];
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
        const ax = (xi - lng) * kx, ay = (yi - lat) * ky, bx = (xj - lng) * kx, by = (yj - lat) * ky;
        const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
        const t = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
        best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
      }
      if (inside) return 0;
    }
    return best;
  }

  // Backup: find parcels around the address, then pick the one whose number range
  // includes the house number (or, failing that, the parcel the point is inside / closest to)
  let sfGeoCol = null;
  async function sfByLocation(match, p) {
    const lng = +match.coordinates.x, lat = +match.coordinates.y;
    const cols = sfGeoCol ? [sfGeoCol] : ['the_geom', 'shape', 'geometry', 'multipolygon', 'geom'];
    let rows = [];
    for (const col of cols) {
      try {
        rows = await sfQuery({ $where: `intersects(${col}, '${boxWKT(lng, lat, 40)}')`, $limit: 60 });
        sfGeoCol = col;
        break;
      } catch (e) { /* wrong column name: try the next one */ }
    }
    rows = rows.filter(codeOf);
    if (!rows.length) return { rows: [], how: 'none' };
    const byAddr = preferType(rows.filter(r => rowMatches(r, p)), p);
    if (byAddr.length) return { rows: byAddr, how: 'address' };
    const geoKey = sfGeoCol;
    const scored = rows.map(r => ({ r, d: distToGeom(r[geoKey], lng, lat) })).sort((a, b) => a.d - b.d);
    if (!isFinite(scored[0].d)) return { rows: [], how: 'none' };
    return { rows: [scored[0].r], how: scored[0].d === 0 ? 'map' : 'nearby' };
  }

  async function checkSF(addr) {
    const p = parseStreet(addr.street);
    const pim = pimLink(addr.street);
    const links = [['Open SF PIM', pim]];
    if (!p) return { cls: 'bad', valid: false, title: 'Not a valid address', note: "The street address doesn't start with a house number. Check the lead's address.", links };

    const geoP = sfGeocode(addr);                 // runs at the same time as the parcel lookup
    let rows = [], how = 'address', firstErr = null;
    try { rows = await sfByStreet(p); } catch (e) { firstErr = e; }
    const streetMatched = rows.length > 0;
    let geo = null;
    if (!rows.some(codeOf)) {
      geo = await geoP;
      if (geo.match) {
        try {
          const loc = await sfByLocation(geo.match, p);
          if (loc.rows.length) { rows = loc.rows; how = loc.how; }
        } catch (e) { if (!firstErr) firstErr = e; }
      }
    }
    rows = rows.filter(codeOf);

    if (!rows.length) {
      const netFail = (firstErr && !/HTTP 4\d\d/.test(firstErr.message)) && (!geo || geo.err);
      if (netFail) throw firstErr;
      if (!streetMatched && geo && !geo.match && !geo.err) {
        return { cls: 'bad', valid: false, title: 'Not a valid address', note: `${p.num} ${p.name} ${p.type} wasn't found in San Francisco. Check the street and house number on the lead.`.replace(/\s+\./, '.'), links };
      }
      return { cls: 'unk', valid: true, title: 'No parcel match found', note: 'The address is real but no parcel came back. Check it on the PIM.', links };
    }
    const codes = [...new Set(rows.map(codeOf))];
    const code = SF_RANK.find(c => codes.includes(c)) || codes[0];
    const lab = SF_LABEL[code] || { cls: 'unk', title: 'Class ' + code, note: '' };
    const apns = [...new Set(rows.map(apnOf).filter(Boolean))].slice(0, 3);
    let extra = '';
    if (codes.length > 1) extra = ` Parcels ${how === 'nearby' ? 'next to this address' : 'at this address'} show: ${codes.join(', ')} — confirm on the PIM.`;
    else if (how === 'nearby') extra = ' Closest parcel to the address — confirm on the PIM.';
    return {
      cls: how === 'nearby' || (codes.length > 1 && lab.cls !== 'hist') ? 'warn' : lab.cls,
      valid: true, title: lab.title, code,
      note: lab.note + extra + (apns.length ? ` Parcel ${apns.join(', ')}.` : ''),
      links
    };
  }

  // ---------- New York City ----------
  // Rule: if the property lands on ANY colored area of the LPC map, it's historic.
  // The layers are read from the LPC map itself (cached for 12 hours), so the check
  // follows whatever that map shows. NYC Open Data is the backup if the map can't be read.
  function boxWKT(lng, lat, meters) {
    const dLat = meters / 111320, dLng = meters / (111320 * Math.cos(lat * Math.PI / 180));
    const a = [lng - dLng, lat - dLat], b = [lng + dLng, lat + dLat];
    return `POLYGON ((${a[0]} ${a[1]}, ${b[0]} ${a[1]}, ${b[0]} ${b[1]}, ${a[0]} ${b[1]}, ${a[0]} ${a[1]}))`;
  }
  function featName(a) {
    const prefer = ['LM_NAME', 'AREA_NAME', 'HIST_DIST', 'HD_NAME', 'DIST_NAME', 'LPC_NAME', 'SCEN_LM_NA', 'NAME',
      'lm_name', 'area_name', 'hist_dist', 'lpc_name', 'scen_lm_na', 'name', 'Name', 'landmark'];
    for (const k of prefer) if (a[k] && typeof a[k] === 'string' && clean(a[k])) return clean(a[k]);
    const k = Object.keys(a).find(k => /name/i.test(k) && typeof a[k] === 'string' && clean(a[k]));
    return k ? clean(a[k]) : '';
  }
  function featStatus(a) {
    const k = Object.keys(a).find(k => /status|last_act|calend|current/i.test(k) && typeof a[k] === 'string' && clean(a[k]) && a[k].length < 40);
    return k ? clean(a[k]) : '';
  }

  // --- LPC map layers ---
  const LPC_CACHE = 'hcLpcLayers.v1';
  const INCLUDE_RE = /histor|landmark|interior|scenic|calendar|district/i;
  const EXCLUDE_RE = /borough|boundar|communit|council|zip|geo_?form|basemap|label/i;
  let lpcLayersP = null;

  function findMapIds(o, out) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(x => findMapIds(x, out)); return; }
    if (/^WEB_(MAP|SCENE)$/.test(o.type) && typeof o.itemId === 'string') out.add(o.itemId);
    for (const k in o) findMapIds(o[k], out);
  }
  async function collectLayers(list, out) {
    await Promise.all((list || []).map(async l => {
      if (!l) return;
      if (l.layers && !l.url && (l.layerType === 'GroupLayer' || !l.itemId)) return collectLayers(l.layers, out);
      let url = l.url;
      if (!url && l.itemId) { try { url = (await getJSON(AGOL_ITEMS + l.itemId + '?f=json')).url; } catch (e) { return; } }
      if (!url) return;
      url = url.split('?')[0].replace(/\/+$/, '');
      if (/\/(FeatureServer|MapServer)\/\d+$/i.test(url)) { out.push({ url, title: clean(l.title) }); return; }
      if (/\/(FeatureServer|MapServer)$/i.test(url)) {
        try {
          const svc = await getJSON(url + '?f=json');
          (svc.layers || []).filter(x => !x.subLayerIds).forEach(x => out.push({ url: `${url}/${x.id}`, title: clean(x.name) }));
        } catch (e) { /* skip */ }
      }
    }));
  }
  async function discoverLpcLayers() {
    let cfg = null;
    for (const path of ['/resources/config/config.json', '/data']) {
      try { cfg = await getJSON(AGOL_ITEMS + LPC_EXPERIENCE + path + (path === '/data' ? '?f=json' : '')); if (cfg) break; } catch (e) { /* next */ }
    }
    const ids = new Set();
    findMapIds(cfg, ids);
    const raw = [];
    for (const id of ids) {
      try { const wm = await getJSON(AGOL_ITEMS + id + '/data?f=json'); await collectLayers(wm.operationalLayers, raw); } catch (e) { /* skip */ }
    }
    // keep only colored-area (polygon) layers about landmarks / districts
    const seen = new Set();
    const checked = await Promise.all(raw.filter(l => !seen.has(l.url) && seen.add(l.url)).map(async l => {
      try {
        const info = await getJSON(l.url + '?f=json');
        const title = clean(l.title || info.name);
        if (info.geometryType !== 'esriGeometryPolygon') return null;
        if (!INCLUDE_RE.test(title + ' ' + info.name) || EXCLUDE_RE.test(title)) return null;
        return { url: l.url, title };
      } catch (e) { return null; }
    }));
    return checked.filter(Boolean);
  }
  function lpcLayers() {
    try {
      const c = JSON.parse(localStorage.getItem(LPC_CACHE) || 'null');
      if (c && c.layers && c.layers.length && Date.now() - c.t < 12 * 3600e3) return Promise.resolve(c.layers);
    } catch (e) { /* ignore */ }
    if (!lpcLayersP) {
      lpcLayersP = discoverLpcLayers().then(layers => {
        if (layers.length) { try { localStorage.setItem(LPC_CACHE, JSON.stringify({ t: Date.now(), layers })); } catch (e) { /* ignore */ } }
        lpcLayersP = null;
        return layers;
      }, () => { lpcLayersP = null; return []; });
    }
    return lpcLayersP;
  }
  async function agsHits(url, lng, lat, meters) {
    const params = {
      geometry: `${lng},${lat}`, geometryType: 'esriGeometryPoint', inSR: 4326,
      spatialRel: 'esriSpatialRelIntersects', outFields: '*', returnGeometry: 'false', f: 'json'
    };
    if (meters) { params.distance = meters; params.units = 'esriSRUnit_Meter'; }
    const r = await getJSON(url + '/query?' + qs(params));
    if (r && r.error) throw new Error(r.error.message || 'Map query failed');
    return ((r && r.features) || []).map(f => f.attributes || {});
  }

  // --- NYC Open Data backup ---
  const NYC_LAYERS = [
    { id: 'skyk-mpzq', kind: 'Historic district' },
    { id: 'buis-pvji', kind: 'Individual landmark' },
    { id: 'gi7d-8gt5', kind: 'Scenic landmark' },
  ];
  const GEO_COLS = ['the_geom', 'multipolygon', 'geometry', 'shape'];
  const layerGeoCol = {};
  async function layerHits(layer, wkt) {
    const cols = layerGeoCol[layer.id] ? [layerGeoCol[layer.id]] : GEO_COLS;
    let lastErr;
    for (const col of cols) {
      try {
        const rows = await getJSON(`https://data.cityofnewyork.us/resource/${layer.id}.json?` +
          qs({ $where: `intersects(${col}, '${wkt}')`, $limit: 10 }));
        layerGeoCol[layer.id] = col;
        return rows;
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error('Map layer unavailable');
  }

  const houseNum = s => (clean(s).match(/^(\d+(?:-\d+)?)/) || [])[1] || '';

  async function checkNYC(addr, info) {
    const layersP = lpcLayers();                     // usually cached; runs alongside the address lookup
    const st = clean(addr.street).replace(/[,\s]+(APT|APARTMENT|UNIT|STE|SUITE|FL|FLOOR|RM|PH|BLDG)\b.*$/i, '').replace(/\s*#\s*\S+.*$/, '');
    const q = `${st}, ${info.borough}, NY${info.zip ? ' ' + info.zip : ''}`;
    const geo = await getJSON(NYC_GEO + '?' + qs({ text: q, size: 1 }));
    const f = geo && geo.features && geo.features[0];
    const props = (f && f.properties) || {};
    const pad = (props.addendum && props.addendum.pad) || {};
    const bbl = clean(pad.bbl || props.pad_bbl || '');
    const coords = (f && f.geometry && f.geometry.coordinates) || [];
    const lng = +coords[0], lat = +coords[1];
    const matched = clean(props.label || props.name || '');
    const links = [['Open LPC map', LPC_MAP_URL]];

    // Valid address? NYC's address directory must have this exact house number on a tax lot
    const want = houseNum(st), got = houseNum(props.housenumber);
    const valid = !!(f && normAddress(clean(props.housenumber)+' '+clean(props.street))===normAddress(st) && String(props.postalcode||'')===info.zip && lng && lat && /^\d{10}$/.test(bbl) && want && got && want.replace(/-/g, '') === got.replace(/-/g, ''));
    if (!valid) {
      return {
        cls: 'bad', valid: false, title: 'Not a valid address',
        note: `${st} wasn't found in ${info.borough}.` + (matched ? ` Closest match: ${matched}.` : '') + ' Check the street and house number on the lead.',
        links
      };
    }
    const where = ` Matched: ${matched}.`;

    // Lot record backup (historic district / landmark on the tax lot), in parallel
    const boroCode = { 1: 'MN', 2: 'BX', 3: 'BK', 4: 'QN', 5: 'SI' }[bbl[0]];
    const plutoP = getJSON(NYC_PLUTO + '?' + qs({ bbl, $limit: 1 }))
      .then(r => r.length ? r : getJSON(NYC_PLUTO + '?' + qs({ borough: boroCode, block: parseInt(bbl.slice(1, 6), 10), lot: parseInt(bbl.slice(6), 10), $limit: 1 })))
      .catch(() => []);

    const hits = [], edge = [];
    let checked = 0;
    const layers = await layersP;
    if (layers.length) {
      await Promise.all(layers.map(async L => {
        try {
          const [inside, near] = await Promise.all([agsHits(L.url, lng, lat, 0), agsHits(L.url, lng, lat, 10)]);
          checked++;
          inside.forEach(a => hits.push({ kind: L.title, name: featName(a), status: featStatus(a) }));
          if (!inside.length) near.forEach(a => edge.push({ kind: L.title, name: featName(a) }));
        } catch (e) { /* layer unavailable */ }
      }));
      if (!checked) { try { localStorage.removeItem(LPC_CACHE); } catch (e) { /* ignore */ } }
    }
    if (!checked) {
      // Backup: same LPC data on NYC Open Data
      const onPoint = `POINT (${lng} ${lat})`, near = boxWKT(lng, lat, 8);
      await Promise.all(NYC_LAYERS.map(async layer => {
        try {
          const [inside, close] = await Promise.all([layerHits(layer, onPoint), layerHits(layer, near).catch(() => [])]);
          checked++;
          inside.forEach(r => hits.push({ kind: layer.kind, name: featName(r), status: featStatus(r) }));
          if (!inside.length) close.forEach(r => edge.push({ kind: layer.kind, name: featName(r) }));
        } catch (e) { /* unavailable */ }
      }));
    }
    const pluto = await plutoP;
    const lot = pluto[0] || {};
    if (clean(lot.histdist)) hits.push({ kind: 'Historic district', name: clean(lot.histdist) });
    if (clean(lot.landmark)) hits.push({ kind: 'Individual landmark', name: clean(lot.landmark) });

    const seen = new Set();
    const uniq = hits.filter(h => { const k = (h.name || h.kind).toUpperCase(); if (seen.has(k)) return false; seen.add(k); return true; });
    if (uniq.length) {
      const note = uniq.map(h => h.name ? `${h.kind}: ${h.name}${h.status ? ' (' + h.status + ')' : ''}` : h.kind).join('. ');
      return { cls: 'hist', valid: true, title: 'Historic', note: note + '.' + where, links };
    }
    if (edge.length) {
      const e = edge[0];
      return { cls: 'warn', valid: true, title: 'On the edge of a historic area', note: `Right next to ${e.name || e.kind}. Check the LPC map to see if the property is inside it.` + where, links };
    }
    if (checked < (layers.length || NYC_LAYERS.length)) {
      return { cls: 'unk', valid: true, title: "Couldn't confirm", note: 'The landmark map didn’t load. Check it on the LPC map.' + where, links };
    }
    return { cls: 'ok', valid: true, title: 'No historic intersection found', note: 'No intersection in the checked LPC layers; verify parcel coverage before relying on this result.' + where, links };
  }

  // ---------- Savannah, GA ----------
  // Same rule as NY: if the property lands on any colored historic area of the SAGIS map
  // (local historic district or National Register historic district), it's historic.
  const SAV_LAYERS = [
    { id: 7, kind: 'Local historic district' },
    { id: 8, kind: 'National Register historic district' },
  ];
  function savName(a) {
    for (const k of ['DISTRICT', 'NAME', 'RESNAME', 'RESOURCE_NAME', 'HIST_NAME', 'DIST_NAME', 'Name', 'District']) {
      if (a[k] && typeof a[k] === 'string' && clean(a[k])) return clean(a[k]);
    }
    const k = Object.keys(a).find(k => /name|district/i.test(k) && typeof a[k] === 'string' && clean(a[k]));
    return k ? clean(a[k]) : '';
  }

  async function checkSAV(addr) {
    const links = [['Open SAGIS map', SAGIS_VIEWER]];
    const st = clean(addr.street).replace(/[,\s]+(APT|APARTMENT|UNIT|STE|SUITE|FL|FLOOR|RM|PH|BLDG)\b.*$/i, '').replace(/\s*#\s*\S+.*$/, '');
    const zip = (clean(addr.csz).match(/\b\d{5}\b/) || [''])[0];
    if (!houseNum(st)) return { cls: 'bad', valid: false, title: 'Not a valid address', note: "The street address doesn't start with a house number. Check the lead's address.", links };

    const g = await getJSON(CENSUS_GEO + '?' + qs({ address: /SAVANNAH/i.test(addr.csz) ? `${st}, Savannah, GA ${zip}`.trim() : `${st}, ${clean(addr.csz)}`, benchmark: 'Public_AR_Current', format: 'json' }));
    const m = g && g.result && g.result.addressMatches && g.result.addressMatches[0];
    const matchedNum = m ? houseNum(m.matchedAddress) : '';
    if (!m || !m.coordinates || matchedNum.replace(/-/g, '') !== houseNum(st).replace(/-/g, '')) {
      return {
        cls: 'bad', valid: false, title: 'Not a valid address',
        note: `${st} wasn't found${/SAVANNAH/i.test(addr.csz) ? ' in Savannah' : ''}.` + (m ? ` Closest match: ${clean(m.matchedAddress)}.` : '') + ' Check the street and house number on the lead.',
        links
      };
    }
    const lng = +m.coordinates.x, lat = +m.coordinates.y;
    const where = ` Matched: ${clean(m.matchedAddress)}.`;

    const hits = [], edge = [];
    let checked = 0;
    await Promise.all(SAV_LAYERS.map(async layer => {
      try {
        const url = `${SAV_MAP}/${layer.id}`;
        const [inside, near] = await Promise.all([agsHits(url, lng, lat, 0), agsHits(url, lng, lat, 15).catch(() => [])]);
        checked++;
        inside.forEach(a => hits.push({ kind: layer.kind, name: savName(a) }));
        if (!inside.length) near.forEach(a => edge.push({ kind: layer.kind, name: savName(a) }));
      } catch (e) { /* layer unavailable */ }
    }));

    if (hits.length) {
      const seen = new Set();
      const note = hits.filter(h => !seen.has(h.kind + h.name) && seen.add(h.kind + h.name))
        .map(h => h.name ? `${h.kind}: ${h.name}` : h.kind).join('. ');
      return { cls: 'hist', valid: true, title: 'Historic', note: note + '.' + where, links };
    }
    if (edge.length) {
      return { cls: 'warn', valid: true, title: 'On the edge of a historic area', note: `Right next to the ${edge[0].name || edge[0].kind}. Check the SAGIS map to see if the property is inside it.` + where, links };
    }
    if (!checked) {
      return { cls: 'unk', valid: true, title: "Couldn't confirm", note: 'The SAGIS historic map didn’t load. Check it on the SAGIS map.' + where, links };
    }
    return { cls: 'ok', valid: true, title: 'Not historic', note: 'Not inside any local or National Register historic district.' + where, links };
  }


    return {checkNYC};
  }
  let companyHistoricEngine;
  // END COMPANY HISTORIC ENGINE
  const preservationResults=new Map();
  // Interoperability with ConfirmationMGR Historic Check 2.1 and Previous Interactions 4.1.
  // Read their displayed output only. Never alter their DOM, storage, network functions, or lead fields.
  function companyHistoricReadout(current){
    const host=document.getElementById('hc-historic-check'),root=host?.shadowRoot;
    if(!root||host.style.display==='none')return '';
    const address=clean(root.getElementById('addr')?.textContent);
    if(normAddress(address)!==normAddress(current.address))return '';
    return 'Company Historic Check · '+(clean(root.getElementById('st')?.textContent)||'Checking…')+' · Review in company panel';
  }
  function refreshCompatibility(){
    if(!panel)return;
    const parent=panel.querySelector('.spa-settings-body');if(!parent)return;
    let status=parent.querySelector('#spa-compatibility');
    if(!status){status=document.createElement('small');status.id='spa-compatibility';parent.append(status);}
    const messages=[];
    if(document.documentElement.hasAttribute('data-pi-loaded'))messages.push('Company Previous Interactions detected. One interaction writer owns this page.');
    if(companyHistoricReadout(lead||{}))messages.push('Company Historic Check handles this address. Duplicate lookup paused.');
    if(document.getElementById('ep-nh-guard'))messages.push('Separate Not Home Guard detected: our audio is paused to avoid double beeps. Visual warnings remain.');
    status.hidden=!messages.length;const text=messages.join(' ');if(status.textContent!==text)status.textContent=text;
    updateHistorySound();
  }
  async function sfOfficialCheck(current){
    const geo=await estimateJson('https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?'+new URLSearchParams({address:current.address,benchmark:'Public_AR_Current',format:'json'}));
    const match=geo?.result?.addressMatches?.find(r=>listingIdentity(r.matchedAddress)===listingIdentity(current.address));
    if(!match||!listingIdentity(current.address)||!Number.isFinite(match.coordinates?.x)||!Number.isFinite(match.coordinates?.y))throw Error('No exact Census address');
    let records;
    for(const host of ['data.sf.gov','data.sfgov.org']){
      try{records=await estimateJson('https://'+host+'/resource/3tsw-4idn.json?'+new URLSearchParams({$where:'intersects(the_geom, \'POINT ('+match.coordinates.x+' '+match.coordinates.y+')\')',$limit:'100'}));if(!Array.isArray(records)||records.length>=100)throw Error('Incomplete parcel data');break;}catch{records=null;}
    }
    if(!records)throw Error('SF data unavailable');
    const codes=[...new Set(records.map(r=>clean(r.ceqacode||r.ceqa_code||r.category).toUpperCase()).filter(c=>/^(A\*?|B|C)$/.test(c)))];
    if(!codes.length)throw Error('No exact classified parcel');
    return 'SF Planning · Class '+codes.join(' / ')+' · '+(codes.some(c=>c.startsWith('A'))?'Historic resource: review SF requirements.':codes.length>1?'Parcel classes differ: verify in PIM.':codes[0]==='B'?'Classification requires review in PIM.':'No historic resource indicated by matched parcel.')+' Verify the parcel in PIM.';
  }
  async function savannahOfficialCheck(current){
    const result=await estimateJson('https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?'+new URLSearchParams({address:current.address,benchmark:'Public_AR_Current',format:'json'}));
    const match=result?.result?.addressMatches?.find(r=>listingIdentity(r.matchedAddress)===listingIdentity(current.address));
    if(!match||!listingIdentity(current.address)||!Number.isFinite(match.coordinates?.x)||!Number.isFinite(match.coordinates?.y))throw Error('No exact Census address');
    const requests=[7,8].map(async layer=>{
      const params={geometry:match.coordinates.x+','+match.coordinates.y,geometryType:'esriGeometryPoint',inSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:'*',returnGeometry:'false',f:'json'};
      const url='https://pub.sagis.org/arcgis/rest/services/OpenData/Historic/MapServer/'+layer+'/query?';
      const inside=await estimateJson(url+new URLSearchParams(params));
      const near=await estimateJson(url+new URLSearchParams({...params,distance:'15',units:'esriSRUnit_Meter'}));
      if(inside.error||near.error||!Array.isArray(inside.features)||!Array.isArray(near.features)||inside.exceededTransferLimit||near.exceededTransferLimit)throw Error('Incomplete SAGIS data');
      return {inside:inside.features.length,near:near.features.length};
    });
    const results=await Promise.allSettled(requests),ok=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
    if(ok.some(r=>r.inside))return 'SAGIS · Historic district detected. Review the official map before confirming.';
    if(ok.some(r=>r.near))return 'SAGIS · Near a historic boundary. Verify the exact parcel.';
    if(ok.length!==2)throw Error('Historic layers incomplete');
    return 'SAGIS · No district intersection in both checked layers. Verify parcel coverage; this is not project clearance.';
  }
  async function sfBackgroundCheck(current,check){
    if(typeof GM_openInTab!=='function')throw Error('Background tab permission unavailable');
    const token=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),key='sixx-sf-job-'+token;
    saveValue(key,{street:current.street,createdAt:Date.now()});
    const tab=GM_openInTab(check.url+'&sixx-preservation-job='+encodeURIComponent(token),{active:false,insert:false,setParent:true});
    try{
      for(let i=0;i<45;i++){
        await new Promise(resolve=>setTimeout(resolve,1000));
        if(lead?.id!==current.id||lead?.address!==current.address)throw Error('Lead changed');
        const result=savedValue(key,null);
        if(result?.message)return result.message;
      }
      throw Error('SF map did not return a readable result');
    }finally{try{tab?.close();}catch{}saveValue(key,null);}
  }
  function historicRecordMatch(record,current){
    return normAddress(record.Address)===normAddress(current.street)&&String(record.ZipCode)===String(current.physicalZip||current.zip).replace(/-\d{4}$/,'');
  }
  async function automaticPreservation(){
    const current=lead,check=current&&preservationCheck(current);if(!check||!panel)return;
    const key=JSON.stringify([current.id,current.address]);
    const show=text=>{if(lead?.id===current.id&&lead?.address===current.address){const el=panel.querySelector('#spa-preservation-status');if(el)el.textContent=text;refreshWorkflow();}};
    const shared=companyHistoricReadout(current);if(shared){show(shared);return;}
    if(preservationResults.has(key)){show(preservationResults.get(key));return;}
    if(current.uncertain||!current.street){show('Address needs review before historic lookup.');return;}
    preservationResults.set(key,'Checking official map data…');show('Checking official map data…');
    let message;
    try{
      if(check.kind==='sf'){
        try{message=await sfOfficialCheck(current);}catch{message=await sfBackgroundCheck(current,check);}
      }else if(check.kind==='sav'){
        message=await savannahOfficialCheck(current);
      }else{
        companyHistoricEngine ||= createCompanyHistoricEngine();
        const borough=/bronx/i.test(current.cityLine)?'Bronx':/brooklyn/i.test(current.cityLine)?'Brooklyn':/queens/i.test(current.cityLine)?'Queens':'Manhattan';
        const response=await companyHistoricEngine.checkNYC({street:current.street,csz:current.cityLine},{borough,zip:String(current.physicalZip||current.zip).replace(/-\d{4}$/,'')});
        message='NYC LPC · '+response.title+' · '+response.note;

      }
    }catch{message='Automatic historic lookup unavailable. Verify in the official map; status remains unverified.';}
    preservationResults.set(key,message);show(companyHistoricReadout(current)||message);
  }
  function preservationMarkup(current){
    const check=preservationCheck(current);if(!check)return '';
    return '<section><strong>'+esc(check.title)+'</strong><div id="spa-preservation"><p>'+esc(check.message)+'</p><small id="spa-preservation-status" role="status">Checking official map data…</small><div class="row"><button type="button" id="spa-preservation-verify">'+(check.kind==='sf'?'Verify in SF PIM':'Copy address & open map')+'</button></div><details><summary>Guidance & source</summary><p>'+esc(check.guidance)+'</p><p>Match the exact property. A missing map result is not clearance. Check SD, ND and two-days-out leads. Existing notes are not an independently verified map result.</p><a target="_blank" rel="noopener noreferrer" href="'+esc(check.source)+'">Company guidance</a><small>Scope: downloaded Confirmation Wiki / Confirm Tasks / Class A Checks and NJ/LI Historic Check (2023). SF instructions cross-checked November 20, 2026.</small></details></div></section>';
  }
  function renderLead(){
    panel.querySelector('header #spa-retry-checks')?.remove();
    const main=panel.querySelector('main');
    main.innerHTML=`
    <input id="spa-address" type="hidden" value="${esc(lead.address)}">
    ${preservationMarkup(lead)}
    ${distanceEligible(lead)?`<section><strong>Canada distance</strong><div id="spa-distance" class="status">Calculating automatically…</div><button id="spa-route">Verify in Maps</button><details><summary>Distance source &amp; details</summary><small id="spa-distance-details"></small><small>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · OSRM routing</small></details></section>`:''}
    <section><strong>History &amp; warnings</strong><div id="spa-history" aria-live="polite">Reading history…</div></section>
    <section><strong>Duplicate &amp; calendar checks</strong><div id="spa-dupes" class="status">Checking automatically…</div><details><summary>Appointment calendar</summary><div id="spa-calendar-glitch" class="status">Checking calendar…</div><button type="button" id="spa-calendar-retry">Recheck calendar</button></details></section>
    <section><strong>Quick forms</strong><div id="spa-quick-forms" class="spa-forms-grid"></div><small>Prefilled for review. You submit.</small></section>
    <section><strong>Property &amp; address</strong><div id="spa-extracted" class="status">Checking automatically…</div>
    <small id="spa-address-status" role="status">Checking address…</small>
    <button id="spa-retry-checks">Recheck</button>
    <div id="spa-unit-warning" class="status" role="status" hidden></div><button id="spa-unit-reviewed" hidden>Checked: no unit applies</button>
    <small id="spa-tabs-status" hidden></small></section>`;
    setupQuickForms();
    const get=id=>panel.querySelector('#'+id);
    get('spa-calendar-retry').onclick=()=>{calendarStates.delete(String(lead.id));delete toolkit().check.ran_full;delete toolkit().check.ran_quick;checkCalendarGlitch();};
    const check=preservationCheck(lead);
    if(check)get('spa-preservation-verify').onclick=()=>{
      if(!lead.street||lead.uncertain){notice('Physical address needs review before lookup.');return;}
      window.open(check.url,'_blank','noopener');
      if(check.kind==='ny')navigator.clipboard.writeText(lead.address).then(()=>notice('Address copied. Paste into the map; verify property coverage.'),()=>notice('Clipboard unavailable. Copy the address from the lead and paste into the map.'));
    };
    get('spa-unit-reviewed').onclick=()=>{const key=unitReviewKey();if(unitAcknowledgments.has(key))unitAcknowledgments.delete(key);else unitAcknowledgments.add(key);updateHeader();};
    get('spa-retry-checks').onclick=e=>{const button=e.currentTarget;button.disabled=true;retryFailedChecks();setTimeout(()=>{if(button.isConnected)button.disabled=false;},30000);};
    for(const [id,title] of Object.entries({'spa-route':'Optional: compare the route in Google Maps','spa-distance-retry':'Try the automatic distance lookup again','spa-retry-checks':'Retry failed checks without clearing successful results','spa-recheck':'Look for duplicate leads again'}))if(get(id))get(id).title=title;
    if(get('spa-route'))get('spa-route').onclick=()=>window.open(routeUrl(get('spa-address').value),'_blank','noopener');
    if(distanceEligible(lead)){
      let warning=panel.querySelector('#spa-territory-warning');if(!warning){warning=document.createElement('small');warning.id='spa-territory-warning';panel.querySelector('.spa-heading').append(warning);}
      warning.textContent='150 km cutoff: Central GTA only.';
    }else if(gtaMarket(lead.region)&&!lead.territory){
      let warning=panel.querySelector('#spa-territory-warning');if(!warning){warning=document.createElement('small');warning.id='spa-territory-warning';panel.querySelector('.spa-heading').append(warning);}
      warning.textContent='GTA tag unverified';warning.title='Distance stays hidden until the appointment tag identifies Central GTA.';
    }else panel.querySelector('#spa-territory-warning')?.remove();
    setupSections(main);
    refreshHistory();refreshListing();refreshRoute();updateHeader();discoverTerritory();automaticPreservation();automaticDistance();automaticHousing();automaticAddressCheck();checkCalendarGlitch();
  }
  async function duplicateCheck(){controller?.abort();const token=++generation,current=lead;const box=panel.querySelector('#spa-dupes');box.dataset.strongCount='0';updateSectionFlags(notificationItems);
    if(!current.id||!current.lastName||!current.street||!current.zip){box.textContent='Unavailable: name, address, postal code or lead ID missing.';return;}
    box.textContent='Checking Enabled+…';box.dataset.tone='';controller=new AbortController();const requestController=controller;const timer=setTimeout(()=>requestController.abort(),15000);
    try{const res=await fetch('/Services/NewLeadHelperService.asmx/GetDuplicateLeads',{method:'POST',credentials:'same-origin',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({FirstName:'',LastName:current.lastName,Address:current.street,ZipCode:current.zip,Phone:current.phones[0]||''})});if(!res.ok)throw Error('Service returned '+res.status);const data=await res.json();if(!Array.isArray(data.d))throw Error('Unexpected response format');if(token!==generation)return;
      const identityLead=duplicateIdentityLead(data.d,current);
      const seen=new Set();const matches=data.d.filter(r=>r&&/^\d+$/.test(String(r.LeadID))&&String(r.LeadID)!==current.id&&!seen.has(String(r.LeadID))&&seen.add(String(r.LeadID))).map(r=>compareCandidate(r,identityLead));
      box.dataset.strongCount=String(matches.filter(m=>m.strong).length);
      box.dataset.tone=matches.length||!identityLead.phones.length?'':'green';box.innerHTML=matches.length?matches.map(m=>`<p><a href="https://www.enabledplus.com/Lead?L=${encodeURIComponent(m.id)}" target="_blank" rel="noopener">Lead ${esc(m.id)}</a>: ${m.strong?'Name, phone and address match; review record':esc(m.differences.join(', '))}</p>`).join(''):'No other candidates returned by Enabled+. Not a guarantee that none exist.';
      if(!identityLead.phones.length)box.innerHTML+='<small>Phone unavailable. Exact duplicate cannot be verified.</small>';
    }catch(error){if(token===generation)box.textContent='Check unavailable: '+(error.name==='AbortError'?'timed out or cancelled':error.message)+'. Use Recheck.';}finally{clearTimeout(timer);if(token===generation)updateSectionFlags(notificationItems);}
  }
  function scan(){
    if(!document.body)return;
    try {
      // Mount before parsing lead data. A failed optional reader must not suppress the panel.
      if(!panel||!panel.isConnected){panel=null;identity='';startPanel();panel.querySelector('main').textContent='Loading lead details…';}
      const next=readLead();if(!next.id){setHistoryAlarm('');generation++;controller?.abort();lead=null;identity='';listingType='';matchedListing=null;matchedListings=[];panel.querySelector('main').textContent='Waiting for current lead details…';panel.querySelector('#spa-title').textContent='Property Assistant · Waiting';panel.querySelector('#spa-subtitle').textContent='';panel.querySelector('#spa-stop').style.display='none';const historyBubble=panel.querySelector('#spa-history-bubble');if(historyBubble)historyBubble.hidden=true;for(const id of ['spa-check-badge','spa-unit-badge','spa-territory-warning']){const badge=panel.querySelector('#'+id);if(badge)badge.textContent='';}notice('Waiting for the lead ID. Refresh the lead if this remains.');return;}
      refreshCompatibility();
      const key=JSON.stringify(next);if(key===identity){refreshHistory();automaticPreservation();resumeAutomaticChecks();return;}
      generation++;controller?.abort();lead=next;listingType='';matchedListing=null;matchedListings=[];
      renderLead();identity=key; // Only cache successful rendering so the next scan can retry a failure.
      duplicateCheck().catch(()=>notice('Duplicate lookup unavailable. Other checks remain available.'));
      notice(startupIssues.size?'v0.7.47 · '+[...startupIssues].join('; '):'');
    }catch(error){identity='';setHistoryAlarm('');if(panel?.querySelector('#spa-notice'))notice('v0.7.47 · Lead reader could not finish ('+String(error?.name||'Error')+'). Retrying automatically.');}
  }
  function schedule(){clearTimeout(scanTimer);scanTimer=setTimeout(scan,600);}
  if(location.hostname==='forms.monday.com'){createFormsCalendarToolkit().helper();return;}
  if(location.hostname==='sfplanninggis.org'&&location.pathname.startsWith('/pim/')){
    const token=new URLSearchParams(location.search).get('sixx-preservation-job');if(!token)return;
    const key='sixx-sf-job-'+token,job=savedValue(key,null);
    if(!job||Date.now()-job.createdAt>60000)return;
    let finished=false;
    const inspect=()=>{
      if(finished)return;
      const report=clean(document.querySelector('.ReportFor_Loc')?.textContent),rating=clean(document.querySelector('#histreslink')?.textContent);
      if(normAddress(report)!==normAddress(job.street)||!/^([ABC])\s*-/.test(rating))return;
      const rows=[...document.querySelectorAll('#HistoricEvaluation .divTableRow')];
      const addressRow=rows.find(r=>clean(r.firstElementChild?.textContent)==='Address:');
      const recorded=clean(addressRow?.lastElementChild?.textContent);
      const mismatch=!recorded||normAddress(recorded)!==normAddress(job.street);
      const message='SF PIM · '+rating+(mismatch?' · Map record address differs ('+recorded+'). Verify parcel before relying on this result.':' · Official map result; review company guidance.');
      finished=true;saveValue(key,{...job,message});
    };
    inspect();const observer=new MutationObserver(inspect);observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true});setTimeout(()=>observer.disconnect(),55000);return;
  }
  if(location.hostname==='www.enabledplus.com'&&/\/WebForms\/AppointmentCalendar\.aspx$/i.test(location.pathname)){
    captureTerritories();let territoryTimer;
    new MutationObserver(()=>{clearTimeout(territoryTimer);territoryTimer=setTimeout(()=>captureTerritories(),500);}).observe(document.documentElement,{childList:true,subtree:true});
    // Observe only the appointment the user opens. Never change or intercept navigation.
    const capture=e=>{
      const a=e.target.closest?.('a[href*="LeadLockHandler"]');if(!a)return;captureTerritories();
      const table=a.closest('table');if(!table)return;
      const record=calendarAssignment(a.href,[...table.rows].map(r=>r.innerText),Date.now());
      try{if(record)localStorage.setItem('sixx-calendar-consultant-v1',JSON.stringify(record));else localStorage.removeItem('sixx-calendar-consultant-v1');}catch{}
    };
    document.addEventListener('click',capture,true);document.addEventListener('auxclick',capture,true);return;
  }
  if(location.hostname==='www.google.com'&&location.pathname==='/search'){
    const token=new URLSearchParams(location.hash.slice(1)).get('sixx-property-job');
    const job=propertyJobs().find(j=>j.token===token);if(!job)return;
    let done=false,timer;
    const inspect=()=>{
      if(done)return;
      if(!propertyJobAllowed(job)){done=true;updatePropertyJob(token,'Automatic tabs switched off');return;}
      const text=clean(document.body?.innerText).slice(0,6000);
      if(/captcha|unusual traffic|verify you are human|access denied|enable javascript/i.test(text)){done=true;updatePropertyJob(token,'Search needs your attention');return;}
      const matched=sourceResults(savedValue(LISTINGS_KEY,[]),job.address,Date.now()).find(s=>s.source===job.source&&s.result)?.result;
      const target=matched?.url||housingCandidate(document,job.source,job.address);if(!target)return;
      done=true;updatePropertyJob(token,'Reading listing');location.assign(target+'#sixx-property-job='+encodeURIComponent(token));
    };
    watchValue(LISTINGS_KEY,inspect);
    inspect();const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(inspect,700);});observer.observe(document.documentElement,{childList:true,subtree:true});
    setTimeout(()=>{observer.disconnect();if(!done){done=true;updatePropertyJob(token,'No readable listing link; check the search tab');}},30000);return;
  }
  if(location.hostname==='www.google.com'){
    // Read only a user-opened, explicitly requested route. Never submit or edit Maps controls.
    let timer,last='';
    const capture=()=>{
      const origin=document.querySelector('input[aria-label^="Starting point"]')?.value||'',address=document.querySelector('input[aria-label^="Destination"]')?.value||'';
      const requests=savedValue(REQUESTS_KEY,[]),id=listingIdentity(address),now=Date.now();
      if(!id||!Array.isArray(requests)||!requests.some(r=>r.identity===id&&now-r.readAt<LISTING_TTL)||!/L5N\s?2X5/i.test(origin))return;
      if(!document.querySelector('input[aria-label="Avoid tolls"]')?.checked)return;
      const cards=[...document.querySelectorAll('[data-trip-index][role="link"]')].filter(n=>n.querySelector('[aria-label="Driving"]'));
      if(cards.length!==1)return;
      const km=parseRouteDistance(cards[0].innerText);if(km===null)return;
      const route=clean(cards[0].querySelector('h1')?.innerText),fingerprint=JSON.stringify([id,km,route]);if(fingerprint===last)return;last=fingerprint;
      const old=savedValue(ROUTES_KEY,[]);saveValue(ROUTES_KEY,[{identity:id,km,origin:'L5N2X5',avoidTolls:true,route,readAt:now},...(Array.isArray(old)?old.filter(r=>r&&r.identity!==id&&now-r.readAt<LISTING_TTL):[])].slice(0,10));
    };
    capture();new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(capture,1200);}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});document.addEventListener('change',capture);return;
  }
  if(['www.redfin.ca','www.redfin.com','www.zillow.com','www.realtor.com'].includes(location.hostname)) {
    // Read ordinary user/opt-in tabs. Never solve challenges or alter website records.
    const jobToken=new URLSearchParams(location.hash.slice(1)).get('sixx-property-job');
    const tabJob=propertyJobs().find(j=>j.token===jobToken);
    let last='',timer;
    const capture=()=>{
      const source=listingSource(location.origin+location.pathname);if(!source)return;
      let result;
      if(tabJob){
        if(!propertyJobAllowed(tabJob))return;
        if(source!==tabJob.source){updatePropertyJob(jobToken,'Listing source mismatch');return;}
        const pageHeading=clean((document.title||'')+' '+(document.querySelector('h1')?.textContent||''));
        if(propertyChallenge(pageHeading,document.body?.innerText)){
          updatePropertyJob(jobToken,'Source unavailable; another source may verify');return;
        }
        result=housingFacts(document,location.origin+location.pathname,tabJob.address);
        if(!result){saveListingMismatch(tabJob.address,document.querySelector('h1')?.textContent||'',location.origin+location.pathname);updatePropertyJob(jobToken,'Waiting for matching property details');return;}
      }
      else if(source==='Redfin')result=parseRedfinFacts(document.querySelector('h1')?.innerText||'',
        [...document.querySelectorAll('#house-info .keyDetails-row')].map(n=>n.innerText),
        [...document.querySelectorAll('li')].map(n=>clean(n.innerText)).filter(s=>/^(?:Style|Subdivision(?: Name)?|Development(?: Name)?|Community Name|HOA Name|Association Name)\s*:/i.test(s)),location.origin+location.pathname,Date.now());
      else if(source==='Zillow')result=zillowFacts(document,location.origin+location.pathname,Date.now());
      else {
        // Conservative semantic reader. If labelled property facts are absent, keep unknown.
        const root=document.querySelector('main');
        const labels=root?[...root.querySelectorAll('dt,span,p')].filter(n=>n.children.length===0&&/^Property type\s*:?$/i.test(clean(n.innerText))):[];
        const types=labels.map(n=>clean(n.nextElementSibling?.innerText||''));
        result=parseVisibleListing(root?.querySelector('h1')?.innerText||'',types,[],location.origin+location.pathname,Date.now());
      }
      if(!result)return;
      const fingerprint=JSON.stringify({...result,readAt:0});if(fingerprint===last)return;last=fingerprint;
      const old=savedValue(LISTINGS_KEY,[]),recent=Array.isArray(old)?old.filter(r=>r&&Date.now()-r.readAt<LISTING_TTL&&!(r.identity===result.identity&&r.source===result.source)):[];
      saveValue(LISTINGS_KEY,[result,...recent].slice(0,30));
      if(tabJob)updatePropertyJob(jobToken,'Matched');
    };
    capture();window.addEventListener('focus',()=>{last='';capture();});new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(capture,700);}).observe(document.body,{childList:true,subtree:true,characterData:true});return;
  }
  document.addEventListener('sixx-company-status',e=>{if(panel)notice(clean(e.detail));});
  scan();
  watchValue(LISTINGS_KEY,refreshListing);
  watchValue(SECTION_ORDER_KEY,applySectionOrder);
  watchValue(ROUTES_KEY,refreshRoute);
  if(startupIssues.size&&panel)notice('v0.7.47 · '+[...startupIssues].join('; '));
  watchValue(HISTORY_SOUND_KEY,updateHistorySound);
  document.addEventListener('pointerdown',unlockHistorySound,{passive:true});document.addEventListener('keydown',unlockHistorySound);
  window.addEventListener('blur',stopHistorySound);window.addEventListener('focus',updateHistorySound);window.addEventListener('pagehide',stopHistorySound);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHistorySound();else updateHistorySound();});
  window.addEventListener('focus',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
  watchValue(THEME_KEY,()=>applyTheme(savedValue(THEME_KEY,'destiny')));
  watchValue(PROPERTY_TABS_KEY,()=>{const toggle=panel?.querySelector('#spa-auto-tabs');if(toggle)toggle.checked=savedValue(PROPERTY_TABS_KEY,true)===true;});
  watchValue(PROPERTY_JOBS_KEY,()=>{const status=panel?.querySelector('#spa-tabs-status');if(status&&lead){const id=listingIdentity(panel.querySelector('#spa-address')?.value);status.textContent=propertyJobs().filter(j=>j.identity===id).map(j=>j.source+': '+j.status).join(' · ');}});
  window.addEventListener('focus',refreshRoute);
  setInterval(()=>{if(!document.hidden)refreshRoute();},60000);
  window.addEventListener('focus',refreshListing);setInterval(()=>{if(!document.hidden)refreshListing();},60000);
  if(typeof MutationObserver==='function')new MutationObserver(records=>{if(records.some(r=>!r.target.parentElement?.closest('#'+ID)&&!r.target.closest?.('#'+ID)))schedule();}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  document.addEventListener('DOMContentLoaded',scan,{once:true});
  document.addEventListener('change',e=>{if(!e.target.closest('#'+ID))schedule();});window.addEventListener('popstate',schedule);window.addEventListener('hashchange',schedule);
  // Pause polling in background tabs. Only recent route/listing results use Tampermonkey storage.
  setInterval(()=>{if(!document.hidden)scan();},5000);
  // Made by Montana. No reproduction or redistribution without prior written consent.
})();



// BEGIN BUNDLED COMPANY INTERACTIONS
// Adapted from ConfirmationMGR Previous Interactions + Contract Ready 4.1.
// Source: https://gist.github.com/ConfirmationMGR/4ac0a4e2ad3f57f42a3aff0732043e68
// Original authorship retained; integration and safeguards by Montana.
(function launchCombinedWriter(){
  if(window.top!==window.self||!/^https:\/\/(?:www\.)?enabledplus\.com$/i.test(location.origin)||!/^\/lead\/?$/i.test(location.pathname))return;
  const start=()=>{
(function () {
  'use strict';

  // Lead page only (enabledplus.com/Lead?L=…)
  if (!/^\/lead\/?$/i.test(location.pathname)) return;
  // only one copy ever runs on a page (guards against the script being installed twice)
  if (document.documentElement.hasAttribute('data-pi-loaded')) return;
  document.documentElement.setAttribute('data-pi-loaded', '1');
  document.documentElement.setAttribute('data-pi-owner', 'sixx-combined');

  const initialLeadId=new URLSearchParams(location.search).get('L')||'';
  const VERSION = '4.1-sixx-0.7.47';
  function showFoundBanner() {} // Existing top-bar history flags handle this.
  function crBanner(text, mode) {
    const msg=mode==='busy'?'Updating contract-ready details…':/^hide/.test(mode)?'':text;
    document.dispatchEvent(new CustomEvent('sixx-company-status',{detail:msg}));
  }


  const PANEL_ID = 'pi-previous-interactions';
  const MAX_ROWS = 8;
  const clean = s => String(s == null ? '' : s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const esc = s => clean(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- result rows ----------
  // cancelled-sale wordings come first so "Sale Cancelled" isn't read as a plain Sale
  const RESULT_RE = /^(?:result(?:ed)?\s*[-:]\s*)?(cancel+(?:ed)?\s*[-:]?\s*(?:sale|sold)|(?:sale|sold)\s*[-:]?\s*cancel+(?:ed|ation)?|demo\s*no\s*sale|dns|no\s*demo|sale|sold)\b/i;
  const LABEL = { SALE: 'Sale', CXL: 'Cancelled Sale', DNS: 'Demo No Sale', ND: 'No Demo' };
  function resultType(text) {
    const m = clean(text).match(RESULT_RE);
    if (!m) return '';
    const k = m[1].toLowerCase().replace(/\s+/g, '');
    if (k === 'demonosale' || k === 'dns') return 'DNS';
    if (k === 'nodemo') return 'ND';
    if (/cancel/.test(k)) return 'CXL';
    return 'SALE';
  }

  const DATE_RE = /\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/;
  function fmtDate(m) {
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    return m[1].padStart(2, '0') + '/' + m[2].padStart(2, '0') + '/' + y;
  }
  const dateMs = d => { const m = String(d).match(DATE_RE); return m ? new Date(+fmtDate(m).slice(6), +m[1] - 1, +m[2]).getTime() : 0; };

  function cleanName(s) {
    const t = clean(s).replace(/^@\w+\s*[-\u2013:]\s*/, '').replace(/\(.*?\)/g, '').trim();
    if (!t || t.length > 40) return '';
    if (!/^[A-Za-z][A-Za-z.,'\- ]+$/.test(t)) return '';
    if (resultType(t) || /appointment|confirm|message|text|note|not home|covered|pending|cancel|result|history|status|n\/a|none/i.test(t)) return '';
    return t;
  }

  // header names for the table a row sits in (lower case), or null
  function headerFor(tr) {
    const table = tr.closest('table');
    if (!table) return null;
    let hr = table.querySelector('thead tr');
    if (!hr) hr = [...table.rows].find(r => r.querySelector('th'));
    if (!hr || hr === tr) return null;
    return [...hr.cells].map(c => clean(c.textContent).toLowerCase());
  }

  function absUrl(h) {
    try {
      const u = new URL(h, location.href);
      if (u.origin !== location.origin) return '';
      if (/^\/lead\/?$/i.test(u.pathname)) return '';   // a link back to a lead page isn't the result
      return u.href;
    } catch (e) { return ''; }
  }

  // the page that opens when you click the result (where the quote is)
  function findResultLink(tr, cell) {
    const cands = [...cell.querySelectorAll('a,[onclick]'), cell, ...tr.querySelectorAll('a,[onclick]'), tr];
    for (const el of cands) {
      const href = el.getAttribute('href') || '';
      if (href && !/^(javascript:|#|mailto:|tel:)/i.test(href)) { const u = absUrl(href); if (u) return u; }
      const js = (el.getAttribute('onclick') || '') + ' ' + (/^javascript:/i.test(href) ? href : '');
      const m = js.match(/['"]([^'"\s]*?\.aspx[^'"\s]*)['"]/i) || js.match(/['"]((?:\/|https?:)[^'"\s]*\?[^'"\s]*)['"]/i);
      if (m) { const u = absUrl(m[1].replace(/&amp;/g, '&')); if (u) return u; }
      const pb = js.match(/__doPostBack\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]*)['"]/);
      if (pb) return 'postback:' + pb[1] + '|' + pb[2];
    }
    // no link on the row: build the rep reporting page from the appointment id if the row carries one
    const html = tr.innerHTML;
    const a = html.match(/[?&;]a=(\d{5,})/i) || html.match(/appt\w*id\W{1,5}(\d{5,})/i);
    const L = new URLSearchParams(location.search).get('L');
    if (a && L) return absUrl('/RepReporting.aspx?l=' + L + '&a=' + a[1]);
    return '';
  }

  // Only this lead's History counts. Result rows anywhere else on the page
  // (related leads, other leads at the address, etc.) are ignored.
  const HIST_RE = /history/i;
  const OTHER_RE = /related|duplicate|other\s*leads?|household|matching|similar|same\s*(address|phone)|previous\s*leads?/i;
  function sectionLabels(tr) {
    const labels = [];
    const table = tr.closest('table');
    const hdr = headerFor(tr);
    if (hdr) labels.push(hdr.join(' '));
    if (table && table.rows[0] && table.rows[0] !== tr) { const t = clean(table.rows[0].textContent); if (t.length < 80) labels.push(t); }
    let el = table, depth = 0;
    while (el && el !== document.body && depth++ < 8) {
      labels.push((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : ''));
      let sib = el.previousElementSibling, n = 0;
      while (sib && n++ < 3) { const t = clean(sib.textContent); if (t && t.length < 80) labels.push(t); sib = sib.previousElementSibling; }
      el = el.parentElement;
    }
    return labels.filter(l => clean(l));
  }
  function inLeadHistory(tr) {
    for (const l of sectionLabels(tr)) {      // the closest label decides
      if (OTHER_RE.test(l)) return false;
      if (HIST_RE.test(l)) return true;
    }
    return false;
  }

  function scanHistory() {
    const out = [];
    const rows = [...document.querySelectorAll('tr')].filter(r =>
      !r.closest('#' + PANEL_ID) && !r.querySelector('table') && r.cells.length >= 2 && r.cells.length <= 15);
    for (const tr of rows) {
      const cells = [...tr.cells];
      const ci = cells.findIndex(c => { const t = clean(c.textContent); return t.length < 40 && !!resultType(t); });
      if (ci < 0) continue;
      if (!inLeadHistory(tr)) continue;
      if (/(set|deleted|cancel+ed)\s+appointment/i.test(clean(tr.textContent))) continue;
      const type = resultType(cells[ci].textContent);
      const hdr = headerFor(tr);

      // date: the appointment date column if there is one, otherwise the first date on the row
      let date = '', fromApptCol = false;
      if (hdr) {
        const di = hdr.findIndex(h => /appt|appointment/.test(h) && /date/.test(h));
        const m = di >= 0 && cells[di] ? clean(cells[di].textContent).match(DATE_RE) : null;
        if (m) { date = fmtDate(m); fromApptCol = true; }
      }
      if (!date) for (const c of cells) { const m = clean(c.textContent).match(DATE_RE); if (m) { date = fmtDate(m); break; } }

      // DC: the rep column if there is one, otherwise the name next to the result
      let dc = '';
      if (hdr) {
        const ri = hdr.findIndex(h => /\b(rep|dc|consultant|salesperson|sales ?rep|assigned( to)?|done by|user)\b/.test(h));
        if (ri >= 0 && cells[ri]) dc = cleanName(cells[ri].textContent);
      }
      for (let k = ci + 1; k < cells.length && !dc; k++) dc = cleanName(cells[k].textContent);
      for (let k = ci - 1; k >= 0 && !dc; k--) dc = cleanName(cells[k].textContent);

      out.push({ type, date, fromApptCol, dc, link: type === 'ND' ? '' : findResultLink(tr, cells[ci]), row: tr });
    }
    out.sort((a, b) => dateMs(b.date) - dateMs(a.date));
    return dedupe(out).slice(0, MAX_ROWS);
  }

  // The same result can show in more than one place (History notes and Appointment History),
  // with the logged date a day off or the name written "Long, Justin". Each interaction shows once.
  const normDc = s => clean(s).toLowerCase().replace(/[^a-z ,]/g, '').split(/[\s,]+/).filter(Boolean).sort().join(' ');
  const apptId = link => (String(link).match(/[?&]a=(\d+)/i) || [])[1] || '';
  const sameKind = (a, b) => a === b || (a === 'SALE' && b === 'CXL') || (a === 'CXL' && b === 'SALE');
  function dedupe(list) {
    const kept = [];
    for (const e of list) {
      const id = apptId(e.link), dc = normDc(e.dc), ms = dateMs(e.date);
      const dup = kept.find(o =>
        (id && o._id === id) ||                                                   // same appointment
        (sameKind(o.type, e.type) && (
          (dc && o._dc === dc && Math.abs(o._ms - ms) <= (o.type === e.type ? 3 : 60) * 864e5) ||  // same DC: within 3 days, or 60 days for a sale that was cancelled later
          ((!dc || !o._dc) && o._ms === ms))));                                    // same result, same day, a name missing
      if (!dup) { kept.push(Object.assign(e, { _id: id, _dc: dc, _ms: ms })); continue; }
      // a Sale that was later cancelled shows once, as Cancelled Sale, with the sale's date and quote
      if (dup.type !== e.type && (dup.type === 'CXL' || e.type === 'CXL')) {
        const sale = dup.type === 'SALE' ? dup : e;
        dup.type = 'CXL';
        if (sale.date) { dup.date = sale.date; dup._ms = dateMs(sale.date); dup.fromApptCol = sale.fromApptCol; }
        if (sale.link) { dup.link = sale.link; dup._id = apptId(sale.link); }
        if (!dup.dc && e.dc) { dup.dc = e.dc; dup._dc = dc; }
        continue;
      }
      if (!dup.link && e.link) { dup.link = e.link; dup._id = id; }              // keep the best details from both
      if (!dup.dc && e.dc) { dup.dc = e.dc; dup._dc = dc; }
      if (e.date && (!dup.date || (e.fromApptCol && !dup.fromApptCol))) { dup.date = e.date; dup._ms = ms; dup.fromApptCol = e.fromApptCol; }  // appointment date beats logged date
    }
    return kept;
  }

  // ---------- quote from the result page (read in the background) ----------
  const MONEY_RE = /\$?\s*(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d{3,7}(?:\.\d{1,2})?)/;
  const toNum = s => { const m = clean(s).match(MONEY_RE); return m ? parseFloat(m[1].replace(/,/g, '')) : NaN; };
  const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function labelFor(el, doc) {
    const bits = [];
    const id = el.getAttribute('id') || '';
    if (id) { const l = doc.querySelector('label[for="' + id.replace(/"/g, '') + '"]'); if (l) bits.push(clean(l.textContent)); }
    const td = el.closest('td');
    if (td && td.previousElementSibling) bits.push(clean(td.previousElementSibling.textContent));
    let p = el.previousSibling, n = 0;
    while (p && n++ < 3) { const t = clean(p.textContent); if (t) { bits.push(t); break; } p = p.previousSibling; }
    bits.push(id, el.getAttribute('name') || '');
    return bits.join(' ').slice(0, 200);
  }

  function fieldPairs(doc) {
    const pairs = [];
    doc.querySelectorAll('input, select, textarea').forEach(el => {
      const type = (el.getAttribute('type') || 'text').toLowerCase();
      if (/^(hidden|submit|button|image|checkbox|radio|file|password|reset)$/.test(type)) return;
      let val = '';
      if (el.tagName === 'SELECT') { const o = el.querySelector('option[selected]'); val = o ? clean(o.textContent) : ''; }
      else if (el.tagName === 'TEXTAREA') val = clean(el.textContent);
      else val = clean(el.getAttribute('value'));
      if (val) pairs.push({ label: labelFor(el, doc), value: val });
    });
    doc.querySelectorAll('tr').forEach(tr => {
      if (tr.querySelector('table')) return;
      const cs = [...tr.cells].map(c => clean(c.textContent));
      for (let i = 0; i < cs.length - 1; i++) if (cs[i] && cs[i + 1] && cs[i].length < 60) pairs.push({ label: cs[i], value: cs[i + 1] });
    });
    return pairs;
  }

  const BEST_RE = /total\W*(house|project|quote|quoted|price|contract|sale|job)|house\W*quote|grand\W*total|quoted?\W*(price|amount)|total\W*quote|contract\W*(price|amount|total)|sale\W*(price|amount)/i;
  const OK_RE = /quote|price|total|contract|amount/i;
  const SKIP_RE = /per\b|each|unit\s*price|tax|deposit|down|monthly|payment|discount|rebate|commission|financ|rate|apr|term|balance due/i;

  // everything you can read in a row, in order: words, and the numbers in boxes
  function tokensIn(root) {
    const out = [], tw = root.ownerDocument.createTreeWalker(root, 1 | 4);
    let n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) {
        const p = n.parentNode;
        if (p && /^(SCRIPT|STYLE|OPTION|TEXTAREA)$/.test(p.nodeName)) continue;
        const t = clean(n.nodeValue); if (t) out.push(t);
      } else if (n.nodeName === 'INPUT') {
        const hiddenCopy = /display\s*:\s*none|visibility\s*:\s*hidden/i.test(n.getAttribute('style') || '') || /_ClientState$|_Value$/i.test(n.id || '');
        if (!hiddenCopy && /^(text|number|tel|)$/i.test(n.getAttribute('type') || '')) { const v = clean(n.getAttribute('value')); if (v) out.push(v); }
      } else if (n.nodeName === 'SELECT') {
        const o = n.querySelector('option[selected]'); if (o) out.push(clean(o.textContent));
      }
    }
    return out;
  }
  const numTok = t => { const m = String(t).match(/^(?:.*:\s*)?(\d{1,3})$/); return m ? +m[1] : null; };   // "5", "Series 1: 5"
  function doorName(label, n) {
    const kind = /non\W*rba/i.test(label) ? 'non-RbA entry ' : /rba/i.test(label) ? 'RbA entry ' : /patio/i.test(label) ? 'patio ' : /entry/i.test(label) ? 'entry ' : '';
    return n + ' ' + kind + (n === 1 ? 'door' : 'doors');
  }
  // Total House row: # of windows (Series 1, Series 2…), # of doors (Patio / Non-RbA Entry / RbA Entry), $$ amount if sold
  function unitsText(windows, doors) {
    return [windows ? windows + (windows === 1 ? ' window' : ' windows') : '', ...doors].filter(Boolean).join(' + ');
  }

  // RepReporting.aspx has a Total House row and a Total Quoted row for each result type (Demo No Sale, Sale, …);
  // only the section for this result is filled in.
  // Rule: use Total House. If Total House has no windows or doors, use Total Quoted instead.
  function pickHouseOrQuoted(h, q) {
    if (h && h.units) return { quote: h.quote, units: h.units };
    if (q && (q.units || q.quote)) return { quote: q.quote, units: q.units };
    return { quote: h ? h.quote : '', units: '' };
  }

  // 1) by box names: <type>_11/_11_Series2/_12/_12_EntryDoors/_rbaEntryDoorsTotal/_13 = Total House,
  //    <type>_14/_14_Series2/_15/_15_EntryDoors/_rbaEntryDoorsQuoted/_16 = Total Quoted
  function fieldValue(doc, name) {
    const el = doc.querySelector('[name="' + name + '"], [id="' + name + '"]');
    if (!el) return '';
    if (el.tagName === 'SELECT') { const o = el.querySelector('option[selected]'); return o ? clean(o.textContent) : ''; }
    if (el.tagName === 'INPUT') return clean(el.getAttribute('value'));
    return clean(el.textContent);
  }
  const intOf = v => { const m = String(v).match(/^\s*(\d{1,3})\s*$/); return m ? +m[1] : 0; };
  function readNamedRow(doc, p, n, rbaName) {
    const raw = {
      w1: fieldValue(doc, p + '_' + n), w2: fieldValue(doc, p + '_' + n + '_Series2'),
      patio: fieldValue(doc, p + '_' + (n + 1)), entry: fieldValue(doc, p + '_' + (n + 1) + '_EntryDoors'),
      rba: fieldValue(doc, p + '_' + rbaName), amt: fieldValue(doc, p + '_' + (n + 2))
    };
    const windows = intOf(raw.w1) + intOf(raw.w2);
    const doors = [];
    if (intOf(raw.patio)) doors.push(doorName('patio', intOf(raw.patio)));
    if (intOf(raw.entry)) doors.push(doorName('non-rba entry', intOf(raw.entry)));
    if (intOf(raw.rba)) doors.push(doorName('rba entry', intOf(raw.rba)));
    const amount = toNum(raw.amt);
    return { quote: amount > 0 ? money(amount) : '', units: unitsText(windows, doors), filled: Object.values(raw).filter(Boolean).length };
  }
  function parseByFieldNames(doc) {
    const prefixes = new Set();
    doc.querySelectorAll('[name$="_11"], [id$="_11"]').forEach(el => prefixes.add((el.getAttribute('name') || el.id).replace(/_11$/, '')));
    let best = null;
    for (const p of prefixes) {
      const h = readNamedRow(doc, p, 11, 'rbaEntryDoorsTotal');
      const q = readNamedRow(doc, p, 14, 'rbaEntryDoorsQuoted');
      const filled = h.filled + q.filled;
      if (!filled) continue;                                    // a section for another result type: empty
      if (!best || filled > best.filled) best = { h, q, filled };
    }
    return best ? pickHouseOrQuoted(best.h, best.q) : null;
  }

  const hiddenSection = el => { for (let a = el; a && a.getAttribute; a = a.parentElement) if (/display\s*:\s*none/i.test(a.getAttribute('style') || '')) return true; return false; };

  // 2) backup: by the labels on the page (Total House ----> / Total Quoted -->)
  function readRow(cell, startRe) {
    let row = cell;
    for (let k = 0; row && k < 12 && !(/amount\s*if\s*sold/i.test(row.textContent) && /#\s*of\s*windows/i.test(row.textContent)); k++) row = row.parentElement;
    if (!row) return null;
    let t = tokensIn(row);
    const start = t.findIndex(x => startRe.test(x));
    if (start < 0) return null;
    t = t.slice(start);
    const nextRow = t.findIndex((x, i) => i > 0 && /^total\s*(house|quoted)/i.test(x));
    if (nextRow > 0) t = t.slice(0, nextRow);                      // just this one row
    const iw = t.findIndex(x => /#\s*of\s*windows/i.test(x));
    const id = t.findIndex(x => /#\s*of\s*doors/i.test(x));
    const ia = t.findIndex(x => /amount/i.test(x) && /\$|sold|quoted/i.test(x));
    const stopAfter = i => Math.min(...[iw, id, ia, t.length].filter(x => x > i));
    let windows = 0;
    if (iw >= 0) for (let i = iw + 1; i < stopAfter(iw); i++) { const n = numTok(t[i]); if (n !== null) windows += n; }
    const doors = [];
    if (id >= 0) {
      let label = '';
      for (let i = id + 1; i < stopAfter(id); i++) {
        const n = numTok(t[i]);
        if (n === null) { label = t[i]; continue; }
        if (n > 0) doors.push(doorName(/:\s*\d+$/.test(t[i]) ? t[i] : label, n));
        label = '';
      }
    }
    let amount = NaN;
    if (ia >= 0) for (let i = ia + 1; i < stopAfter(ia); i++) { const v = t[i].replace(/^.*(if\s*sold|quoted):?/i, ''); if (/\d/.test(v)) { amount = toNum(v); break; } }
    return { quote: amount > 0 ? money(amount) : '', units: unitsText(windows, doors), filled: (windows ? 1 : 0) + doors.length + (amount > 0 ? 1 : 0) };
  }
  function parseTotalHouse(doc) {
    const cells = [...doc.querySelectorAll('td, th, div, span, label, b, strong, font, p')]
      .filter(el => { const t = clean(el.textContent); return t.length < 30 && /^total\s*(house|quoted)\b/i.test(t); })
      .filter((el, _, all) => !all.some(o => o !== el && el.contains(o)));   // innermost boxes only, in page order
    // pair each Total House row with the Total Quoted row that follows it (same result section)
    const sections = [];
    for (const el of cells) {
      if (/^total\s*house/i.test(clean(el.textContent))) sections.push({ house: el, quoted: null });
      else if (sections.length && !sections[sections.length - 1].quoted) sections[sections.length - 1].quoted = el;
    }
    if (!sections.length) return null;
    let best = null;
    for (const sec of sections) {
      const h = readRow(sec.house, /^total\s*house/i);
      const q = sec.quoted ? readRow(sec.quoted, /^total\s*quoted/i) : null;
      let score = (h ? h.filled : 0) + (q ? q.filled : 0);
      if (hiddenSection(sec.house)) score -= 0.5;              // a hidden section only wins if nothing visible is filled
      if (!best || score > best.score) best = { h, q, score };
    }
    return pickHouseOrQuoted(best.h, best.q);
  }

  function parseQuote(doc) {
    const byName = parseByFieldNames(doc);
    if (byName && (byName.quote || byName.units)) return byName;
    const th = parseTotalHouse(doc);
    if (th) return th;
    return { quote: '', units: '', noTotalHouse: true };   // never guess from other parts of a page
    const pairs = fieldPairs(doc);
    let best = null;
    for (const p of pairs) {
      const n = toNum(p.value);
      if (!(n >= 100) || SKIP_RE.test(p.label)) continue;
      const score = BEST_RE.test(p.label) ? 3 : OK_RE.test(p.label) ? 2 : 0;
      if (!score) continue;
      if (!best || score > best.score || (score === best.score && n > best.n)) best = { n, score };
    }
    // page text with a space between every piece, so "Windows" | "7" | "Doors" don't run together
    const bits = [];
    if (doc.body) {
      const tw = doc.createTreeWalker(doc.body, 4);
      while (tw.nextNode()) { const p = tw.currentNode.parentNode; if (p && /^(SCRIPT|STYLE)$/.test(p.nodeName)) continue; const t = clean(tw.currentNode.nodeValue); if (t) bits.push(t); }
    }
    const text = bits.join(' ');
    if (!best) {
      const m = text.match(/total[^$\d]{0,30}\$?\s*(\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\d{3,7}\.\d{2})/i);
      if (m) best = { n: parseFloat(m[1].replace(/,/g, '')), score: 1 };
    }

    const count = (labelRe, textRe) => {
      // a labeled field wins, even when it says 0
      for (const p of pairs) {
        if (labelRe.test(p.label) && !/price|\$|cost|amount|per\b/i.test(p.label) && /^\d{1,3}$/.test(p.value)) return +p.value;
      }
      const m = text.match(textRe);
      return m ? +m[1] : 0;
    };
    const windows = count(/\bwindows?\b|window\W*(count|qty|quantity)/i, /\b(\d{1,3})\s*(?:total\s*)?windows?\b/i);
    const doors = count(/\b(patio\s*)?doors?\b/i, /\b(\d{1,3})\s*(?:patio\s*|entry\s*|sliding\s*)?doors?\b/i);
    const units = [];
    if (windows) units.push(windows + (windows === 1 ? ' window' : ' windows'));
    if (doors) units.push(doors + (doors === 1 ? ' door' : ' doors'));
    return { quote: best ? money(best.n) : '', units: units.join(' + ') };
  }

  // A fresh, untouched copy of this lead page's form (so the click never sends anything typed on the page)
  let freshForm = null;
  function getFreshForm() {
    if (!freshForm) freshForm = fetch(location.href, { credentials: 'include' }).then(r => r.text()).then(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const form = doc.querySelector('form');
      if (!form) throw new Error('lead page form not found');
      const data = new URLSearchParams();
      form.querySelectorAll('input, select, textarea').forEach(el => {
        const name = el.getAttribute('name');
        if (!name || el.hasAttribute('disabled')) return;
        const t = (el.getAttribute('type') || 'text').toLowerCase();
        if (/^(submit|button|image|file|reset)$/.test(t)) return;
        if (t === 'checkbox' || t === 'radio') { if (el.hasAttribute('checked')) data.append(name, el.getAttribute('value') || 'on'); return; }
        if (el.tagName === 'SELECT') { const o = el.querySelector('option[selected]') || el.querySelector('option'); if (o) data.append(name, o.getAttribute('value') != null ? o.getAttribute('value') : o.textContent); return; }
        data.append(name, el.tagName === 'TEXTAREA' ? el.textContent : (el.getAttribute('value') || ''));
      });
      return { data, action: new URL(form.getAttribute('action') || location.href, location.href).href };
    }).catch(e => { freshForm = null; throw e; });
    return freshForm;
  }

  // addresses on a page that could be the result: frames, pop-ups, redirects, result/report pages
  function nextUrls(html) {
    const out = [];
    const res = [
      /<i?frame[^>]+src\s*=\s*['"]([^'"]+)['"]/gi,
      /(?:radopen|window\.open|location\.href\s*=|location\.replace|navigateUrl["']?\s*[:=])\s*\(?\s*['"]([^'"]+\.aspx[^'"]*)['"]/gi,
      /['"]([^'"\s<>]*(?:RepReport|Result|Quote|Sale)[^'"\s<>]*\.aspx(?:\?[^'"\s<>]*)?)['"]/gi
    ];
    for (const re of res) { let m; while ((m = re.exec(html))) { const u = absUrl(m[1].replace(/&amp;/g, '&').replace(/\\u0026/g, '&')); if (u && !out.includes(u)) out.push(u); } }
    return out;
  }

  // Get the page you'd see after clicking the result, in the background
  async function fetchResultHtml(link) {
    let html;
    if (link.startsWith('postback:')) {
      const [target, arg] = link.slice(9).split('|');
      const f = await getFreshForm();
      const data = new URLSearchParams(f.data);
      data.set('__EVENTTARGET', target);
      data.set('__EVENTARGUMENT', arg || '');
      html = await (await fetch(f.action, { method: 'POST', credentials: 'include', body: data, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })).text();
    } else {
      html = await (await fetch(link, { credentials: 'include' })).text();
    }
    // follow frames / pop-ups (up to 2 steps) until we reach the page with the Total House row
    const tried = new Set([link]);
    for (let hop = 0; hop < 2 && !/total\s*house/i.test(html); hop++) {
      const next = nextUrls(html).filter(u => !tried.has(u)).slice(0, 4);
      if (!next.length) break;
      let found = false;
      for (const u of next) {
        tried.add(u);
        const h = await (await fetch(u, { credentials: 'include' })).text();
        if (/total\s*house/i.test(h)) { html = h; found = true; break; }
        if (!found && hop === 0) html = h;
      }
      if (found) break;
    }
    return html;
  }

  const memo = {};
  function getQuote(url) {
    if (memo[url]) return memo[url];
    let cached = null;
    try { cached = JSON.parse(sessionStorage.getItem('pi5:' + location.search + url) || 'null'); } catch (e) {}
    if (cached) return (memo[url] = Promise.resolve(cached));
    return (memo[url] = fetchResultHtml(url)
      .then(html => {
        const q = parseQuote(new DOMParser().parseFromString(html, 'text/html'));
        if (q.quote) { try { sessionStorage.setItem('pi5:' + location.search + url, JSON.stringify(q)); } catch (e) {} }
        return q;
      })
      .catch(e => { console.warn('[Previous Interactions] quote read failed', url, e); delete memo[url]; return { quote: '', units: '', error: true }; }));
  }

  // ---------- yellow box ----------
  function isYellow(el) {
    const m = getComputedStyle(el).backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
    if (!m || (m[4] !== undefined && +m[4] < 0.5)) return false;
    return +m[1] >= 230 && +m[2] >= 215 && +m[3] <= 170;
  }
  function findYellowBox() {
    const pools = [
      'textarea',
      '[style*="yellow" i], [style*="255, 255, 0"], [style*="#ff0" i], [bgcolor]',
      'div, td, span, p'
    ];
    for (const sel of pools) {
      const list = [...document.querySelectorAll(sel)].slice(0, 4000);
      for (const el of list) {
        if (el.closest('#' + PANEL_ID)) continue;
        if (el.offsetWidth > 120 && isYellow(el)) return el;
      }
    }
    return null;
  }

  // ---------- panel ----------
  function css() {
    if (document.getElementById(PANEL_ID + '-css')) return;
    const s = document.createElement('style');
    s.id = PANEL_ID + '-css';
    s.textContent = `
#${PANEL_ID}{box-sizing:border-box;margin:0 0 4px;padding:5px 8px 6px;background:#fffbe0;border:1px solid #e3c94a;border-left:4px solid #b8860b;
  font:12px/1.45 Tahoma,Verdana,Segoe UI,sans-serif;color:#2b2410;text-align:left}
#${PANEL_ID} .pi-h{font-weight:bold;font-size:12px;color:#7a5a00;margin-bottom:2px}
#${PANEL_ID} .pi-r{display:flex;flex-wrap:wrap;gap:0 10px;align-items:baseline;padding:1px 0}
#${PANEL_ID} .pi-t{font-weight:bold;min-width:104px}
#${PANEL_ID} .pi-SALE{color:#1d7a2e}
#${PANEL_ID} .pi-DNS{color:#b35c00}
#${PANEL_ID} .pi-ND{color:#a3261d}
#${PANEL_ID} .pi-CXL{color:#7a3e9d}
#${PANEL_ID} .pi-q{font-weight:bold}
#${PANEL_ID} .pi-m{color:#8a7d55;font-style:italic}
#${PANEL_ID} a{color:inherit;text-decoration:none}
#${PANEL_ID} a:hover{text-decoration:underline}
#${PANEL_ID}.pi-float{position:fixed;top:8px;right:8px;z-index:99999;max-width:460px;box-shadow:0 2px 8px rgba(0,0,0,.2)}`;
    document.head.appendChild(s);
  }

  function rowHtml(e, q) {
    let quote = '';
    const href = /^https?:/.test(e.link || '') ? e.link : location.href;
    if (e.type !== 'ND') {
      if (!e.link) quote = '<span class="pi-m">no quote link on the result</span>';
      else if (!q) quote = '<span class="pi-m">getting quote…</span>';
      else if (q.quote || q.units) quote = '<a class="pi-q" href="' + esc(href) + '" target="_blank" title="Open the result">' + esc([q.units, q.quote].filter(Boolean).join('  ')) + '</a>';
      else quote = '<a class="pi-m" href="' + esc(href) + '" target="_blank">quote not found</a>';
    }
    return '<div class="pi-r"><span class="pi-t pi-' + e.type + '">' + LABEL[e.type] + '</span>' +
      '<span>' + esc(e.date || 'no date') + '</span>' +
      '<span>' + esc(e.dc || 'DC not listed') + '</span>' + quote + '</div>';
  }

  let lastSig = '', building = false;
  function render(entries, quotes) {
    css();
    const all = document.querySelectorAll('[data-pi-panel]');
    for (let i = 1; i < all.length; i++) all[i].remove();
    let panel = all[0] || null;
    const box = findYellowBox();
    if (!panel) {
      panel = document.createElement('div');
      panel.id = PANEL_ID;
      panel.setAttribute('data-pi-panel', '1');
      if (box && box.parentNode) {
        box.parentNode.insertBefore(panel, box);
        if (box.offsetWidth > 200) panel.style.width = box.offsetWidth + 'px';
      } else {
        panel.className = 'pi-float';
        document.body.appendChild(panel);
      }
    }
    panel.innerHTML = '<div class="pi-h">Previous Interactions</div>' +
      (entries.length ? entries.map((e, i) => rowHtml(e, quotes[i])).join('')
        : '<div class="pi-m">No past Sale, Cancelled Sale, Demo No Sale or No Demo on this lead</div>');
  }

  // ---------- typing it into the yellow box ----------
  // The block always sits at the top of the yellow box, between the header and the dashes:
  //   Previous Interactions:
  //   Sale 10/17/2026 Justin Long - 7 windows $26,039.00
  //   No Demo 08/02/2026 Jane Doe
  //   -----
  // Everything below the dashes is the confirmer's own typing and is never touched.
  const HEAD = 'Previous Interactions:';
  const END = '-----';
  const BLOCK_RE = /[ \t]*Previous Interactions:[\s\S]*?-{5,}[ \t]*(\r?\n)?/g;
  const isTextBox = el => el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|)$/i.test(el.getAttribute('type') || '')));

  function buildBlock(entries, quotes) {
    const lines = entries.map((e, i) => {
      const q = quotes[i] || {};
      const extra = [q.units, q.quote].filter(Boolean).join(' ');
      return [LABEL[e.type], e.date || 'no date', e.dc || 'DC not listed'].join(' ') + (extra ? ' - ' + extra : '');
    });
    return [HEAD, ...lines, END].join('\n') + '\n';
  }

  function setBoxValue(box, v) {
    let viaTelerik = false;
    try {
      const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
      const ctl = box.id && typeof w.$find === 'function' ? w.$find(box.id) : null;
      if (ctl && typeof ctl.set_value === 'function') { ctl.set_value(v); viaTelerik = true; }
    } catch (e) {}
    if (box.value !== v) box.value = v;
    // let Enable+ know the box changed, the same as if someone typed it
    ['input', 'keyup', 'change'].forEach(t => box.dispatchEvent(new Event(t, { bubbles: true })));
    console.log('[Previous Interactions] typed into the yellow box' + (viaTelerik ? ' (Telerik)' : ''));
  }

  // ---------- clearing previous interactions someone typed by hand ----------
  // Removed only when the History has results (so ours replaces them). A line is removed when it is:
  //  - a header on its own: "Previous Interactions:", "PREV INT", "Prev:", "Previous results - none"
  //  - starts with Prev/Previous and names a result: "Prev DNS Neera 4w"
  //  - starts with a result (or a date then a result) and has a date: "DNS 3/26/25 Neera", "3/26/25 - Sale - Scott"
  //  - right under a typed header and names a result: "3/26/25 Neera Chetty DNS 4 windows"
  // Everything else (regular notes, "11/20 HO said sale pending…", Set By, window details) stays.
  const TERM = '(?:cancel+(?:ed)?\\s*sale|sale\\s*cancel+(?:ed)?|cxl(?:\\s*sale)?|demo\\s*no\\s*sale|d\\.?n\\.?s\\.?|no\\s*demo|n\\.?\\/?d\\.?|sale|sold)';
  const DATE = '\\d{1,2}\\/\\d{1,2}(?:\\/\\d{2,4})?';
  const HAS_DATE = new RegExp('\\b' + DATE + '\\b');
  const ANY_RESULT = new RegExp('(?:^|[^a-z0-9])' + TERM + '(?![a-z0-9])', 'i');
  const STARTS_WITH_RESULT = new RegExp('^(?:' + DATE + '\\s*[-:,|]?\\s*)?' + TERM + '(?![a-z0-9])', 'i');
  const PREV_START = /^prev(?:ious)?\b\.?/i;
  const HEADER_ONLY = /^(?:prev(?:ious)?\.?(?:\s*(?:interactions?|int\.?|results?|appts?|appointments?|history))?|p\.?\s*i\.?)\s*[:\-=]*\s*(?:none|n\/a|na)?\s*[:\-]*\s*$/i;

  function removeTypedInteractions(text) {
    const out = [];
    let inGroup = false, removed = 0;
    for (const raw of text.split(/\r?\n/)) {
      const t = raw.replace(/^[\s*•·>\-–—]+/, '').trim();
      if (!t) { inGroup = false; out.push(raw); continue; }
      const isHeader = HEADER_ONLY.test(t);
      const isPrev = !isHeader && t.length < 160 && (
        (PREV_START.test(t) && ANY_RESULT.test(t)) ||
        (HAS_DATE.test(t) && STARTS_WITH_RESULT.test(t)) ||
        (inGroup && ANY_RESULT.test(t)));
      if (isHeader || isPrev) { removed++; if (isHeader) inGroup = true; continue; }   // only a typed header starts a group
      inGroup = false;
      out.push(raw);
    }
    return { text: out.join('\n').replace(/\n{3,}/g, '\n\n'), removed };
  }

  const leadId = () => new URLSearchParams(location.search).get('L') || '';
  const gmGet = (k, d) => { try { return typeof GM_getValue === 'function' ? GM_getValue(k, d) : d; } catch (e) { return d; } };
  const gmSet = (k, v) => { try { if (typeof GM_setValue === 'function') GM_setValue(k, v); } catch (e) {} };

  let waitingForBlur = false;
  function writeBlock(box, block) {
    // never write while someone is typing in the box; do it as soon as they click out
    if (document.activeElement === box) {
      if (!waitingForBlur) { waitingForBlur = true; box.addEventListener('blur', () => { waitingForBlur = false; setTimeout(run, 50); }, { once: true }); }
      return;
    }
    if (leadId() !== initialLeadId || gmGet('sixx-company-updates-enabled-v1',true)!==true) return;
    const cur = box.value || '';
    let rest = cur.replace(BLOCK_RE, '');
    // when we have results to write, clear out previous interactions someone typed by hand (unless undone on this lead)
    let cleaned = 0;
    if (block && !gmGet('pi-keep-typed:' + leadId(), false)) {
      const r = removeTypedInteractions(rest);
      rest = r.text; cleaned = r.removed;
    }
    // a header with no dashes that we couldn't clear — leave the box alone rather than risk a second copy
    if (rest.includes(HEAD)) { console.warn('[Previous Interactions] header found without the ----- line; not changing the yellow box'); return; }
    const next = block ? block + rest.replace(/^\s+/, '') : rest.replace(/^\s+/, '');
    if (next === cur) return;   // already up to date: nothing to change
    if (next !== cur) {
      gmSet('pi-backup:' + leadId(), { text: cur, at: new Date().toLocaleString() });   // for "undo cleanup"
      console.log('[Previous Interactions] cleared ' + cleaned + ' typed previous-interaction line(s)');
    }
    setBoxValue(box, next);
  }

  // Red banner at the top: "Previous interaction found", shown once per lead for 5 seconds
  let bannerShown = false;
  function unusedCompanyFoundBanner() {
    if (bannerShown) return;
    bannerShown = true;
    const b = document.createElement('div');
    b.id = PANEL_ID + '-banner';
    b.setAttribute('role', 'status');
    b.textContent = 'Previous interaction found';
    b.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;' +
      'background:#c62828;color:#fff;font:bold 16px/1.3 Tahoma,Verdana,Segoe UI,sans-serif;padding:10px 22px;' +
      'border-radius:6px;box-shadow:0 3px 12px rgba(0,0,0,.3);transition:opacity .4s;pointer-events:none';
    document.body.appendChild(b);
    setTimeout(() => { b.style.opacity = '0'; setTimeout(() => b.remove(), 450); }, 5000);
  }

  let crFinished = null;      // set when Contract Ready is done (or not needed)
  let crNeeded = false, crDecidedRes = null;
  const crDecided = new Promise(r => { crDecidedRes = r; });   // resolves once we know whether Contract Ready has work to do
  async function run() {
    if (building || leadId() !== initialLeadId || gmGet('sixx-company-updates-enabled-v1',true)!==true) return;
    building = true;
    try {
      const entries = scanHistory();
      if (entries.length) showFoundBanner();
      const box = findYellowBox();
      const quotes = await Promise.all(entries.map(e => (e.type !== 'ND' && e.link) ? getQuote(e.link) : null));
      // let Contract Ready save first (only waits when it actually has something to fix)
      await Promise.race([crDecided, new Promise(r => setTimeout(r, 2500))]);
      if (crNeeded && crFinished) await Promise.race([crFinished, new Promise(r => setTimeout(r, 20000))]);
      // no separate box on the page anymore: everything goes in the yellow box only
      document.querySelectorAll('[data-pi-panel]').forEach(p => p.remove());
      if (isTextBox(box)) {
        if (entries.length) writeBlock(box, buildBlock(entries, quotes));
        // An empty/partially loaded grid must not erase an existing summary.   // nothing in this lead's History: remove an old block
      }
      console.log('[Previous Interactions ' + VERSION + ']', entries.map((e, i) => ({ type: e.type, date: e.date, dc: e.dc, link: e.link, quote: quotes[i] })));
    } catch (e) {
      console.error('[Previous Interactions] error', e);
    } finally { building = false; }
  }

  // =====================================================================
  // Contract-ready names
  // "Albert & Alva LaMontauge" -> First Albert, Last LaMontauge, 2nd Party Alva LaMontauge,
  // with proper capitals and no stray punctuation. One click on the lead, no trip to the edit screen.
  // =====================================================================
  const NAME_SEP = /\s*&\s*|\s+and\s+|\s+\+\s+|\s*\/\s*/i;
  const TITLE_RE = /^(?:mr|mrs|ms|miss|dr)\.?(?:\s+|$)/i;
  // not a real name: blanks, junk, or just a title like "Mrs" / "Mr." / "wife"
  const PLACEHOLDER_RE = /^(?:sho|show|n\/?a|na|none|x+|-+|\.+|same|tbd|unknown|\?+|mr|mrs|ms|miss|mister|missus|dr|sir|madam|wife|husband|spouse|partner|son|daughter)\.?$/i;
  const FIELD_LABELS = { first: 'First Name', last: 'Last Name', first2: '2nd Party First Name', last2: '2nd Party Last Name' };
  const ADDRESS_LABELS = { address: 'Address', city: 'City', state: 'State' };

  // street: "45 warren st" -> "45 Warren St", "123 ne 5th ave apt 4b" -> "123 NE 5th Ave Apt 4B"
  function properAddressWord(w, isStreet) {
    const core = w.replace(/[.,]+$/, '');
    if (/^\d+(st|nd|rd|th)$/i.test(core)) return w.toLowerCase();                 // 1st, 22nd, 5th
    if (/^#?\d+[a-z]?$/i.test(core) || /^\d/.test(core)) return w.toUpperCase();  // 45, 4B, #12A
    if (isStreet && /^(n|s|e|w|ne|nw|se|sw)$/i.test(core)) return w.toUpperCase(); // directions
    if (/^p\.?o\.?$/i.test(core)) return 'PO';
    if (/[a-z]/.test(w) && /[A-Z]/.test(w)) return w;                                // McArthur, LaSalle stay as typed
    return w.toLowerCase()
      .replace(/(^|[-'’\/])([a-z])/g, (m, a, b) => a + b.toUpperCase())
      .replace(/^Mc([a-z])/, (m, c) => 'Mc' + c.toUpperCase());
  }
  function properAddress(s, isStreet) {
    const t = String(s || '').replace(/\s+/g, ' ').trim().replace(/^[\s,.]+|[\s,]+$/g, '');
    const allCaps = !/[a-z]/.test(t);
    return t.split(' ').filter(Boolean).map(w => {
      const SUFFIX = /^(st|ave|av|rd|dr|ln|ct|blvd|pl|hwy|pkwy|cir|ter|trl|cres|apt|ste|unit|way|sq|pt)\.?$/i;
      if (!allCaps && /^[A-Z]{2,4}\.?$/.test(w) && !SUFFIX.test(w)) return w;   // "7 Line EHS", "RR 2": abbreviations stay (ST/AVE/RD still become St/Ave/Rd)
      return properAddressWord(w, isStreet);
    }).join(' ');
  }
  const wordsOff = s => String(s || '').split(/\s+/).some(w => {
    const core = w.replace(/[^A-Za-z]/g, '');
    if (core.length < 2 || /\d/.test(w) || /^(n|s|e|w|ne|nw|se|sw|po|apt|ste)$/i.test(core)) return false;
    if (core === core.toUpperCase() && core.length <= 4 && /[a-z]/.test(String(s))) return false;   // abbreviation in a normal-case line
    return core === core.toLowerCase() || core === core.toUpperCase();
  });
  // the street and "City, ST ZIP" lines shown under the name on the lead
  function addressLines(link) {
    const box = link.closest('td, th, div, li, p') || link.parentElement;
    const lines = (box.innerText || box.textContent || '').split(/\n+/).map(clean).filter(Boolean);
    const name = clean(link.textContent);
    let ni = lines.findIndex(l => l.indexOf(name) === 0 || l.indexOf(name) > -1);
    if (ni < 0) ni = 0;
    const rest = lines.slice(ni + 1, ni + 5);
    const ci = rest.findIndex(l => /,?\s*[A-Za-z]{2},?\s+(?:\d{5}|[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d)/.test(l));
    if (ci < 0) return null;
    return { street: ci >= 1 ? rest[ci - 1] : '', cityLine: rest[ci] };
  }
  function addressLooksOff(link) {
    const a = addressLines(link);
    if (!a) return false;
    const m = a.cityLine.match(/^(.*?),?\s*([A-Za-z]{2}),?\s+(?:\d{5}|[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d)/);
    return wordsOff(a.street) || (m && (wordsOff(m[1]) || m[2] !== m[2].toUpperCase()));
  }

  function properWord(w) {
    if (!w) return w;
    if (/^(?:ii|iii|iv)$/i.test(w)) return w.toUpperCase();
    if (/^(?:jr|sr)\.?$/i.test(w)) return w.charAt(0).toUpperCase() + w.slice(1, 2).toLowerCase();
    if (/^O[A-Z][a-z]{2,}$/.test(w)) return "O'" + w.slice(1);                                   // OKeefe -> O'Keefe, OBrien -> O'Brien
    if (/[a-z]/.test(w) && /[A-Z]/.test(w)) return w.charAt(0).toUpperCase() + w.slice(1);   // LaMontauge, McDonald stay as typed
    return w.toLowerCase()
      .replace(/(^|[-'’])([a-z])/g, (m, a, b) => a + b.toUpperCase())
      .replace(/^Mc([a-z])/, (m, c) => 'Mc' + c.toUpperCase());
  }
  function properName(s) {
    let t = String(s || '').replace(/[^A-Za-z\s'’\-.]/g, ' ').replace(/\s+/g, ' ').trim();
    while (TITLE_RE.test(t)) t = t.replace(TITLE_RE, '').trim();
    t = t.replace(/^[\s.'’\-]+|[\s.'’\-]+$/g, '').replace(/\s+/g, ' ');
    return t.split(' ').filter(Boolean).map(properWord).join(' ');
  }
  function nameLooksOff(text) {
    const t = clean(text).replace(/\+$/, '').trim();
    if (!t) return false;
    if (NAME_SEP.test(t) || /[^A-Za-z\s'’\-.]/.test(t) || /\bO[A-Z][a-z]{2,}\b/.test(t)) return true;
    return t.split(' ').some(w => w.length > 1 && (w === w.toLowerCase() || w === w.toUpperCase()) && !/^(?:ii|iii|iv)$/i.test(w));
  }

  // what the fields should say
  // two-word first names that are really one first name: left together
  const DOUBLE_FIRST = new Set(('mary ann,maryann,mary anne,mary beth,mary jo,mary kay,mary lou,mary ellen,mary jane,mary grace,mary kate,mary catherine,mary margaret,mary alice,mary louise,mary rose,mary frances,mary elizabeth,mary helen,' +
    'jo ann,jo anne,joann,lee ann,lee anne,leigh ann,ann marie,anne marie,anna marie,ana maria,anna maria,rose marie,rosa maria,jean marie,sue ellen,sarah jane,sara jane,betty jo,betty lou,peggy sue,lou ann,' +
    'billy joe,billy jo,billy bob,bobby joe,bobby jo,jimmy joe,john paul,john michael,jean paul,jean claude,jean pierre,jean luc,jean marc,' +
    'maria elena,maria teresa,maria jose,maria luisa,maria del carmen,maria de jesus,maria guadalupe,maria isabel,maria fernanda,maria cristina,maria eugenia,maria victoria,luz maria,ana lucia,ana sofia,' +
    'jose luis,jose antonio,jose manuel,jose maria,jose carlos,jose angel,juan carlos,juan pablo,juan jose,juan manuel,juan antonio,juan luis,miguel angel,luis alberto,luis miguel,luis fernando,' +
    'la toya,la donna,de andre,de shawn,de wayne,da shawn,le roy,mc kenzie,san juana').split(','));
  // "Kathleen Pormento" in First Name -> First "Kathleen", "Pormento" goes in front of the last name; a middle initial is dropped
  function splitFirst(first, last) {
    const w = first.split(' ').filter(Boolean);
    if (w.length < 2) return { first, last };
    if (DOUBLE_FIRST.has(w.slice(0, 2).join(' ').toLowerCase()) && w.length === 2) return { first, last };
    if (DOUBLE_FIRST.has(w.slice(0, 3).join(' ').toLowerCase()) && w.length === 3) return { first, last };
    const keep = DOUBLE_FIRST.has(w.slice(0, 2).join(' ').toLowerCase()) ? 2 : 1;
    const moved = w.slice(keep).filter(x => !/^[A-Za-z]\.?$/.test(x));   // middle initials are dropped
    return { first: w.slice(0, keep).join(' '), last: [moved.join(' '), last].filter(Boolean).join(' ') };
  }
  function planNameFix(f) {
    const cur = { first: clean(f.first), last: clean(f.last), first2: clean(f.first2), last2: clean(f.last2) };
    const parts = cur.first.split(NAME_SEP).map(properName).filter(Boolean);
    if (!parts.length) return { empty: true, cur };
    if (parts.length > 2) return { unsure: true, cur };
    const one = splitFirst(parts[0], properName(cur.last) || cur.last);
    const next = Object.assign({}, cur, { first: one.first, last: one.last });
    const blank2 = v => !v || PLACEHOLDER_RE.test(v);
    // 2nd party is free to fill when its first name is blank/junk/a title and its last name is blank, junk, or the same last name
    const sameLast = v => v && (v.toLowerCase() === cur.last.toLowerCase() || v.toLowerCase() === (properName(cur.last) || '').toLowerCase());
    const free2 = blank2(cur.first2) && (blank2(cur.last2) || sameLast(cur.last2) || cur.first2.toLowerCase() === cur.last2.toLowerCase());
    if (parts.length === 2) {
      const sp = parts[1].split(' ');
      const f2 = sp[0], l2 = sp.length > 1 ? sp.slice(1).join(' ') : next.last;
      if (!free2 && cur.first2.toLowerCase() !== f2.toLowerCase()) return { conflict: true, cur, f2 };
      next.first2 = f2; next.last2 = l2;
    } else if (!blank2(cur.first2)) {
      next.first2 = properName(cur.first2) || cur.first2;
      next.last2 = properName(cur.last2) || cur.last2;
    }
    return { cur, next, changes: Object.keys(next).filter(k => next[k] !== cur[k]) };
  }
  // quick preview from the name on the lead ("Albert & Alva LaMontauge")
  function previewFromLink(text) {
    const t = clean(text).replace(/\+$/, '').trim();
    const parts = t.split(NAME_SEP).map(properName).filter(Boolean);
    if (parts.length === 2) {
      const a = parts[0].split(' '), b = parts[1].split(' ');
      const last = b.length > 1 ? b.slice(1).join(' ') : (a.length > 1 ? a.slice(1).join(' ') : '');
      return (a[0] + ' ' + (a.length > 1 && b.length === 1 ? a.slice(1).join(' ') : last)).trim() + '  ·  2nd party: ' + (b[0] + ' ' + last).trim();
    }
    return parts.join(' ');
  }

  // the customer's name link: a link whose next couple of lines are the street and "City, ST 12345"
  function textAfter(a, max) {
    let out = '';
    const doc = a.ownerDocument;
    const box = a.closest('td, th, div, li, p') || a.parentElement;
    const tw = doc.createTreeWalker(box, 4);
    let started = false, n;
    while ((n = tw.nextNode())) {
      if (!started) { if (a.contains(n)) continue; if (a.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING) started = true; else continue; }
      out += ' ' + n.nodeValue;
      if (out.length > max) break;
    }
    return clean(out);
  }
  function findNameLink() {
    const zip = /\b[A-Za-z]{2},?\s+(?:\d{5}|[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d)\b/;   // US ZIP or Canadian postal code
    let best = null;
    for (const a of document.querySelectorAll('a')) {
      const t = clean(a.textContent);
      if (!t || t.length > 70 || !/^[A-Za-z][A-Za-z\s&'’.\-\/+,]*$/.test(t) || a.closest('[id^="' + PANEL_ID + '"]')) continue;
      if (!/[A-Za-z]{2,}/.test(t) || /^(edit|view|save|cancel|delete|history|notes?|map|directions)$/i.test(t)) continue;
      const after = textAfter(a, 160);
      if (zip.test(after) && /\d/.test(after.split(zip)[0] || after)) return a;     // street number then City, ST ZIP right after the name
      if (!best && zip.test(after)) best = a;
    }
    return best;
  }
  function linkTarget(a) {
    const href = a.getAttribute('href') || '';
    const js = (a.getAttribute('onclick') || '') + ' ' + href;
    let u = '';
    if (href && !/^(javascript:|#)/i.test(href)) u = href;
    else { const m = js.match(/['"]([^'"\s]+\.aspx[^'"\s]*|\/[A-Za-z][^'"\s]*\?[^'"\s]*)['"]/); if (m) u = m[1].replace(/&amp;/g, '&'); }
    if (!u) return '';
    try { const x = new URL(u, location.href); return x.origin === location.origin ? x.href : ''; } catch (e) { return ''; }
  }

  // ----- finding the boxes under their labels on the edit screen -----
  const textInputs = doc => [...doc.querySelectorAll('input')].filter(i => /^(text|)$/i.test(i.getAttribute('type') || ''));
  function labelEls(doc, label) {
    const want = label.toLowerCase();
    const els = [...doc.querySelectorAll('td, th, span, div, b, strong, label, font, p')]
      .filter(el => clean(el.textContent).replace(/:$/, '').toLowerCase() === want && !el.querySelector('input, select, textarea'));
    return els.filter(el => !els.some(o => o !== el && el.contains(o)));
  }
  function inputUnderLabel(doc, label) {
    for (const L of labelEls(doc, label)) {
      const r = L.getBoundingClientRect();
      if (r.width || r.height) {
        // by position: the box in the row right under the label, starting at or a little right of it
        // the first row of boxes under the label, then the box that starts under the label
        const cands = textInputs(doc).map(i => ({ i, q: i.getBoundingClientRect() }))
          .filter(({ q }) => q.width && q.top >= r.bottom - 6 && q.top <= r.bottom + 80 && q.left >= r.left - 30 && q.left < r.right);
        if (cands.length) {
          const top = Math.min(...cands.map(c => c.q.top));
          const row = cands.filter(c => c.q.top <= top + 8).sort((x, y) => Math.abs(x.q.left - r.left) - Math.abs(y.q.left - r.left));
          return row[0].i;
        }
      }
      // by table position (when the screen isn't laid out yet)
      const td = L.closest('td, th'), tr = td && td.parentElement;
      if (tr && tr.tagName === 'TR') {
        let col = 0;
        for (const c of tr.cells) { if (c === td) break; col += c.colSpan || 1; }
        for (let n = tr.nextElementSibling, k = 0; n && k < 2; n = n.nextElementSibling, k++) {
          let at = 0;
          for (const c of n.cells || []) {
            if (at + (c.colSpan || 1) > col) { const i = c.querySelector('input'); if (i) return i; break; }
            at += c.colSpan || 1;
          }
        }
      }
    }
    return null;
  }
  // EditLead's real box names (from the debug info); the label search below is the backup
  // Each box exists twice on EditLead (e.g. FirstName and FirstNameFinalStep); the one you see and edit is the FinalStep one.
  const BOX_NAMES = {
    first: ['FirstNameFinalStep', 'FirstName'], last: ['LastNameFinalStep', 'LastName'],
    first2: ['SecondPartyFirstNameFinalStep', 'SecondPartyFirstName'], last2: ['SecondPartyLastNameFinalStep', 'SecondPartyLastName'],
    address: ['AddressFinalStep', 'Address'], city: ['CityFinalStep', 'City'], state: ['StateFinalStep', 'State']
  };
  const byName = (doc, n) => doc.querySelector('input[name="' + n + '"], input[id="' + n + '"], select[name="' + n + '"], select[id="' + n + '"]');
  const boxShows = el => { try { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; } catch (e) { return false; } };
  function editFieldsByName(doc) {
    const out = {};
    for (const k in BOX_NAMES) {
      const c = BOX_NAMES[k].map(n => byName(doc, n)).filter(Boolean);
      // the box on screen wins; then one that has the lead's value; then whichever exists
      out[k] = c.find(boxShows) || c.find(el => clean(el.value)) || c[0];
    }
    return out.first && out.last && out.first2 && out.last2 ? out : null;
  }
  // the same box can appear twice (e.g. City and CityFinalStep): keep them in step
  function twinsOf(doc, k, el) {
    return (BOX_NAMES[k] || []).map(n => byName(doc, n)).filter(x => x && x !== el);
  }
  function editFields(doc) {
    const named = editFieldsByName(doc);
    if (named) {
      for (const k in named) if (!boxShows(named[k])) {
        const lab = inputUnderLabel(doc, (FIELD_LABELS[k] || ADDRESS_LABELS[k]));
        if (lab && boxShows(lab)) named[k] = lab;
      }
      return named;
    }
    const out = {};
    for (const k in FIELD_LABELS) out[k] = inputUnderLabel(doc, FIELD_LABELS[k]);
    if (!(out.first && out.last && out.first2 && out.last2)) return null;
    for (const k in ADDRESS_LABELS) { const i = inputUnderLabel(doc, ADDRESS_LABELS[k]); if (i) out[k] = i; }
    return out;
  }
  function saveButton(doc, fields) {
    const upd = doc.getElementById('updateButton');
    if (upd) return upd;
    return saveButtonByText(doc, fields);
  }
  function saveButtonByText(doc, fields) {
    // look near the name boxes first, then the whole screen
    let scope = fields.first;
    while (scope && scope.parentElement && !(scope.contains(fields.first2) && scope.querySelector('input[type=submit], input[type=button], input[type=image], button'))) scope = scope.parentElement;
    for (const root of [scope, doc]) {
      if (!root) continue;
      const btns = [...root.querySelectorAll('input[type=submit], input[type=button], input[type=image], button, a')]
        .map(b => ({ b, t: clean(b.value || b.getAttribute('value') || b.textContent || b.getAttribute('alt') || b.getAttribute('title') || '') }))
        .filter(x => x.t && x.t.length < 30);
      const ok = x => !/logout|log off|cancel|delete|back|continue|store|appointment|note/i.test(x.t + ' ' + (x.b.id || ''));
      const hit = btns.find(x => ok(x) && /^(save|update|save changes|update lead|save lead|submit)$/i.test(x.t)) || btns.find(x => ok(x) && /\b(save|update|submit)\b/i.test(x.t));
      if (hit) return hit.b;
    }
    return null;
  }
  function setField(input, value) {
    const w = input.ownerDocument.defaultView || window;
    input.focus && input.focus();
    input.value = value;
    ['input', 'change', 'blur'].forEach(t => input.dispatchEvent(new w.Event(t, { bubbles: true })));
    input.style.backgroundColor = '#d9f7d9';
  }

  // the edit screen: on this page already (shown by clicking the name), or its own page (loaded out of sight)
  function waitFor(fn, ms) {
    return new Promise(res => { const t0 = Date.now(); (function poll() { const v = fn(); if (v || Date.now() - t0 > ms) res(v); else setTimeout(poll, 80); })(); });
  }
  function loadFrame(url) {
    return new Promise((res, rej) => {
      const f = document.createElement('iframe');
      f.id = PANEL_ID + '-edit';
      f.style.cssText = 'position:fixed;left:-20000px;top:0;width:1400px;height:1000px;border:0;opacity:0;pointer-events:none';
      f.setAttribute('sandbox', 'allow-forms allow-scripts allow-same-origin');   // no pop-ups, can't reload the lead
      let done = false;
      const ok = () => { if (!done) { done = true; clearTimeout(timer); clearInterval(poll); res(f); } };
      const timer = setTimeout(() => { if (!done) { done = true; clearInterval(poll); f.remove(); rej(new Error('edit screen took too long to open')); } }, 25000);
      f.addEventListener('load', ok, { once: true });
      if(new URL(url,location.href).origin!==location.origin){clearTimeout(timer);return rej(new Error('Unexpected edit origin'));}
      f.src = url;
      document.body.appendChild(f);
      const poll = setInterval(() => {
        try { const d = f.contentDocument; if (d && d.location.href !== 'about:blank' && d.readyState !== 'loading') ok(); } catch (e) {}
      }, 40);
    });
  }
  async function openEditScreen(link) {
    let fields = editFields(document);
    if (fields && fields.first.getBoundingClientRect().width) return { doc: document, fields, frame: null };
    const url = linkTarget(link);
    if (url && !/^\/lead\/?$/i.test(new URL(url).pathname)) {
      const frame = await loadFrame(url);
      fields = await waitFor(() => editFields(frame.contentDocument), 4000);
      return fields ? { doc: frame.contentDocument, fields, frame } : null;
    }
    link.click();                                   // same as clicking the name: shows the edit screen
    fields = await waitFor(() => { const f = editFields(document); return f && f.first.getBoundingClientRect().width ? f : null; }, 6000) || editFields(document);
    return fields ? { doc: document, fields, frame: null } : null;
  }

  // ---------- automatic: fix it in the background when the lead opens ----------
  let crStatus = 'not run';
  // Contract Ready banner: a quick red banner like "Previous interaction found" (orange only if Enable+ refuses the save)
  let crBannerTimer = null;
  function unusedCompanyContractBanner(text, mode) {     // mode: 'busy' (the quick banner) | 'done' (nothing extra) | 'warn' | 'hide'
    let b = document.getElementById(PANEL_ID + '-crbanner');
    if (mode === 'hide-now') { if (b) b.remove(); return; }
    if (mode === 'hide' || mode === 'done') return;
    if (!b) { b = document.createElement('div'); b.id = PANEL_ID + '-crbanner'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    const below = document.getElementById(PANEL_ID + '-banner');   // sit under "Previous interaction found" if it's showing
    b.textContent = mode === 'busy' ? 'Contract ready' : text;
    b.style.cssText = 'position:fixed;top:' + (below ? '58px' : '12px') + ';left:50%;transform:translateX(-50%);z-index:2147483647;' +
      'background:' + (mode === 'warn' ? '#b35c00' : '#c62828') + ';color:#fff;font:bold 16px/1.3 Tahoma,Verdana,Segoe UI,sans-serif;padding:10px 22px;' +
      'border-radius:6px;box-shadow:0 3px 12px rgba(0,0,0,.3);transition:opacity .4s;pointer-events:none;max-width:80%;text-align:center';
    clearTimeout(crBannerTimer);
    crBannerTimer = setTimeout(() => { b.style.opacity = '0'; setTimeout(() => b.remove(), 450); }, mode === 'warn' ? 7000 : 5000);
  }
  const showDoneBanner = (text, warn) => crBanner(text, warn ? 'warn' : 'done');
  const REFUSAL_RE = /please|required|must|invalid|error|enter |select |missing|not valid|cannot|can't|failed/i;

  // show the fixed name/address on the lead without reloading the page (so nothing being typed is lost)
  function updateLeadText(link, oldVals, newVals) {
    const box = link.closest('td, th, div, li, p') || link.parentElement;
    const swap = (from, to) => {
      if (!from || !to || from === to) return;
      const tw = document.createTreeWalker(box, 4);
      let n;
      while ((n = tw.nextNode())) if (n.nodeValue.includes(from)) { n.nodeValue = n.nodeValue.replace(from, to); return; }
    };
    swap(oldVals.first + ' ' + oldVals.last, newVals.first + ' ' + newVals.last);
    swap(oldVals.address, newVals.address);
    swap(oldVals.city, newVals.city);
    if (oldVals.state !== newVals.state) swap(', ' + oldVals.state + ' ', ', ' + newVals.state + ' ');
  }

  // what was found on the edit screen (for the debug info)
  function describeEdit(doc, f, save) {
    const d = { boxes: {}, save: save ? save.outerHTML.slice(0, 300) : 'not found' };
    for (const k of Object.keys(f || {})) if (f[k]) d.boxes[k] = (f[k].name || f[k].id || '?') + ' = ' + JSON.stringify(f[k].value);
    d.buttons = [...doc.querySelectorAll('input[type=submit], input[type=button], input[type=image], button, a[onclick], a[href^="javascript"]')]
      .map(b => clean(b.value || b.textContent || b.getAttribute('alt') || '') + '  ' + b.outerHTML.slice(0, 160)).filter(x => x.trim()).slice(0, 25);
    return d;
  }
  // keep the edit screen quiet: OK any "are you sure?" and swallow pop-up messages
  function quietFrame(frame) {
    try {
      const w = frame.contentWindow, msgs = [];
      if (w.__piQuiet) return w.__piQuiet;
      w.__piQuiet = msgs;
      w.confirm = m => { msgs.push('confirm: ' + m); return false; }; // Never silently accept an unexpected confirmation.
      w.alert = m => { msgs.push('alert: ' + m); };
      w.close = () => { msgs.push('closed'); };
      // after saving, the edit screen may try to refresh the lead it was opened from: point that at itself instead,
      // so the lead never reloads under you (anything typed in the yellow box stays)
      try { w.parent = w; } catch (e) {}
      try { w.opener = null; } catch (e) {}
      const net = msgs.net = { pending: 0, done: 0 };
      try {
        const X = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
        if (X) { const send = X.send; X.send = function () { net.pending++; this.addEventListener('loadend', () => { net.pending--; net.done++; }); return send.apply(this, arguments); }; }
        if (w.fetch) { const f0 = w.fetch; w.fetch = function () { net.pending++; return f0.apply(this, arguments).finally(() => { net.pending--; net.done++; }); }; }
      } catch (e) {}
      return msgs;
    } catch (e) { return []; }
  }

  // ----- going through the edit screen the way a person does: update/continue, then Submit -----
  const isVisible = el => {
    try { const r = el.getBoundingClientRect(), cs = el.ownerDocument.defaultView.getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; } catch (e) { return false; }
  };
  const btnText = b => clean(b.value || b.textContent || b.getAttribute('alt') || b.getAttribute('title') || '');
  const clickables = doc => {
    const els = [...doc.querySelectorAll('button, input[type=submit], input[type=button], input[type=image], a, [onclick], [role=button], [class*="btn" i], [class*="button" i]')];
    // also plain boxes that just say a button word (some screens wire their buttons up without an onclick)
    doc.querySelectorAll('div, span, td, li').forEach(el => { if (!el.children.length && /^(submit|save|update\s*\/\s*continue|continue)$/i.test(clean(el.textContent))) els.push(el); });
    return [...new Set(els)].filter(b => isVisible(b) && !b.disabled && btnText(b).length < 40);
  };
  const BAD_BTN = /logout|log off|cancel|delete|back|store|edit|appointment|note|close/i;
  const STEP_BTNS = [/^submit$/i, /update\s*\/\s*continue|update\s*(and|&)\s*continue|save\s*\/\s*continue/i, /^(save|update|save changes|update lead)$/i, /^continue$/i];
  function nextButton(doc) {
    const list = clickables(doc).filter(b => !BAD_BTN.test(btnText(b) + ' ' + (b.id || '')));
    for (const re of STEP_BTNS) { const b = list.find(x => re.test(btnText(x))); if (b) return b; }
    return null;
  }
  function handlerCode(win, el) {
    const m = (el.getAttribute('onclick') || '').match(/([A-Za-z_$][\w$]*)\s*\(/);
    if (!m) return '';
    try { const fn = win[m[1]]; return typeof fn === 'function' ? String(fn).slice(0, 1500) : ''; } catch (e) { return ''; }
  }
  const screenSig = doc => { try { return clickables(doc).map(btnText).join('|') + '#' + clean((doc.body || {}).innerText || '').length; } catch (e) { return 'gone'; } };
  async function submitEdit(frame, detail) {
    const steps = [];
    const logs = new Set();
    for (let step = 0; step < 3; step++) {
      const doc = frame.contentDocument, win = frame.contentWindow;
      logs.add(quietFrame(frame));
      const b = nextButton(doc);
      if (!b) break;
      const label = btnText(b);
      steps.push({ clicked: label, html: b.outerHTML.slice(0, 200), code: handlerCode(win, b) });
      const before = screenSig(doc);
      const q = quietFrame(frame), nMsgs = q.length, net = q.net || { pending: 0, done: 0 }, netBefore = net.done;
      let reloaded = false;
      frame.addEventListener('load', () => { reloaded = true; }, { once: true });
      b.click();
      // done as soon as: the save request comes back, a message pops, the screen closes/changes, or it reloads
      await waitFor(() => reloaded || q.length > nMsgs || (net.done > netBefore && net.pending === 0) || screenSig(frame.contentDocument) !== before, 8000);
      await new Promise(r => setTimeout(r, reloaded ? 400 : 150));
      logs.add(quietFrame(frame));
      steps[steps.length - 1].result = reloaded ? 'screen reloaded' : (screenSig(frame.contentDocument) !== before ? 'screen changed' : 'nothing changed');
      if (/^(submit|save|update|save changes|update lead)$/i.test(label)) break;   // that was the final save
      if (steps[steps.length - 1].result === 'nothing changed') break;
      // after update/continue: only go on if a separate Submit/Save step showed up (otherwise update/continue was the save)
      const nb = nextButton(frame.contentDocument);
      if (!nb || nb === b || (nb.id && nb.id === b.id) || /update\s*\/\s*continue|^continue$/i.test(btnText(nb))) break;
    }
    detail.steps = steps;
    detail.messages = [...logs].flat();
    return steps.length > 0;
  }

  let crRunning = false, crSaved = null;
  function autoContractReady(force) {
    // finishes as soon as the save is in (the background double-check carries on afterwards)
    return new Promise(res => { crSaved = res; autoContractReadyInner(force).then(res, res).finally(() => crDecidedRes()); });
  }
  async function autoContractReadyInner(force) {
    if (crRunning || leadId() !== initialLeadId || gmGet('sixx-company-updates-enabled-v1',true)!==true) return;
    // the name can show up a moment after the lead opens: watch for it for a few seconds
    const link = findNameLink() || await waitFor(findNameLink, 8000);
    if (!link) { crStatus = 'name link not found'; return; }
    const extraWords = clean(link.textContent).replace(/\+$/, '').split(' ').filter(Boolean).length >= 3 && !NAME_SEP.test(link.textContent);
    const clearlyOff = nameLooksOff(link.textContent) || addressLooksOff(link);
    if (!clearlyOff && !extraWords) { crStatus = 'already contract ready'; return; }
    const url = linkTarget(link);
    if (!url) { crStatus = 'no edit screen address on the name link'; return; }
    // a lead is tried up to 3 times per name; once it's settled (fixed, nothing to change, needs a hand fix) it's left alone
    const key = 'pi-cr:' + leadId();
    const sig = clean(link.textContent) + '|' + ((addressLines(link) || {}).street || '');
    let rec = gmGet(key, null);
    if (!rec || typeof rec !== 'object' || rec.sig !== sig || rec.v !== VERSION || force) rec = { sig, tries: 0, v: VERSION };
    if (rec.final || rec.tries >= 3) { crStatus = 'already tried on this lead: ' + (rec.status || '?'); return; }
    rec.tries++; rec.at = new Date().toLocaleString();
    const finish = (status, final, detail) => {
      crStatus = status; rec.status = status; rec.final = !!final; if (detail) rec.detail = detail; gmSet(key, rec);
      // the red banner went up right away: if it didn't end in a save, say why (or take it down if nothing needed changing)
      if (/^fixed|^Enable\+ didn|didn’t stick|^saved, but/.test(status)) return;
      if (/nothing to change/.test(status)) { crBanner('', 'hide-now'); return; }
      if (/by hand/.test(status)) { crBanner('Contract ready: fix the name by hand — ' + status.replace(/\s*\(fix the name by hand\)/, ''), 'warn'); return; }
      crBanner('Contract ready couldn’t finish — ' + status, 'warn');
    };
    crRunning = true; crNeeded = true; crDecidedRes();
    let frame = null, shown = false;
    if (clearlyOff) { crBanner('', 'busy'); shown = true; }          // quick "Contract ready" banner right away
    try {
      frame = await loadFrame(url);
      const doc = frame.contentDocument;
      const f = await waitFor(() => editFields(frame.contentDocument), 8000);
      if (!f) return finish('name boxes not found on the edit screen', false, describeEdit(frame.contentDocument, {}, null));
      const filled = await waitFor(() => clean(f.first.value) || clean(f.last.value), 15000);
      if (!filled) return finish('edit screen boxes stayed empty (it didn’t load the lead)', false, describeEdit(frame.contentDocument, f, null));
      const cur = { first: clean(f.first.value), last: clean(f.last.value), first2: clean(f.first2.value), last2: clean(f.last2.value),
        address: f.address ? clean(f.address.value) : '', city: f.city ? clean(f.city.value) : '', state: f.state ? clean(f.state.value) : '' };
      const plan = planNameFix(cur);
      const next = Object.assign({}, cur);
      const edits = [];
      if (!plan.conflict && !plan.unsure) plan.changes.forEach(k => { next[k] = plan.next[k]; edits.push(k); });
      if (f.address) { const v = properAddress(cur.address, true); if (v && v !== cur.address) { next.address = v; edits.push('address'); } }
      if (f.city) { const v = properAddress(cur.city, false); if (v && v !== cur.city) { next.city = v; edits.push('city'); } }
      if (f.state && /^[a-z]{2}$/i.test(cur.state) && cur.state !== cur.state.toUpperCase()) { next.state = cur.state.toUpperCase(); edits.push('state'); }
      if (plan.empty) return finish('First Name box is empty on the edit screen', false, describeEdit(frame.contentDocument, f, null));
      const nameNote = plan.conflict ? '2nd party already has someone else' : plan.unsure ? 'more than two names in First Name' : '';
      const save = saveButton(frame.contentDocument, f);
      const detail = Object.assign(describeEdit(frame.contentDocument, f, save), { edits: edits.map(k => k + ': ' + JSON.stringify(cur[k]) + ' -> ' + JSON.stringify(next[k])) });
      if (!edits.length) return finish(nameNote ? nameNote + ' (fix the name by hand)' : 'edit screen already looks right: nothing to change', true, detail);
      if (!shown) { crBanner('', 'busy'); shown = true; }
      if(gmGet('sixx-company-updates-enabled-v1',true)!==true||leadId()!==initialLeadId) return finish('lead changed; save cancelled',true,detail);
      edits.forEach(k => { setField(f[k], next[k]); twinsOf(frame.contentDocument, k, f[k]).forEach(t => { if (clean(t.value) === cur[k] || !clean(t.value)) setField(t, next[k]); }); });
      if (!(await submitEdit(frame, detail))) return finish('no update/continue or Submit button showing on the edit screen', false, detail);
      const refusal = (detail.messages || []).find(m => /^alert/.test(m) && REFUSAL_RE.test(m));
      if (refusal) {
        const said = refusal.replace(/^alert:\s*/, '');
        showDoneBanner('Contract ready couldn’t save — Enable+ says: ' + said, true); shown = false;
        return finish('Enable+ didn’t save it — it said: ' + said, true, detail);
      }
      // looks saved: show it on the lead now, then confirm by reopening the edit screen
      updateLeadText(link, cur, next);
      if (nameNote) crBanner('Address fixed — fix the name by hand', 'warn');
      shown = false;
      finish('fixed (checking): ' + edits.join(', '), false, detail);
      if (crSaved) crSaved();
      const check = await loadFrame(url);
      try {
        const cf = await waitFor(() => editFields(check.contentDocument), 8000);
        const cfill = cf && await waitFor(() => clean(cf.first.value) || clean(cf.last.value), 15000);
        detail.afterSave = cf ? Object.fromEntries(edits.map(k => [k, cf[k] ? clean(cf[k].value) : '?'])) : 'could not re-open the edit screen';
        if (!cf || !cfill) return finish('saved, but couldn’t double-check it', true, detail);
        if (edits.some(k => cf[k] && clean(cf[k].value) !== next[k])) {
          updateLeadText(link, next, cur);   // put the old name back on screen: it didn't save
          const said = (detail.messages || []).find(m => /^alert/.test(m));
          showDoneBanner('Contract ready didn’t stick' + (said ? ' — Enable+ says: ' + said.replace(/^alert:\s*/, '') : ''), true);
          return finish(said ? 'Enable+ didn’t save it — it said: ' + said.replace(/^alert:\s*/, '') : 'clicked update/continue, but Enable+ kept the old values', !!said, detail);
        }
      } finally { setTimeout(() => check.remove(), 300); }
      finish('fixed: ' + edits.join(', ') + (nameNote ? ' (' + nameNote + ')' : ''), true, detail);
    } catch (e) {
      finish('error: ' + e.message, false);
      console.error('[Previous Interactions] contract ready', e);
    } finally {
      crRunning = false;

      if (frame) setTimeout(() => frame.remove(), 300);
    }
  }

  // re-check when Enable+ refreshes part of the page (history grid, yellow box)
  let timer = null;
  new MutationObserver(muts => {
    muts=muts.filter(m=>!m.target.closest?.('#sixx-property-assistant-test')&&!m.target.parentElement?.closest?.('#sixx-property-assistant-test'));
    if(!muts.length)return;
    if (muts.every(m => m.target.closest && (m.target.closest('#' + PANEL_ID) || m.target.closest('#' + PANEL_ID + '-banner') || m.target.closest('#' + PANEL_ID + '-namefix') || m.target === document.body && [...m.addedNodes, ...m.removedNodes].every(n => n.id === PANEL_ID + '-banner')))) return;
    clearTimeout(timer);
    timer = setTimeout(run, 700);
  }).observe(document.body, { childList: true, subtree: true });

  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Previous Interactions: undo yellow box cleanup on this lead', () => {
      const box = findYellowBox();
      const b = gmGet('pi-backup:' + leadId(), null);
      if (!box || !b || !b.text) { alert('Nothing to undo on this lead.'); return; }
      gmSet('pi-keep-typed:' + leadId(), true);     // from now on, leave typed lines alone on this lead
      setBoxValue(box, b.text);
      setTimeout(run, 100);                          // re-add our block on top, keeping their lines
      alert('Restored the yellow box from ' + b.at + '. Typed lines on this lead will be left alone from now on.');
    });
    GM_registerMenuCommand('Contract Ready: try again on this lead', () => {
      gmSet('pi-cr:' + leadId(), null);
      autoContractReady(true).then(() => alert('Contract Ready: ' + crStatus));
    });
    GM_registerMenuCommand('Previous Interactions: copy debug info', async () => {
      const entries = scanHistory();
      const info = {
        version: VERSION, url: location.href, yellowBox: (b => b ? { tag: b.tagName, id: b.id, name: b.getAttribute('name'), text: String(b.value || b.textContent || '').slice(0, 600) } : 'not found')(findYellowBox()),
        resultRowsOnPage: [...document.querySelectorAll('tr')].filter(r => !r.querySelector('table') && [...r.cells].some(c => clean(c.textContent).length < 40 && resultType(c.textContent)))
          .slice(0, 20).map(r => ({ counted: inLeadHistory(r), text: clean(r.textContent).slice(0, 120), labels: sectionLabels(r).slice(0, 6).map(l => l.slice(0, 80)) })),
        rows: entries.map(e => ({ type: e.type, date: e.date, dc: e.dc, link: e.link, html: e.row.outerHTML.slice(0, 1500) }))
      };
      const first = entries.find(e => e.link);
      if (first) {
        try {
          const html = await fetchResultHtml(first.link);
          info.resultPageStart = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '').replace(/\s+/g, ' ').slice(0, 300);
          const th = html.search(/total\s*house/i);
          if (th >= 0) info.totalHouseHtml = html.slice(Math.max(0, th - 300), th + 4000);
          const doc = new DOMParser().parseFromString(html, 'text/html');
          info.quoteParse = parseQuote(doc);
          info.totalHouseFields = [...doc.querySelectorAll('[name], [id]')].map(el => el.getAttribute('name') || el.id)
            .filter(n => /_1[1-6](_|$)|EntryDoors|rbaEntry|Series2/i.test(n)).slice(0, 60)
            .map(n => n + ' = ' + JSON.stringify(fieldValue(doc, n)));
          info.quoteFields = fieldPairs(doc).filter(p => /\d/.test(p.value)).slice(0, 60);
        } catch (e) { info.quoteError = String(e); }
      }
      try {
        const nl = findNameLink();
        info.nameFix = { link: nl ? nl.outerHTML.slice(0, 600) : 'not found', looksOff: nl ? nameLooksOff(nl.textContent) : null, target: nl ? linkTarget(nl) : '' };
        info.nameFix.status = crStatus;
        info.nameFix.lastTry = gmGet('pi-cr:' + leadId(), null);
        if (nl && linkTarget(nl)) {
          const fr = await loadFrame(linkTarget(nl));
          try {
            const ff = await waitFor(() => editFields(fr.contentDocument), 6000);
            if (ff) await waitFor(() => clean(ff.first.value) || clean(ff.last.value), 15000);
            const d = fr.contentDocument;
            info.nameFix.editScreen = {
              boxes: ff ? Object.fromEntries(Object.entries(ff).map(([k, i]) => [k, (i.name || i.id) + ' = ' + JSON.stringify(i.value)])) : 'not found',
              visibleButtons: clickables(d).map(b => btnText(b) + '  ' + b.outerHTML.slice(0, 180)).slice(0, 20),
              nextButton: (b => b ? btnText(b) : 'none')(nextButton(d)),
              nextButtonCode: (b => b ? handlerCode(fr.contentWindow, b) : '')(nextButton(d)),
              otherBoxes: [...d.querySelectorAll('input, select')].filter(i => i.name && (i.value || '').trim() && !/^__/.test(i.name) && i.type !== 'hidden').map(i => i.name + ' = ' + JSON.stringify(String(i.value).slice(0, 40))).slice(0, 40)
            };
          } finally { fr.remove(); }
        }
        if (nl) { const p = nl.parentElement, cs = getComputedStyle(p); info.nameFix.nameArea = p.tagName + ' ' + (p.className || '') + ' overflow=' + cs.overflow + ' width=' + p.getBoundingClientRect().width; }
        const f = editFields(document);
        info.nameFix.boxesOnThisPage = f ? Object.fromEntries(Object.entries(f).map(([k, i]) => [k, (i.name || i.id) + ' = ' + JSON.stringify(i.value)])) : 'none';
      } catch (e) { info.nameFix = String(e); }
      const txt = JSON.stringify(info, null, 1);
      if (typeof GM_setClipboard === 'function') GM_setClipboard(txt); else console.log(txt);
      alert('Previous Interactions debug info copied. Paste it to Claude if something looks off.');
    });
  }

  document.addEventListener('sixx-recheck-company',()=>{run();autoContractReady(true);});
  document.addEventListener('sixx-undo-company-notes',()=>{const box=findYellowBox(),backup=gmGet('pi-backup:'+leadId(),null);if(box&&backup&&typeof backup.text==='string'){gmSet('pi-keep-typed:'+leadId(),true);gmSet('sixx-company-updates-enabled-v1',false);setBoxValue(box,backup.text);crBanner('Yellow-box backup restored. Automatic lead updates paused.','warn');}else crBanner('No yellow-box backup for this lead.','warn');});
  run();
  crFinished = autoContractReady().catch(e => console.error('[Previous Interactions] contract ready', e));
})();
  };
  // Let already-installed company scripts claim their own shared DOM marker first.
  setTimeout(()=>{
    if(document.documentElement.hasAttribute('data-pi-loaded'))return;
    if(navigator.locks?.request){
      navigator.locks.request('sixx-lead-writer-'+new URLSearchParams(location.search).get('L'),{ifAvailable:true},async lock=>{
        if(!lock){document.dispatchEvent(new CustomEvent('sixx-company-status',{detail:'Lead updates are owned by another open tab.'}));return;}
        start();await new Promise(resolve=>window.addEventListener('pagehide',resolve,{once:true}));
      }).catch(()=>document.dispatchEvent(new CustomEvent('sixx-company-status',{detail:'Automatic lead updates unavailable: writer lock failed.'})));
    }else{document.dispatchEvent(new CustomEvent('sixx-company-status',{detail:'Automatic lead updates unavailable: browser cannot coordinate duplicate tabs.'}));}
  },1500);
})();
// END BUNDLED COMPANY INTERACTIONS
