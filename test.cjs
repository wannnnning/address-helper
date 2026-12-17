const assert=require('assert/strict'),s=require('fs').readFileSync(__dirname+'/index.html','utf8'),js=s.split('<script>')[1].split('</script>')[0];
const ids=[...s.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);assert.equal(s.match(/<textarea/g).length,2);
class F{querySelector(v){return v==='button'?(this.btn=new F()):new F()}constructor(){this.value='';this.children=[];this.style={};this.checked=false;this.hidden=true}addEventListener(){}scrollIntoView(){}setAttribute(){}removeAttribute(){}replaceChildren(){this.children=[]}append(...a){this.children.push(...a)}focus(){}}
let a=Object.fromEntries(ids.map(k=>[k,new F])),clip='';
let d={getElementById:k=>a[k],querySelectorAll:()=>[],addEventListener(){},createElement:()=>new F()};
let inspect=new Function('document','navigator',js+';return inspect')(d,{clipboard:{writeText:async t=>clip=t}});
let input=(k,t)=>{a[k].value=t;a[k].oninput()},check=()=>a.form.onsubmit({preventDefault(){}}),apply=k=>a[k+'Check'].children.find(x=>x.className==='proposal').children[2].onclick();
(async()=>{
check();assert(a.result.hidden);
let example='Example Sample Clothing Store (Individual Industrial and Commercial) Xingyuetongzhuangdian';
input('company',example);check();
let issue=inspect('company',example);
assert(!issue.proposal&&issue.help&&issue.bad.join('').includes('童装店')&&!issue.bad.join('').includes('CO., LTD.'));
await a.companyCheck.children.find(x=>x.className==='helpName').btn.onclick();assert(clip.includes('营业执照')&&!clip.includes('Xiaoran'));
for(let k of ['Xingyuedian','Xingyuetongzhuangdian','Guangzhouxingchenfuzhuangchang','Xingheshanghang','Guangzhouyouxiangongsi','Qingninggongzuoshi','Xiaolunvzhuangdian']){let q=inspect('company',k);assert(q.help&&!q.proposal&&q.bad.length,k)}
for(let k of ['Canadian Apparel Co., Ltd.','GUARDIAN FACTORY','Meridian Clothing Store','NANCHANG LANHAI APPAREL CO., LTD.','Example Sample Clothing Store (Individual Business)'])assert(!inspect('company',k).bad.length,k);

input('company','义乌市星辰饰品商行（个体工商户）');input('street','深圳市南山区星光路98号3号楼502室');check();assert(a.result.hidden);assert(a.company.value.includes('个体'));apply('company');assert(a.company.value.includes('INDIVIDUAL'));assert(a.result.hidden);
const mixed='Example Road,  South Street, Sample District, known as the third floor、示例市星光镇示例产业园4栋五楼';
input('street',mixed);check();
assert.equal(a.street.value,mixed);assert(a.result.hidden&&a.register.hidden);
const guide=a.streetCheck.children.find(x=>x.className==='helpName');assert(guide);
await guide.btn.onclick();assert(clip.includes('地址 1')&&!clip.includes('Example Road')&&!clip.includes('示例产业园'));
assert(!a.streetCheck.children.some(x=>x.className==='proposal'));
input('street','Room 502, Building 3, No. 98 Xingguang Road, Nanshan District');check();assert(!a.result.hidden);await a.copyCompany.onclick();assert.equal(clip,a.company.value);await a.copyStreet.onclick();assert.equal(clip,'Room 502, Building 3, No. 98 Xingguang Road, Nanshan District');
let old=a.company.value;input('company',old.split(' (')[0]);check();assert(a.result.hidden);input('company',old);check();assert(!a.result.hidden);
input('street','No. 18  Xingguang Road, Nanshan District');check();await a.copyStreet.onclick();assert.equal(clip,'No. 18  Xingguang Road, Nanshan District');
input('street','Xian Ma Chi Lane, Gurao Town');check();assert(a.result.hidden&&!a.register.hidden);a.registered.checked=true;a.registered.onchange();assert(!a.result.hidden);
input('street','Room 502, Building A, No. 88 Kexue Road, Nanshan District');check();assert(a.result.hidden);
input('street','No. 18 Renmin Road, Nanshan District, Shenzhen, Guangdong Province, 518057, China');check();assert(a.result.hidden);assert(!inspect('street',a.street.value).proposal);
input('company','SHENZHEN YUNDUO APPAREL CO., LTD.');check();assert(a.result.hidden);
input('company','Guangzhouxingchenfushi Co.,');check();assert(inspect('company',a.company.value).bad.length>=2);
input('street','No. 18 Renmin Road, Nanshan District');
input('company','SHENZHEN LANHAI APPAREL CO., LTD.');check();assert(!a.result.hidden);a.clear.onclick();assert(a.result.hidden&&!a.company.value&&!a.street.value);
// Only a real street number, not a room, building or postal code, can satisfy this check.
for(const value of [
 'Shantou City Gurao Town Xian Ma Chi Lane GuraoTown Shantou CN(China)',
 'Keyuan Road, Nanshan District', 'Keyuan Road 518057, Nanshan District',
 'Room 502, Building A, Keyuan Road, Nanshan District',
 'Building No. 1, Keyuan Road, Nanshan District', 'No.88',
 'No. 13800138000 Keyuan Road, Nanshan District'
]) assert(inspect('street',value).bad.length,value);
for(const value of ['No.88 Keyuan Road, Nanshan District','88 Keyuan Road, Nanshan District'])
 assert.equal(inspect('street',value).bad.length,0,value);
for(const value of ['南山区科苑路八十八号','南山区科苑路８８号','南山区科苑路88-1号A栋502室','FengliRoadNanchengStreetHuangyanDistrict']){
 const result=inspect('street',value);assert(result.help&&!result.proposal&&result.bad.length)
}
for(const city of ['Yiwu','Jinjiang'])assert.equal(inspect('street','No. 18 Renmin Road, Choucheng Sub-district, '+city+' City').bad.length,0);
console.log('Name, address, whitespace, registration and Doubao checks passed')
})()
