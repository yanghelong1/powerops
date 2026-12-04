const sections=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300,400];
const cu=[14,19,25,32,43,57,75,92,110,140,170,192,219,248,291,334,387];
const al=[0,15,20,25,34,45,59,73,87,110,134,151,173,196,230,264,306];
const faultText=[
'可能原因：接触电阻增大、螺栓松动、压接不良、负荷过大或触点老化。建议核对负荷及三相平衡；热成像比较同类点温差。停电、验电并落实安全措施后检查，禁止带负荷紧固端子。',
'记录跳闸时间、负荷及脱扣指示；核查过载、短路、接地、绝缘下降或启动冲击。不得反复强行合闸或擅自调大保护整定值。',
'核对UPS输入制式和相序要求；由合格人员使用相序表核实输入端，并逐点核对端子、标识和接线图。不能只凭颜色判断相序。',
'检查三相负荷、非线性负载及三次谐波；核实N与PE是否在规定位置分开。严禁将N与PE随意短接。',
'核对铭牌温升限值、测点、负荷率、环境温度和冷却条件；检查风道积尘、风机、三相不平衡及接头局部过热。'
];
const checks=['核对设备铭牌、型号、额定电压/电流及设计参数','检查电缆型号、截面、敷设方式和保护管规格','检查端子压接、螺栓紧固、相色标识及相序','核查N线与PE线分设及接地连续性','核查断路器额定值、分断能力和保护整定','测量绝缘电阻、接地电阻并记录仪表及环境条件','检查浪涌保护器型号、后备保护及接地引线','核对基础尺寸、混凝土强度等级及预埋件','检查防火封堵、防水和防小动物措施','整理隐蔽工程照片、试验报告、竣工图和整改记录'];
const defaults={u:'380',p:'30',pf:'0.85',eff:'95',kva:'630',tv:'400',ta:'500',length:'100',current:'60',voltage:'380',temp:'70',hours:'24',days:'30',tariff:'0.8',ambient:'30',group:'1',cores:'3',drop:'5'};
Page({
 data:{tabs:[{id:'power',name:'功率电流'},{id:'transformer',name:'变压器'},{id:'cable',name:'电压降'},{id:'resistance',name:'电阻线损'},{id:'ampacity',name:'载流量'},{id:'recommend',name:'截面推荐'},{id:'history',name:'计算历史'},{id:'fault',name:'故障排查'},{id:'check',name:'工程验收'},{id:'records',name:'现场记录'}],active:'power',currentTitle:'三相功率 / 电流计算',currentDesc:'按对称三相交流系统估算。',form:defaults,sections,sectionIndex:6,materials:['铜（Cu）','铝（Al）'],materialIndex:0,phases:['三相','单相'],phaseIndex:0,faultNames:['断路器 / 端子发热','低压断路器频繁跳闸','UPS 报相序错误','零线电流异常','变压器温度偏高'],faultIndex:0,result:'',history:wx.getStorageSync('po_history')||[],records:wx.getStorageSync('po_records')||[],record:{site:'',device:'',desc:'',action:''},checkedItems:[],checkItems:checks},
 onLoad(){this.setTabTitle('power')},
 setTabTitle(id){const map={power:['三相功率 / 电流计算','根据功率、电压、功率因数和效率估算电流。'],transformer:['变压器额定电流与负载率','估算变压器低压侧额定电流及负载率。'],cable:['三相线路电压降估算','按导体电阻分量进行初步估算。'],resistance:['电缆电阻与线损','计算导体电阻、线路损耗功率及估算电费。'],ampacity:['铜 / 铝电缆载流量估算','参考值按PVC 70℃、30℃环境，须结合实际敷设条件复核。'],recommend:['电缆截面自动推荐','同时按估算载流量和电压降筛选最小截面。'],history:['电缆计算历史','成功计算自动保存在本机。'],fault:['常见故障排查','仅提供排查方向，操作须遵守安全规程。'],check:['配电 / 光伏工程验收清单','勾选已完成的现场核查项目。'],records:['现场运维记录','记录巡检、故障处理、设备测量和整改情况。']};this.setData({currentTitle:map[id][0],currentDesc:map[id][1],result:''})},
 switchTab(e){const id=e.currentTarget.dataset.id;this.setData({active:id});this.setTabTitle(id)},
 inputChange(e){this.setData({['form.'+e.currentTarget.dataset.key]:e.detail.value})},
 pickSection(e){this.setData({sectionIndex:Number(e.detail.value)})},pickMaterial(e){this.setData({materialIndex:Number(e.detail.value)})},pickPhase(e){this.setData({phaseIndex:Number(e.detail.value)})},pickFault(e){this.setData({faultIndex:Number(e.detail.value)})},
 recordInput(e){this.setData({['record.'+e.currentTarget.dataset.key]:e.detail.value})},
 toggleCheck(e){const item=e.currentTarget.dataset.item;let a=this.data.checkedItems.slice();a=a.includes(item)?a.filter(x=>x!==item):a.concat(item);this.setData({checkedItems:a,result:'已完成 '+a.length+' / '+checks.length+' 项，未完成 '+(checks.length-a.length)+' 项。'})},
 clearChecks(){this.setData({checkedItems:[],result:'已清空勾选。'})},
 saveHistory(title,result){let a=[{id:Date.now(),title,time:new Date().toLocaleString(),result},...this.data.history].slice(0,100);wx.setStorageSync('po_history',a);this.setData({history:a})},
 saveRecord(){const r=this.data.record;if(!r.site&&!r.device&&!r.desc&&!r.action){wx.showToast({title:'请至少填写一项内容',icon:'none'});return}let a=[{id:Date.now(),time:new Date().toLocaleString(),...r},...this.data.records];wx.setStorageSync('po_records',a);this.setData({records:a,record:{site:'',device:'',desc:'',action:''}});wx.showToast({title:'保存成功'})},
 clearHistory(){wx.showModal({title:'确认清空',content:'确定清空全部计算历史吗？',success:r=>{if(r.confirm){wx.removeStorageSync('po_history');this.setData({history:[]})}}})},
 calculate(){const f=this.data.form,n=k=>Number(f[k]),rho=this.data.materialIndex===0?.0175:.0282,alpha=this.data.materialIndex===0?.00393:.00403,s=this.data.sections[this.data.sectionIndex],len=n('length'),i=n('current'),u=n('voltage'),pf=n('pf');let result='';
 if(this.data.active==='power'){const amps=n('p')*1000/(Math.sqrt(3)*n('u')*n('pf')*(n('eff')/100));result='估算线电流：'+amps.toFixed(2)+' A';}
 if(this.data.active==='transformer'){const rated=n('kva')*1000/(Math.sqrt(3)*n('tv'));result='额定低压电流：'+rated.toFixed(2)+' A；当前负载率：'+(n('ta')/rated*100).toFixed(1)+'%';}
 if(this.data.active==='cable'){const drop=Math.sqrt(3)*i*rho*len/s*pf;result='估算电压降：'+drop.toFixed(2)+' V（'+(drop/u*100).toFixed(2)+'%）';}
 if(this.data.active==='resistance'){const r=rho*len/s*(1+alpha*(n('temp')-20));const watts=3*i*i*r;const kwh=watts/1000*n('hours')*n('days');result='单程每相电阻：'+r.toFixed(5)+' Ω；三相平衡线损：'+watts.toFixed(2)+' W；月损耗电量：'+kwh.toFixed(2)+' kWh；估算电费：'+(kwh*n('tariff')).toFixed(2)+' 元';}
 if(this.data.active==='ampacity'){const idx=this.data.sectionIndex,base=(this.data.materialIndex===0?cu:al)[idx];if(!base){wx.showToast({title:'该规格暂无铝缆参考值',icon:'none'});return}const tf=({25:1.06,30:1,35:.94,40:.87,45:.79,50:.71})[n('ambient')]||1;const core=n('cores')===2?1.15:1;result='修正后估算载流量：'+(base*tf*core*n('group')).toFixed(1)+' A（基准 '+base+' A）';}
 if(this.data.active==='recommend'){const phase=this.data.phaseIndex===0?3:1,limit=n('drop'),tempFactor=({25:1.06,30:1,35:.94,40:.87,45:.79,50:.71})[n('ambient')]||1;const coreFactor=phase===1?1.15:1;let outputs=[];[['铜芯',cu,.0175,.00393],['铝芯',al,.0282,.00403]].forEach(([name,arr,r20,a])=>{const found=sections.map((x,k)=>({s:x,amp:arr[k]*tempFactor*coreFactor,drop:(phase===3?Math.sqrt(3):2)*i*r20*(1+a*(n('temp')-20))*len/x*pf/u*100})).find(x=>arr[sections.indexOf(x.s)]>0&&x.amp>=i&&x.drop<=limit);outputs.push(name+'：'+(found?found.s+' mm²（载流量 '+found.amp.toFixed(1)+' A，压降 '+found.drop.toFixed(2)+'%）':'未找到满足条件的规格'));});result=outputs.join('\n');}
 if(this.data.active==='fault'){result=faultText[this.data.faultIndex];}
 if(!result){wx.showToast({title:'请检查输入参数',icon:'none'});return}this.setData({result});if(['power','transformer','cable','resistance','ampacity','recommend'].includes(this.data.active))this.saveHistory(this.data.currentTitle,result);
 }
});