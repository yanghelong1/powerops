const deviceCodec=require('../../utils/device-codec.js');
const qrcode=require('../../utils/qrcode.js');
const sections=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300,400];
const cu=[14,19,25,32,43,57,75,92,110,140,170,192,219,248,291,334,387];
const al=[0,15,20,25,34,45,59,73,87,110,134,151,173,196,230,264,306];
const faultNames=['断路器 / 端子发热','低压断路器频繁跳闸','UPS 报相序错误','零线电流异常','变压器温度偏高','交流电压偏低 / 偏高','三相缺相 / 电压不平衡','绝缘电阻偏低 / 漏电保护动作','UPS 频繁告警 / 旁路运行','蓄电池组电压异常','发电机无法启动 / 输出异常','机房设备温度高 / 风机异常','通信电源模块故障 / 整流模块离线','动环监控数据异常 / 设备离线'];
const faultText=[
'先记录发热点位置、负荷电流和环境温度；用热成像对比同类端子及三相温差，检查负荷是否超额、接头是否氧化或压接不良。停电、验电并落实安全措施后检查紧固和接触面，严禁带负荷紧固。',
'记录跳闸时间、负荷变化和脱扣器指示；核查过载、短路、接地故障、绝缘下降及电机启动冲击。检查下级回路是否有故障和保护配合是否正确。不得反复强行合闸或擅自调大整定值。',
'先确认UPS厂家要求的输入相序和供电制式；由合格人员使用相序表核实输入端，再按图纸核对端子和标识。检查是否缺相或电压异常，不能只凭导线颜色判断相序。',
'分别测量三相电流和N线电流，检查三相负荷不平衡、单相开关电源等非线性负载及谐波影响；核对N线连接。严禁将N与PE随意短接。',
'核对负荷率、环境温度、测温位置和厂家温升限值；检查风道积尘、风机运行、三相不平衡及接头局部过热。结合历史温度趋势判断是否持续升温。',
'使用合格仪表在设备进线端和重要负载端测量电压，比较空载与带载数值；检查上级供电、线路压降、接头发热及负荷突变。记录测量时间和负载，不要仅凭监控单点读数判断。',
'测量三相线电压、相电压和电流，核查熔断器、断路器触头、电缆接头及上级电源；确认缺相位置后再处理。缺相运行可能造成电机和电源设备过热，应按规程停运故障回路。',
'先确认漏保动作回路和报警记录；由合格人员分段隔离负载，检查电缆受潮、绝缘破损、设备滤波器泄漏及N/PE混接。绝缘测试前应按设备要求断开敏感电子设备，严禁带电测绝缘。',
'查看UPS告警代码、输入输出电压频率、负载率和事件记录；检查输入电源质量、电池状态、风扇及散热通道。确认旁路条件和负载风险后按厂家手册处理，不要随意切换运行模式。',
'测量整组及单体浮充电压，比较各单体差异并检查连接点温升、熔断器和电池支路电流；核对充电模块参数、环境温度和电池年限。异常单体应进一步做容量/内阻测试，不能只凭浮充电压判定容量合格。',
'检查启动电源电压、控制回路、急停状态、燃油/机油/冷却液及启动告警；启动后核对输出电压、频率和相序。涉及燃油、旋转部件和带电输出时按发电机操作规程执行。',
'检查空调运行模式、设定温度、滤网和回风是否受阻；核对设备进风/出风温度、风机状态及机柜风道。确认是否存在热风回流或局部热点，不能通过随意开孔破坏机房消防和密封要求。',
'查看整流模块告警灯、模块输出电流和监控告警；检查交流输入、模块插接、直流母排电压及负载分配。更换或插拔模块前确认系统冗余和厂家热插拔要求，避免造成直流母线中断。',
'先核对现场设备电源和运行状态，再检查通信链路、网线/光纤、端口指示、交换机供电及地址配置；对比动环主机与现场仪表读数，排除传感器损坏或通信中断。变更网络配置前做好记录和回退准备。'
];
const checks=[
'核对施工图、设计变更、技术交底及设备材料清单，确认现场与批准文件一致',
'核对设备铭牌、型号、规格、额定电压、额定电流、容量及出厂合格证',
'检查配电柜、箱体安装位置、垂直度、水平度、固定方式及操作检修空间',
'检查柜门开启、锁具、门板跨接软铜线及柜体保护接地',
'检查柜内元器件型号、规格、安装方向及排列是否符合设计要求',
'核查母排规格、相序排列、相色标识、绝缘支撑及相间/对地净距',
'检查母排搭接面处理、连接螺栓规格、紧固标记及扭矩记录',
'检查断路器额定电流、分断能力、脱扣器型号及上下级保护配合',
'核对保护定值、短路/过载/接地保护功能及整定记录',
'检查隔离开关、熔断器、接触器和剩余电流保护器动作及联锁功能',
'检查电缆型号、芯数、截面、额定电压、阻燃等级及合格证明',
'检查电缆桥架、线槽、保护管规格、支架间距、固定和防腐情况',
'检查电缆敷设路径、弯曲半径、排列、分层、绑扎及机械防护',
'检查电缆进出柜孔洞封堵、护口、固定夹及防水防火措施',
'检查电缆终端头、中间接头制作质量、相色标识和压接可靠性',
'检查导线端头压接、线号、端子排编号、接线图一致性及线芯余量',
'核查N线与PE线分设、接地干线连续性及不得混接要求',
'检查设备外壳、桥架、金属管道、柜体等保护接地连接',
'测量接地电阻并记录测试仪器、测试点、环境及实测值',
'按设备要求测量线路/设备绝缘电阻，记录测试电压、回路及结果',
'核对相序、三相电压、相间电压及电源频率，检查有无缺相',
'检查通电前绝缘、接地、紧固、回路标识及送电条件确认记录',
'进行断路器分合闸、机械/电气联锁、急停及控制回路功能试验',
'检查仪表、指示灯、计量回路、互感器变比/极性及二次接线',
'检查浪涌保护器规格、状态指示、前级保护及接地引线长度',
'检查变压器基础、固定、通风散热、温控装置及高低压连接',
'检查UPS输入输出、旁路切换、告警、负载及电池连接和极性',
'检查蓄电池组型号、数量、单体电压、连接扭矩及组端电压记录',
'检查发电机启动、空载/带载试验、输出电压频率及ATS切换记录',
'检查直流配电设备、直流电缆、连接器、极性及防水防雷措施',
'检查防火分隔、封堵材料、消防通道、警示标识及防小动物措施',
'检查设备编号、回路名称、危险警示、操作规程和接地标识',
'核对试运行记录、温升/负载测量、异常告警及遗留问题清单',
'核对竣工图、隐蔽工程记录、材料报告、试验报告、说明书及培训移交资料',
'记录不合格项、整改责任人、整改期限、复验结果及验收签字'
];
const defaults={u:'380',p:'30',pf:'0.85',eff:'95',kva:'630',tv:'400',ta:'500',length:'100',current:'60',voltage:'380',temp:'70',hours:'24',days:'30',tariff:'0.8',ambient:'30',group:'1',cores:'3',drop:'5',bLoad:'100',bGroups:'2',bAh:'500',bHealth:'90',bFactor:'85',bTarget:'8'};
Page({
 data:{tabs:[{id:'devices',name:'设备台账'},{id:'records',name:'现场记录'},{id:'power',name:'功率电流'},{id:'transformer',name:'变压器'},{id:'cable',name:'电压降'},{id:'resistance',name:'电阻线损'},{id:'ampacity',name:'载流量'},{id:'recommend',name:'截面推荐'},{id:'battery',name:'电池后备时间'},{id:'history',name:'计算历史'},{id:'fault',name:'故障排查'},{id:'check',name:'工程验收'}],active:'devices',currentTitle:'设备台账',currentDesc:'登记设备参数，生成二维码标签贴到设备上，扫码即可查看参数卡。',form:defaults,sections,sectionIndex:6,materials:['铜（Cu）','铝（Al）'],materialIndex:0,phases:['三相','单相'],phaseIndex:0,faultNames,faultIndex:0,result:'',history:wx.getStorageSync('po_history')||[],records:wx.getStorageSync('po_records')||[],record:{site:'',device:'',desc:'',action:'',photos:[]},checkedItems:[],checkItems:checks,deviceTypes:deviceCodec.DEVICE_TYPES,devices:wx.getStorageSync('powerops_devices_v1')||[],deviceSearch:'',deviceList:[],deviceForm:{id:'',code:'',name:'',typeIndex:0,site:'',location:'',model:'',params:'',installDate:'',cycleDays:'',note:''},deviceCard:null,deviceCardFromScan:false,qrTooLong:false},
 onLoad(){this.setTabTitle('devices');this.refreshDeviceList()},
 setTabTitle(id){const map={power:['三相功率 / 电流计算','根据功率、电压、功率因数和效率估算电流。'],transformer:['变压器额定电流与负载率','估算变压器低压侧额定电流及负载率。'],cable:['三相线路电压降估算','按导体电阻分量进行初步估算。'],resistance:['电缆电阻与线损','计算导体电阻、线路损耗功率及估算电费。'],ampacity:['铜 / 铝电缆载流量估算','参考值按PVC 70℃、30℃环境，须结合实际敷设条件复核。'],recommend:['电缆截面自动推荐','同时按估算载流量和电压降筛选最小截面。'],history:['电缆计算历史','成功计算自动保存在本机。'],fault:['常见故障排查','仅提供排查方向，操作须遵守安全规程。'],check:['配电 / 设备工程验收清单','勾选已完成的现场核查项目。'],records:['现场运维记录','记录巡检、故障处理、设备测量和整改情况。'],battery:['通信机房蓄电池后备时间计算','按-48V直流负载、并联电池组容量及修正系数估算后备时间。'],devices:['设备台账','登记设备参数，生成二维码标签贴到设备上，扫码即可查看参数卡。']};this.setData({currentTitle:map[id][0],currentDesc:map[id][1],result:''})},
 switchTab(e){const id=e.currentTarget.dataset.id;this.setData({active:id});this.setTabTitle(id)},
 inputChange(e){this.setData({['form.'+e.currentTarget.dataset.key]:e.detail.value})},
 pickSection(e){this.setData({sectionIndex:Number(e.detail.value)})},pickMaterial(e){this.setData({materialIndex:Number(e.detail.value)})},pickPhase(e){this.setData({phaseIndex:Number(e.detail.value)})},pickFault(e){this.setData({faultIndex:Number(e.detail.value)})},
 recordInput(e){this.setData({['record.'+e.currentTarget.dataset.key]:e.detail.value})},
 toggleCheck(e){const item=e.currentTarget.dataset.item;let a=this.data.checkedItems.slice();a=a.includes(item)?a.filter(x=>x!==item):a.concat(item);this.setData({checkedItems:a,result:'已完成 '+a.length+' / '+checks.length+' 项，未完成 '+(checks.length-a.length)+' 项。'})},
 clearChecks(){this.setData({checkedItems:[],result:'已清空勾选。'})},
 saveHistory(title,result){let a=[{id:Date.now(),title,time:new Date().toLocaleString(),result},...this.data.history].slice(0,100);wx.setStorageSync('po_history',a);this.setData({history:a})},
 saveRecord(){const r=this.data.record;if(!r.site&&!r.device&&!r.desc&&!r.action&&!(r.photos&&r.photos.length)){wx.showToast({title:'请至少填写一项内容',icon:'none'});return}let a=[{id:Date.now(),time:new Date().toLocaleString(),...r},...this.data.records];wx.setStorageSync('po_records',a);this.setData({records:a,record:{site:'',device:'',desc:'',action:'',photos:[]}});wx.showToast({title:'保存成功'})},
 deleteRecord(e){const id=String(e.currentTarget.dataset.id);wx.showModal({title:'删除现场记录',content:'确定删除这条现场记录吗？删除后无法恢复。',success:res=>{if(res.confirm){const old=this.data.records.find(item=>String(item.id)===id);(old&&old.photos||[]).forEach(path=>wx.getFileSystemManager().unlink({filePath:path,fail:()=>{}}));const a=this.data.records.filter(item=>String(item.id)!==id);wx.setStorageSync('po_records',a);this.setData({records:a});wx.showToast({title:'已删除'})}}})},
 chooseRecordPhotos(){
  wx.chooseMedia({count:9,mediaType:['image'],sourceType:['camera','album'],sizeType:['compressed'],success:res=>{
   const fs=wx.getFileSystemManager(), chosen=res.tempFiles||[];
   Promise.all(chosen.map(file=>new Promise((resolve,reject)=>wx.saveFile({tempFilePath:file.tempFilePath,success:r=>resolve(r.savedFilePath),fail:reject})))).then(paths=>{
    const all=(this.data.record.photos||[]).concat(paths).slice(0,9);
    if(paths.length+((this.data.record.photos||[]).length)>9){paths.slice(9-(this.data.record.photos||[]).length).forEach(path=>fs.unlink({filePath:path,fail:()=>{}}));}
    this.setData({'record.photos':all});wx.showToast({title:'照片已添加'});
   }).catch(()=>wx.showToast({title:'照片保存失败',icon:'none'}));
  }});
 },
 removeRecordPhoto(e){const index=Number(e.currentTarget.dataset.index),photos=(this.data.record.photos||[]).slice(),path=photos.splice(index,1)[0];if(path)wx.getFileSystemManager().unlink({filePath:path,fail:()=>{}});this.setData({'record.photos':photos});},
 htmlEscape(value){return String(value==null?'':value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/\\n/g,'<br/>');},
 async exportSingleReport(e){
  const id=String(e.currentTarget.dataset.id),item=this.data.records.find(r=>String(r.id)===id);
  if(!item){wx.showToast({title:'未找到这条现场记录',icon:'none'});return;}
  wx.showLoading({title:'正在生成巡检报告'});
  try{
   let photos='';
   for(let i=0;i<(item.photos||[]).length;i++){
    const path=item.photos[i];
    const base64=await new Promise((resolve,reject)=>wx.getFileSystemManager().readFile({filePath:path,encoding:'base64',success:r=>resolve(r.data),fail:reject}));
    photos+='<div class="photo"><p>现场照片 '+(i+1)+'</p><img src="data:image/jpeg;base64,'+base64+'"/></div>';
   }
   const esc=v=>this.htmlEscape(v||'未填写');
   const date=esc(item.time),site=esc(item.site),device=esc(item.device);
   const html='<html><head><meta charset="utf-8"><style>body{font-family:Arial,"Microsoft YaHei";font-size:12pt;line-height:1.7;color:#222}h1{text-align:center;font-size:22pt;margin:24px 0}h2{font-size:14pt;border-bottom:1px solid #888;padding-bottom:6px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #888;padding:9px;text-align:left;vertical-align:top}.label{width:22%;background:#f1f4f7}img{max-width:620px;max-height:760px;height:auto}.photo{page-break-inside:avoid;margin:16px 0}.sign{margin-top:42px}</style></head><body><h1>通信动力设备现场巡检记录</h1><p style="text-align:center">巡检日期：'+date+'</p><h2>一、基本信息</h2><table><tr><td class="label">站点 / 机房名称</td><td>'+site+'</td><td class="label">设备名称 / 编号</td><td>'+device+'</td></tr><tr><td class="label">巡检日期</td><td colspan="3">'+date+'</td></tr></table><h2>二、现场检查情况</h2><p>'+esc(item.desc)+'</p><h2>三、处理措施及整改情况</h2><p>'+esc(item.action)+'</p><h2>四、现场照片</h2>'+(photos||'<p>本次未附现场照片。</p>')+'<h2>五、巡检结论及备注</h2><p>请根据现场检查结果补充结论；本报告内容依据现场录入记录自动生成。</p><div class="sign">巡检人员：________________　复核人员：________________<br/><br/>填报日期：________________</div><p style="text-align:center;margin-top:36px;font-size:10pt;color:#777">开发者：盘锦移动无线动力中心</p></body></html>';
   const filePath=wx.env.USER_DATA_PATH+'/巡检报告_'+Date.now()+'.doc';
   await new Promise((resolve,reject)=>wx.getFileSystemManager().writeFile({filePath,data:html,encoding:'utf8',success:resolve,fail:reject}));
   wx.hideLoading();
   wx.openDocument({filePath,fileType:'doc',showMenu:true,fail:()=>wx.showToast({title:'报告已生成，请在文件中打开',icon:'none'})});
  }catch(err){wx.hideLoading();wx.showToast({title:'报告生成失败，请检查照片',icon:'none'});}
 },
 async exportDocument(e){
  const kind=e.currentTarget.dataset.kind,items=kind==='history'?this.data.history:this.data.records;
  if(!items.length){wx.showToast({title:'暂无可导出的记录',icon:'none'});return;}
  wx.showLoading({title:'正在生成文档'});
  try{
   let rows='';
   for(let i=0;i<items.length;i++){
    const item=items[i];let photos='';
    if(kind==='records'&&(item.photos||[]).length){
     for(const path of item.photos){const base64=await new Promise((resolve,reject)=>wx.getFileSystemManager().readFile({filePath:path,encoding:'base64',success:r=>resolve(r.data),fail:reject}));photos+='<p><img style="max-width:620px;height:auto" src="data:image/jpeg;base64,'+base64+'"/></p>';}
    }
    if(kind==='history') rows+='<h2>'+(i+1)+'. '+this.htmlEscape(item.title)+'</h2><p>时间：'+this.htmlEscape(item.time)+'</p><p>'+this.htmlEscape(item.result).replace(/\n/g,'<br/>')+'</p><hr/>';
    else rows+='<h2>'+(i+1)+'. '+this.htmlEscape(item.site||'未填写站点')+' / '+this.htmlEscape(item.device||'未填写设备')+'</h2><p>时间：'+this.htmlEscape(item.time)+'</p><p>现场情况：'+this.htmlEscape(item.desc)+'</p><p>处理措施：'+this.htmlEscape(item.action)+'</p>'+photos+'<hr/>';
   }
   const title=kind==='history'?'计算历史':'现场运维记录',html='<html><head><meta charset="utf-8"><style>body{font-family:Arial,"Microsoft YaHei";font-size:12pt;line-height:1.6}h1{font-size:20pt}h2{font-size:15pt}p{white-space:normal}img{max-width:620px}</style></head><body><h1>'+title+'</h1><p>导出时间：'+this.htmlEscape(new Date().toLocaleString())+'</p>'+rows+'</body></html>';
   const fs=wx.getFileSystemManager(),fileName=(kind==='history'?'计算历史':'现场记录')+'_'+Date.now()+'.doc',filePath=wx.env.USER_DATA_PATH+'/'+fileName;
   await new Promise((resolve,reject)=>fs.writeFile({filePath,data:html,encoding:'utf8',success:resolve,fail:reject}));
   wx.hideLoading();
   wx.openDocument({filePath,fileType:'doc',showMenu:true,success:()=>wx.showToast({title:'文档已生成'}),fail:()=>wx.showModal({title:'文档已生成',content:'文件保存在小程序本地目录。请使用微信文件分享或在支持的文档应用中打开。',showCancel:false})});
  }catch(err){wx.hideLoading();wx.showToast({title:'导出失败，请检查照片文件',icon:'none'});}
 },
 clearHistory(){wx.showModal({title:'确认清空',content:'确定清空全部计算历史吗？',success:r=>{if(r.confirm){wx.removeStorageSync('po_history');this.setData({history:[]})}}})},
 calculate(){const f=this.data.form,n=k=>Number(f[k]),rho=this.data.materialIndex===0?.0175:.0282,alpha=this.data.materialIndex===0?.00393:.00403,s=this.data.sections[this.data.sectionIndex],len=n('length'),i=n('current'),u=n('voltage'),pf=n('pf');let result='';
 if(this.data.active==='power'){const amps=n('p')*1000/(Math.sqrt(3)*n('u')*n('pf')*(n('eff')/100));result='估算线电流：'+amps.toFixed(2)+' A';}
 if(this.data.active==='transformer'){const rated=n('kva')*1000/(Math.sqrt(3)*n('tv'));result='额定低压电流：'+rated.toFixed(2)+' A；当前负载率：'+(n('ta')/rated*100).toFixed(1)+'%';}
 if(this.data.active==='cable'){const drop=Math.sqrt(3)*i*rho*len/s*pf;result='估算电压降：'+drop.toFixed(2)+' V（'+(drop/u*100).toFixed(2)+'%）';}
 if(this.data.active==='resistance'){const r=rho*len/s*(1+alpha*(n('temp')-20));const watts=3*i*i*r;const kwh=watts/1000*n('hours')*n('days');result='单程每相电阻：'+r.toFixed(5)+' Ω；三相平衡线损：'+watts.toFixed(2)+' W；月损耗电量：'+kwh.toFixed(2)+' kWh；估算电费：'+(kwh*n('tariff')).toFixed(2)+' 元';}
 if(this.data.active==='ampacity'){const idx=this.data.sectionIndex,base=(this.data.materialIndex===0?cu:al)[idx];if(!base){wx.showToast({title:'该规格暂无铝缆参考值',icon:'none'});return}const tf=({25:1.06,30:1,35:.94,40:.87,45:.79,50:.71})[n('ambient')]||1;const core=n('cores')===2?1.15:1;result='修正后估算载流量：'+(base*tf*core*n('group')).toFixed(1)+' A（基准 '+base+' A）';}
 if(this.data.active==='recommend'){const phase=this.data.phaseIndex===0?3:1,limit=n('drop'),tempFactor=({25:1.06,30:1,35:.94,40:.87,45:.79,50:.71})[n('ambient')]||1;const coreFactor=phase===1?1.15:1;let outputs=[];[['铜芯',cu,.0175,.00393],['铝芯',al,.0282,.00403]].forEach(([name,arr,r20,a])=>{const found=sections.map((x,k)=>({s:x,amp:arr[k]*tempFactor*coreFactor,drop:(phase===3?Math.sqrt(3):2)*i*r20*(1+a*(n('temp')-20))*len/x*pf/u*100})).find(x=>arr[sections.indexOf(x.s)]>0&&x.amp>=i&&x.drop<=limit);outputs.push(name+'：'+(found?found.s+' mm²（载流量 '+found.amp.toFixed(1)+' A，压降 '+found.drop.toFixed(2)+'%）':'未找到满足条件的规格'));});result=outputs.join('\n');}
 if(this.data.active==='fault'){result='【故障现象】\n'+faultNames[this.data.faultIndex]+'\n【排查建议】\n'+faultText[this.data.faultIndex]+'\n【现场记录建议】\n记录故障发生时间、设备型号/编号、告警代码、测量数据、负载状态及处理前后变化；无法确认原因时先保留告警和测量记录，按规程升级处理。';}
 if(this.data.active==='battery'){
  const load=n('bLoad'),groups=n('bGroups'),ah=n('bAh'),health=n('bHealth')/100,factor=n('bFactor')/100,target=n('bTarget');
  if(!(load>0&&groups>0&&ah>0&&health>0&&health<=1&&factor>0&&factor<=1&&target>0)){
    wx.showToast({title:'请检查输入，数值必须大于零，百分比不超过100',icon:'none'});return;
  }
  if(!Number.isInteger(groups)){wx.showToast({title:'并联组数请输入整数',icon:'none'});return}
  const rated=groups*ah,available=rated*health*factor,runtime=available/load;
  const requiredTotal=load*target/(health*factor),requiredPerGroup=requiredTotal/groups;
  const neededGroups=Math.ceil(load*target/(ah*health*factor));
  const enough=runtime>=target;
  result='【电池组配置】\n并联组数：'+groups+' 组；单组额定容量：'+ah.toFixed(1)+' Ah\n额定总容量：'+rated.toFixed(1)+' Ah\n【修正后可用容量】\n电池健康系数：'+(health*100).toFixed(0)+'%；放电综合修正系数：'+(factor*100).toFixed(0)+'%\n估算可用容量：'+available.toFixed(1)+' Ah\n【后备时间】\n直流负载：'+load.toFixed(1)+' A\n预计后备时间：'+runtime.toFixed(2)+' 小时（约 '+(runtime*60).toFixed(0)+' 分钟）\n目标后备时间：'+target.toFixed(1)+' 小时；'+(enough?'满足目标时间':'不满足目标时间')+'\n【反向容量计算】\n达到目标时间所需总额定容量：'+requiredTotal.toFixed(1)+' Ah\n按当前单组容量估算至少需要：'+neededGroups+' 组并联\n当前组数下每组至少需要：'+requiredPerGroup.toFixed(1)+' Ah';
  if(groups>1) result+='\n提示：并联电池组应尽量保持型号、容量、使用年限、连接电缆及充电条件一致，并核查各组电流分配。';
  result+='\n注意：这是基于用户输入修正系数的工程估算，不是厂家放电曲线计算；实际后备时间还受电池温度、放电倍率、终止电压、内阻和电池一致性影响。';
}
 if(!result){wx.showToast({title:'请检查输入参数',icon:'none'});return}this.setData({result});if(['power','transformer','cable','resistance','ampacity','recommend','battery'].includes(this.data.active))this.saveHistory(this.data.currentTitle,result);
 }
 ,deviceInput(e){this.setData({['deviceForm.'+e.currentTarget.dataset.key]:e.detail.value})},
 pickDeviceType(e){this.setData({'deviceForm.typeIndex':Number(e.detail.value)})},
 pickDeviceDate(e){this.setData({'deviceForm.installDate':e.detail.value})},
 deviceSearchInput(e){this.setData({deviceSearch:e.detail.value})},
 filteredDevices(){const q=(this.data.deviceSearch||'').trim().toLowerCase();if(!q)return this.data.devices;return this.data.devices.filter(d=>[d.code,d.name,d.site,d.model,d.type].join(' ').toLowerCase().includes(q))},
 refreshDeviceList(){this.setData({deviceList:this.filteredDevices()})},
 saveDevices(list){wx.setStorageSync('powerops_devices_v1',list);this.setData({devices:list},()=>this.refreshDeviceList())},
 resetDeviceForm(){this.setData({deviceForm:{id:'',code:'',name:'',typeIndex:0,site:'',location:'',model:'',params:'',installDate:'',cycleDays:'',note:''}})},
 saveDevice(){
  const f=this.data.deviceForm;
  const device=deviceCodec.sanitizeDevice({id:f.id||('d'+Date.now().toString(36)),code:f.code,name:f.name,type:deviceCodec.DEVICE_TYPES[f.typeIndex]||'其他',site:f.site,location:f.location,model:f.model,params:f.params,installDate:f.installDate,cycleDays:f.cycleDays,note:f.note});
  if(!device.code&&!device.name){wx.showToast({title:'请填写设备编号或名称',icon:'none'});return}
  const dup=this.data.devices.find(d=>d.id!==device.id&&device.code&&d.code===device.code);
  const doSave=()=>{const list=this.data.devices.filter(d=>d.id!==device.id);list.unshift(device);this.saveDevices(list);this.resetDeviceForm();wx.showToast({title:'已保存到台账'})};
  if(dup){wx.showModal({title:'编号重复',content:'台账中已有编号为 '+device.code+' 的设备（'+(dup.name||'')+'），仍要保存吗？',success:res=>{if(res.confirm)doSave()}})}else doSave();
 },
 editDevice(e){const d=this.data.devices.find(x=>x.id===e.currentTarget.dataset.id);if(!d)return;this.setData({deviceForm:{id:d.id,code:d.code,name:d.name,typeIndex:Math.max(0,deviceCodec.DEVICE_TYPES.indexOf(d.type)),site:d.site,location:d.location,model:d.model,params:d.params,installDate:d.installDate,cycleDays:d.cycleDays?String(d.cycleDays):'',note:d.note}});wx.pageScrollTo({scrollTop:0})},
 deleteDevice(e){const id=e.currentTarget.dataset.id;wx.showModal({title:'删除设备',content:'确定从台账删除这台设备吗？已打印的二维码标签不受影响。',success:res=>{if(res.confirm){this.saveDevices(this.data.devices.filter(d=>d.id!==id));if(this.data.deviceCard&&this.data.deviceCard.id===id)this.setData({deviceCard:null});wx.showToast({title:'已删除'})}}})},
 showDeviceCard(device,fromScan){
  this.setData({deviceCard:device,deviceCardFromScan:!!fromScan,qrTooLong:false},()=>{
   const built=deviceCodec.buildDeviceUrl(deviceCodec.WEB_BASE_URL,device);
   if(built.tooLong){this.setData({qrTooLong:true});return}
   this.drawQrLabel(device,built.url);
  });
 },
 openDeviceCard(e){const d=this.data.devices.find(x=>x.id===e.currentTarget.dataset.id);if(d)this.showDeviceCard(d,false)},
 closeDeviceCard(){this.setData({deviceCard:null,deviceCardFromScan:false,qrTooLong:false})},
 drawQrLabel(device,url){
  let qr;
  try{qr=qrcode(0,'M');qr.addData(url);qr.make()}catch(err){this.setData({qrTooLong:true});return}
  const count=qr.getModuleCount(),size=300,cell=size/count,ctx=wx.createCanvasContext('qrCanvas',this);
  ctx.setFillStyle('#ffffff');ctx.fillRect(0,0,360,470);
  ctx.setFillStyle('#172536');ctx.setFontSize(20);ctx.setTextAlign('center');
  ctx.fillText((device.name||device.code||'设备').slice(0,18),180,34);
  ctx.setFontSize(15);ctx.setFillStyle('#536679');
  ctx.fillText(((device.type||'')+'  编号：'+(device.code||'-')).slice(0,26),180,60);
  ctx.fillText(('站点：'+(device.site||'-')).slice(0,26),180,82);
  const ox=30,oy=96;
  ctx.setFillStyle('#ffffff');ctx.fillRect(ox-8,oy-8,size+16,size+16);
  ctx.setFillStyle('#000000');
  for(let r=0;r<count;r++)for(let c=0;c<count;c++)if(qr.isDark(r,c))ctx.fillRect(ox+c*cell,oy+r*cell,Math.ceil(cell),Math.ceil(cell));
  ctx.setFontSize(13);ctx.setFillStyle('#8190a0');
  ctx.fillText('扫码查看设备参数卡 · 电工运维助手',180,oy+size+34);
  ctx.draw();
 },
 saveQrLabel(){
  wx.canvasToTempFilePath({canvasId:'qrCanvas',width:360,height:470,destWidth:1080,destHeight:1410,success:res=>{
   wx.saveImageToPhotosAlbum({filePath:res.tempFilePath,success:()=>wx.showToast({title:'标签已保存到相册'}),fail:err=>{
    if(err&&/auth|authorize|permission/i.test(err.errMsg||'')){wx.showModal({title:'需要相册权限',content:'保存标签图片需要相册权限，请在设置中开启后重试。',confirmText:'去设置',success:r=>{if(r.confirm)wx.openSetting()}})}
    else wx.showToast({title:'保存失败',icon:'none'});
   }});
  },fail:()=>wx.showToast({title:'生成标签图片失败',icon:'none'})},this);
 },
 scanDevice(){
  wx.scanCode({onlyFromCamera:false,scanType:['qrCode'],success:res=>{
   const payload=deviceCodec.extractPayload(res.result||'');
   if(!payload){wx.showModal({title:'无法识别',content:'这个二维码不是设备参数卡（未找到设备数据）。',showCancel:false});return}
   try{const device=deviceCodec.decodeDevice(payload);this.showDeviceCard(device,true)}
   catch(err){wx.showModal({title:'参数卡解析失败',content:err.message||'二维码数据无效',showCancel:false})}
  },fail:err=>{if(err&&!/cancel/i.test(err.errMsg||''))wx.showToast({title:'扫码失败',icon:'none'})}});
 },
 importScannedDevice(){
  const device=this.data.deviceCard;if(!device)return;
  if(this.data.devices.some(d=>d.id===device.id||(device.code&&d.code===device.code))){wx.showToast({title:'台账中已有这台设备',icon:'none'});return}
  const list=[device].concat(this.data.devices);this.saveDevices(list);this.setData({deviceCardFromScan:false});wx.showToast({title:'已导入台账'});
 }

});
