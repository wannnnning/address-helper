const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname+'/index.html','utf8');
const elements = {};
const ctx = {document:{getElementById(id){return elements[id] ||= {value:'',innerHTML:''}},querySelectorAll(){return ctx.inputs || []}}, navigator:{}, setTimeout};
vm.createContext(ctx);
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
const cases = [
 ['Shantou City Gurao Town Xian Ma Chi Lane GuraoTown Shantou CN(China)',false],
 ['科苑路',false],['科苑路518057',false],['Keyuan Road 518057',false],
 ['科苑路A栋502室',false],['科苑路1号楼',false],['谷饶镇',false],
 ['科苑路88号',true],['科苑路八十八号',true],['科苑路８８号',true],
 ['No.88 Keyuan Road',true],['88 Keyuan Road',true],['Keyuan Road 88',true],
 ['No.88',false],['幸福工业园8号',true]
];
for(const [s,expected] of cases) assert.equal(ctx.validateStreet(s).ok,expected,s);
vm.runInContext('currentData = parseAddress("美丽有限公司，广东省深圳市南山区科苑路88号，邮编518057"); render()',ctx);
assert.match(elements.resultArea.innerHTML,/必填字段格式检查通过/);
ctx.inputs = [{dataset:{key:'street'},value:'Keyuan Road'}];
ctx.applyFixes();
assert.match(elements.resultArea.innerHTML,/缺少门牌号/);
assert.doesNotMatch(elements.resultArea.innerHTML,/class="final-card"/);
ctx.inputs = [{dataset:{key:'street'},value:''}]; ctx.applyFixes();
assert.equal(vm.runInContext('currentData.street',ctx),'');
assert.equal(vm.runInContext('currentData.streetEn',ctx),'');
ctx.inputs = [{dataset:{key:'postalCode'},value:'51805799'}];ctx.applyFixes();
assert.match(elements.resultArea.innerHTML,/请填有效的六位邮编/);
console.log('Passed 15 address cases and initial/update/clear/postal regression checks');

for (const [input, fragment] of [['科苑路八十八号','No.88'],['科苑路８８号','No.88'],['科苑路88-1号A栋502室','No.88-1'],['幸福村88号','Village']]) assert.ok(ctx.translateStreet(input).includes(fragment),input);
for (const input of ['科苑路无门牌号，订单88号','科苑路电话13800138000号']) assert.equal(ctx.validateStreet(input).ok,false);
console.log('Translation preservation and misleading-number tests passed');
