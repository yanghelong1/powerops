const sections=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300,400];
const cu=[14,19,25,32,43,57,75,92,110,140,170,192,219,248,291,334,387];
const al=[0,15,20,25,34,45,59,73,87,110,134,151,173,196,230,264,306];
const faultText=["检查负荷、三相平衡、端子压接及接触面；热成像比较同类点温差。停电验电后按厂家力矩检查，禁止带负荷紧固。","核对脱扣指示、负荷电流、短路接地及绝缘情况，排查启动冲击。不得反复强行合闸或擅自调大整定值。","按UPS输入制式核对相序，使用相序表测量并对照图纸；不能只凭线色判断。","检查三相负荷、谐波及N/PE分设情况，严禁随意短接N线与PE线。","核对负荷率、环境温度、测点及铭牌限值；检查风道、风机、接头和三相不平衡。","记录异响工况和位置，检查基础、铁芯夹件、风机及外部振动；伴随放电声或异常温升应按规程停运。","比较接头两侧温差，核对负荷电流、压接和氧化情况；停电验电后检查连接质量。","测量配电端与负载端电压，核对线路长度、截面、负荷、接头压降及单相过载。","同一负荷条件下测量三相电流电压，检查负载分配、缺相、触点及设备内部故障。","检查电源、控制电源、急停、联锁、熔断器、按钮、接触器线圈和保护记录。","检查控制电压、线圈参数、控制接点抖动和机械卡涩，结合动作记录定位。","核对额定电流、实际负载、机械卡阻、缺相和通风；测量三相电流，查明保护动作原因。","确认仪表和测试方法，隔离敏感设备后分段测试电缆与设备绝缘；异常查因后复测。","查看保护器动作指示、绝缘、外壳接地和线路破损，按规程分段定位；严禁旁路漏电保护。","核对单体浮充电压、温度、连接压降及采样线，比较同组单体；结合厂家阈值综合判断。","确认单位、温度、测试线接触和型号一致，逐只复测并比较离散程度；结合容量及端电压判断。","核对电池容量、负载功率、终止电压、充电状态和落后单体，必要时按规程做容量测试。","检查启动电池、燃油、急停、控制电源、进排气和故障代码；不得短接保护启动。","核对ATS模式、控制电源、相序、电压频率判据及联锁，查看事件记录；禁止未经确认并列电源。","查看告警代码和指示灯，核对交流输入、直流输出、均流、风扇及通信；按厂家手册排查。","核对模块交流输入、输出、限流、均流和温度告警，检查风道与接插件，确认型号兼容。","测量母线电压，核对监控设定、整流输出、电池状态、负载突变和采样线。","核对温湿度、空调设定、回风、滤网、冷凝器及冷热通道；高温告警优先保障设备安全。","检查风机电源、控制信号、保险、轴承、滤网、转向及风道堵塞。","查看状态指示和遥信，检查接地引线、后备保护及受潮痕迹，按规程更换匹配型号。"];
const checks=[
'一、施工资料与设备进场：核对施工图、设计变更、会审记录及审批手续',
'核对设备合格证、出厂试验报告、说明书及型式试验资料',
'核对设备型号、规格、额定电压、电流、容量与设计要求一致',
'核查施工单位资质、特种作业人员证件及安全技术交底记录',
'二、配电柜与箱体：检查柜体安装位置、垂直度、水平度、固定及基础槽钢',
'检查柜门开启、柜间拼接、母线室隔板及防护等级',
'检查柜内元器件型号、规格、安装位置及标识',
'检查仪表、指示灯、按钮、转换开关及测量回路工作状态',
'检查端子排编号、二次线压接、线号管及接线图一致性',
'三、母排与断路器：检查母排规格、相序排列、相色标识及连接搭接面',
'检查母排螺栓紧固、力矩标记、绝缘支撑及相间距离',
'核对断路器额定电流、分断能力、极数及保护功能',
'核对过载、短路、接地保护整定值与设计计算及上下级配合',
'检查隔离开关、熔断器、接触器及机械/电气联锁',
'四、电缆与线路：核对电缆型号、截面、芯数、额定电压及敷设路径',
'检查电缆桥架、线槽、保护管固定、弯曲半径及填充率',
'检查电缆终端头、中间接头制作、压接质量及相色标识',
'检查电缆挂牌、回路编号、两端标识及防火分隔穿越封堵',
'核对N线与PE线分设，检查保护导体连续性及接地连接',
'五、试验与接地防雷：测量主回路及控制回路绝缘电阻并记录测试条件',
'按设计及规范要求测试接地电阻、等电位连接和接地连续性',
'检查防雷接闪、引下线、接地装置、浪涌保护器状态、后备保护及接地引线',
'核对相序、极性、回路导通及控制逻辑，形成测试记录',
'六、变压器与UPS：检查变压器本体、基础、附件、接线及铭牌参数',
'检查变压器油位/温度/声音（适用时）、通风散热及保护装置',
'检查UPS输入输出制式、相序、旁路切换及告警功能',
'核对UPS电池组型号、数量、连接极性、端子紧固及直流保护',
'七、蓄电池与发电机：逐只检查蓄电池外观、鼓胀、漏液、极柱及编号',
'测量并记录蓄电池单体电压、内阻/电导及整组浮充电压',
'检查发电机燃油、冷却、排烟、通风、接地及输出开关',
'检查市电/发电机自动切换、启动联动及带载运行情况',
'八、安全消防与交付：检查防火封堵、防水、防潮、防小动物及安全警示',
'完成送电前检查、空载/负载试运行、温升及异常声响检查',
'整理竣工图、隐蔽验收、试验报告、设备资料及现场照片',
'记录缺陷整改责任人和期限，复验合格后签字确认并办理移交'
];
const defaults={u:'380',p:'30',pf:'0.85',eff:'95',kva:'630',tv:'400',ta:'500',length:'100',current:'60',voltage:'380',temp:'70',hours:'24',days:'30',tariff:'0.8',ambient:'30',group:'1',cores:'3',drop:'5'};
Page({
 data:{tabs:[{id:'power',name:'功率电流'},{id:'transformer',name:'变压器'},{id:'cable',name:'电压降'},{id:'resistance',name:'电阻线损'},{id:'ampacity',name:'载流量'},{id:'recommend',name:'截面推荐'},{id:'history',name:'计算历史'},{id:'fault',name:'故障排查'},{id:'check',name:'工程验收'},{id:'records',name:'现场记录'}],active:'power',currentTitle:'三相功率 / 电流计算',currentDesc:'按对称三相交流系统估算。',form:defaults,sections,sectionIndex:6,materials:['铜（Cu）','铝（Al）'],materialIndex:0,phases:['三相','单相'],phaseIndex:0,faultNames:["断路器 / 端子发热","低压断路器频繁跳闸","UPS 报相序错误","零线电流异常","变压器温度偏高","变压器异响 / 振动","电缆接头过热","线路电压偏低 / 压降过大","三相电流不平衡","设备无法启动","接触器频繁吸合 / 释放","电机过载 / 发热","绝缘电阻偏低","接地故障 / 漏电保护动作","蓄电池单体电压偏低","蓄电池内阻偏高","UPS 电池后备时间短","发电机无法启动","市电 / 发电机切换失败","通信电源模块告警","整流模块故障 / 输出异常","直流母线电压异常","机房温度过高 / 空调异常","风机不转 / 散热不良","防雷器状态窗异常"],faultIndex:0,result:'',history:wx.getStorageSync('po_history')||[],records:wx.getStorageSync('po_records')||[],record:{site:'',device:'',desc:'',action:'',photos:[]},checkedItems:[],checkItems:checks},
 onLoad(){this.setTabTitle('power')},
 setTabTitle(id){const map={power:['三相功率 / 电流计算','根据功率、电压、功率因数和效率估算电流。'],transformer:['变压器额定电流与负载率','估算变压器低压侧额定电流及负载率。'],cable:['三相线路电压降估算','按导体电阻分量进行初步估算。'],resistance:['电缆电阻与线损','计算导体电阻、线路损耗功率及估算电费。'],ampacity:['铜 / 铝电缆载流量估算','参考值按PVC 70℃、30℃环境，须结合实际敷设条件复核。'],recommend:['电缆截面自动推荐','同时按估算载流量和电压降筛选最小截面。'],history:['电缆计算历史','成功计算自动保存在本机。'],fault:['常见故障排查','仅提供排查方向，操作须遵守安全规程。'],check:['配电 / 设备工程验收清单','按施工阶段逐项核查，勾选已完成项目并保留验收记录。'],records:['现场运维记录','记录巡检、故障处理、设备测量和整改情况。']};this.setData({currentTitle:map[id][0],currentDesc:map[id][1],result:''})},
 switchTab(e){const id=e.currentTarget.dataset.id;this.setData({active:id});this.setTabTitle(id)},
 inputChange(e){this.setData({['form.'+e.currentTarget.dataset.key]:e.detail.value})},
 pickSection(e){this.setData({sectionIndex:Number(e.detail.value)})},pickMaterial(e){this.setData({materialIndex:Number(e.detail.value)})},pickPhase(e){this.setData({phaseIndex:Number(e.detail.value)})},pickFault(e){this.setData({faultIndex:Number(e.detail.value)})},
 recordInput(e){this.setData({['record.'+e.currentTarget.dataset.key]:e.detail.value})},
 toggleCheck(e){const item=e.currentTarget.dataset.item;let a=this.data.checkedItems.slice();a=a.includes(item)?a.filter(x=>x!==item):a.concat(item);this.setData({checkedItems:a,result:'已完成 '+a.length+' / '+checks.length+' 项，未完成 '+(checks.length-a.length)+' 项。'})},
 clearChecks(){this.setData({checkedItems:[],result:'已清空勾选。'})},
 saveHistory(title,result){let a=[{id:Date.now(),title,time:new Date().toLocaleString(),result},...this.data.history].slice(0,100);wx.setStorageSync('po_history',a);this.setData({history:a})},
 clearHistory(){wx.showModal({title:'清空计算历史',content:'确定删除本机保存的全部计算历史吗？此操作不可恢复。',success:r=>{if(r.confirm){wx.removeStorageSync('po_history');this.setData({history:[],result:''});wx.showToast({title:'历史已清空',icon:'success'});}}});},
 choosePhoto(){wx.chooseMedia({count:9,mediaType:['image'],sourceType:['album','camera'],success:r=>{const photos=(this.data.record.photos||[]).concat(r.tempFiles.map(x=>x.tempFilePath)).slice(0,9);this.setData({'record.photos':photos})}})},
 previewPhoto(e){wx.previewImage({current:e.currentTarget.dataset.src,urls:this.data.record.photos||[]})},
 removePhoto(e){const i=Number(e.currentTarget.dataset.index),p=(this.data.record.photos||[]).slice();p.splice(i,1);this.setData({'record.photos':p})},
 saveRecord(){const r=this.data.record;if(!r.site&&!r.device&&!r.desc&&!r.action&&!(r.photos||[]).length){wx.showToast({title:'请至少填写一项内容',icon:'none'});return}let a=[{id:Date.now(),time:new Date().toLocaleString(),...r},...this.data.records];wx.setStorageSync('po_records',a);this.setData({records:a,record:{site:'',device:'',desc:'',action:'',photos:[]}});wx.showToast({title:'保存成功'})},
 deleteRecord(e){const id=Number(e.currentTarget.dataset.id);wx.showModal({title:'删除记录',content:'确定删除这条现场记录吗？',success:r=>{if(r.confirm){const a=this.data.records.filter(x=>x.id!==id);wx.setStorageSync('po_records',a);this.setData({records:a})}}})},
 exportWord(e){
  var type=e.currentTarget.dataset.type,rows=type==='history'?this.data.history:this.data.records;
  if(!rows.length){wx.showToast({title:'暂无可导出内容',icon:'none'});return;}
  var fs=wx.getFileSystemManager(),title=type==='history'?'计算历史记录':'现场运维记录';
  var rt=function(v){var s=String(v==null?'':v),o='';for(var i=0;i<s.length;i++){var ch=s.charAt(i),n=s.charCodeAt(i);if(ch==='\\')o+='\\\\';else if(ch==='{')o+='\\{';else if(ch==='}')o+='\\}';else if(ch==='\n')o+='\\par ';else if(n>=32&&n<=126)o+=ch;else o+='\\u'+(n>32767?n-65536:n)+'?';}return o;};
  var imageHex=function(b){var a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',o='',buf=0,bits=0;for(var i=0;i<b.length;i++){var v=a.indexOf(b.charAt(i));if(v<0)continue;buf=(buf<<6)|v;bits+=6;if(bits>=8){bits-=8;o+=('0'+((buf>>bits)&255).toString(16)).slice(-2);}}return o;};
  var photo=function(p){return new Promise(function(resolve){fs.readFile({filePath:p,encoding:'base64',success:function(r){var ext=(p.split('.').pop()||'jpg').toLowerCase();resolve('{\\pict'+(ext==='png'?'\\pngblip':'\\jpegblip')+'\\picwgoal5000\\pichgoal3500 '+imageHex(r.data)+'}');},fail:function(){resolve('(照片读取失败)');}});});};
  function write(body){
   var data='{\\rtf1\\ansi\\ansicpg1252\\deff0\\uc1{\\fonttbl{\\f0\\fnil\\fcharset134 SimSun;}}\\viewkind4\\f0\\fs24\\b\\fs32 '+rt(title)+'\\b0\\fs24\\par '+rt('导出时间：'+new Date().toLocaleString())+'\\par\\par '+body+'}';
   var path=wx.env.USER_DATA_PATH+'/'+(type==='history'?'计算历史':'现场记录')+'_'+Date.now()+'.doc';
   fs.writeFile({filePath:path,data:data,encoding:'utf8',success:function(){wx.openDocument({filePath:path,fileType:'doc',showMenu:true,fail:function(){wx.showToast({title:'文档已生成，打开失败，请检查微信版本',icon:'none'});}});},fail:function(){wx.showToast({title:'文件写入失败',icon:'none'});}});
  }
  if(type==='history'){
   var body=rows.map(function(x,i){return '\\b '+rt('计算记录 '+(i+1))+'\\b0\\par '+rt('项目：'+x.title)+'\\par '+rt('时间：'+x.time)+'\\par '+rt('结果：'+x.result)+'\\par\\par ';}).join('');
   write(body);
  }else{
   var tasks=rows.map(function(x,i){
    var b='\\b '+rt('现场记录 '+(i+1))+'\\b0\\par '+rt('站点/机房：'+x.site)+'\\par '+rt('设备：'+x.device)+'\\par '+rt('时间：'+x.time)+'\\par '+rt('现场情况：'+x.desc)+'\\par '+rt('处理措施：'+x.action)+'\\par ';
    return (x.photos||[]).length?Promise.all(x.photos.map(photo)).then(function(img){return b+img.join('\\par ')+'\\par\\par ';}):Promise.resolve(b+'\\par ');
   });
   Promise.all(tasks).then(function(a){write(a.join(''));}).catch(function(){wx.showToast({title:'导出失败，请重试',icon:'none'});});
  }
 },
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