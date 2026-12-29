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
const defaults={u:'380',p:'30',pf:'0.85',eff:'95',kva:'630',tv:'400',ta:'500',length:'100',current:'60',voltage:'380',temp:'70',hours:'24',days:'30',tariff:'0.8',ambient:'30',group:'1',cores:'3',drop:'5',bLoad:'100',bGroups:'2',bAh:'500',bHealth:'90',bFactor:'85',bTarget:'8'};
Page({
 data:{tabs:[{id:'power',name:'功率电流'},{id:'transformer',name:'变压器'},{id:'cable',name:'电压降'},{id:'resistance',name:'电阻线损'},{id:'ampacity',name:'载流量'},{id:'recommend',name:'截面推荐'},{id:'battery',name:'电池后备时间'},{id:'history',name:'计算历史'},{id:'fault',name:'故障排查'},{id:'check',name:'工程验收'},{id:'records',name:'现场记录'}],active:'power',currentTitle:'三相功率 / 电流计算',currentDesc:'按对称三相交流系统估算。',form:defaults,sections,sectionIndex:6,materials:['铜（Cu）','铝（Al）'],materialIndex:0,phases:['三相','单相'],phaseIndex:0,faultNames:["断路器 / 端子发热","低压断路器频繁跳闸","UPS 报相序错误","零线电流异常","变压器温度偏高","变压器异响 / 振动","电缆接头过热","线路电压偏低 / 压降过大","三相电流不平衡","设备无法启动","接触器频繁吸合 / 释放","电机过载 / 发热","绝缘电阻偏低","接地故障 / 漏电保护动作","蓄电池单体电压偏低","蓄电池内阻偏高","UPS 电池后备时间短","发电机无法启动","市电 / 发电机切换失败","通信电源模块告警","整流模块故障 / 输出异常","直流母线电压异常","机房温度过高 / 空调异常","风机不转 / 散热不良","防雷器状态窗异常"],faultIndex:0,result:'',history:wx.getStorageSync('po_history')||[],records:wx.getStorageSync('po_records')||[],record:{site:'',device:'',desc:'',action:'',photos:[]},checkedItems:[],checkItems:checks},
 onLoad(){this.setTabTitle('power')},
 setTabTitle(id){const map={power:['三相功率 / 电流计算','根据功率、电压、功率因数和效率估算电流。'],transformer:['变压器额定电流与负载率','估算变压器低压侧额定电流及负载率。'],cable:['三相线路电压降估算','按导体电阻分量进行初步估算。'],resistance:['电缆电阻与线损','计算导体电阻、线路损耗功率及估算电费。'],ampacity:['铜 / 铝电缆载流量估算','参考值按PVC 70℃、30℃环境，须结合实际敷设条件复核。'],recommend:['电缆截面自动推荐','同时按估算载流量和电压降筛选最小截面。'],battery:['通信机房蓄电池后备时间计算','按直流负载、并联电池组容量及修正系数估算后备时间。'],history:['电缆计算历史','成功计算自动保存在本机。'],fault:['常见故障排查','仅提供排查方向，操作须遵守安全规程。'],check:['配电 / 设备工程验收清单','按施工阶段逐项核查，勾选已完成项目并保留验收记录。'],records:['现场运维记录','记录巡检、故障处理、设备测量和整改情况。']};this.setData({currentTitle:map[id][0],currentDesc:map[id][1],result:''})},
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
  var type=e.currentTarget.dataset.type;
  var rows=type==='history'?this.data.history:this.data.records;
  if(!rows.length){wx.showToast({title:'暂无可导出内容',icon:'none'});return;}
  var fs=wx.getFileSystemManager(),title=type==='history'?'计算历史记录':'现场运维记录';
  function utf8(str){var encoded=unescape(encodeURIComponent(str));var a=new Uint8Array(encoded.length);for(var i=0;i<encoded.length;i++)a[i]=encoded.charCodeAt(i);return a;}
  function join(arrays){var size=0;arrays.forEach(function(a){size+=a.length;});var out=new Uint8Array(size),p=0;arrays.forEach(function(a){out.set(a,p);p+=a.length;});return out;}
  function u16(n){return new Uint8Array([n&255,(n>>>8)&255]);}
  function u32(n){return new Uint8Array([n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255]);}
  function crc32(a){var crc=-1;for(var i=0;i<a.length;i++){crc^=a[i];for(var j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xEDB88320:0);}return (crc^-1)>>>0;}
  function zip(files){
   var locals=[],centrals=[],offset=0;
   files.forEach(function(file){
    var name=utf8(file.name),data=typeof file.data==='string'?utf8(file.data):file.data,crc=crc32(data);
    var local=join([u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),name,data]);
    locals.push(local);
    centrals.push(join([u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]));
    offset+=local.length;
   });
   var central=join(centrals),end=join([u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(central.length),u32(offset),u16(0)]);
   return join(locals.concat([central,end])).buffer;
  }
  function xml(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');}
  function para(label,value){return '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">'+xml(label)+'</w:t></w:r><w:r><w:t xml:space="preserve">'+xml(value)+'</w:t></w:r></w:p>';}
  function heading(value){return '<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="32"/></w:rPr><w:t>'+xml(value)+'</w:t></w:r></w:p>';}
  function decode64(b64){var chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',out=[],buf=0,bits=0;for(var i=0;i<b64.length;i++){var v=chars.indexOf(b64.charAt(i));if(v<0)continue;buf=(buf<<6)|v;bits+=6;if(bits>=8){bits-=8;out.push((buf>>bits)&255);}}return new Uint8Array(out);}
  var files=[],rels=[],media=[],body=[heading(title),para('导出时间：',new Date().toLocaleString())],imageNo=0;
  function addPhoto(path){
   return new Promise(function(resolve){
    fs.readFile({filePath:path,encoding:'base64',success:function(res){
     imageNo++;var ext=(path.split('.').pop()||'jpg').toLowerCase();if(ext!=='png'&&ext!=='gif')ext='jpeg';
     var rid='rId'+imageNo,name='image'+imageNo+'.'+(ext==='jpeg'?'jpg':ext);
     media.push({name:'word/media/'+name,data:decode64(res.data)});
     rels.push('<Relationship Id="'+rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/'+name+'"/>');
     var pic='<w:p><w:r><w:drawing><wp:inline><wp:extent cx="3657600" cy="2743200"/><wp:docPr id="'+imageNo+'" name="现场照片'+imageNo+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+imageNo+'" name="'+name+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="3657600" cy="2743200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
     resolve(pic);
    },fail:function(){resolve(para('照片：','读取失败'));}});
   });
  }
  var tasks=[];
  if(type==='history'){
   rows.forEach(function(x,i){body.push(heading('计算记录 '+(i+1)),para('项目：',x.title),para('时间：',x.time),para('计算结果：',x.result));});
   tasks.push(Promise.resolve());
  }else{
   rows.forEach(function(x,i){
    body.push(heading('现场记录 '+(i+1)),para('站点/机房：',x.site),para('设备：',x.device),para('时间：',x.time),para('现场情况：',x.desc),para('处理措施：',x.action));
    (x.photos||[]).forEach(function(p){tasks.push(addPhoto(p).then(function(pxml){body.push(pxml);}));});
   });
  }
  Promise.all(tasks).then(function(){
   var documentXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'+body.join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>';
   var contentTypes='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Default Extension="gif" ContentType="image/gif"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
   files=[{name:'[Content_Types].xml',data:contentTypes},{name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},{name:'word/document.xml',data:documentXml},{name:'word/_rels/document.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels.join('')+'</Relationships>'}].concat(media);
   var path=wx.env.USER_DATA_PATH+'/'+(type==='history'?'计算历史':'现场记录')+'_'+Date.now()+'.docx';
   fs.writeFile({filePath:path,data:zip(files),success:function(){wx.openDocument({filePath:path,fileType:'docx',showMenu:true,fail:function(){wx.showToast({title:'DOCX已生成，当前微信无法预览，请从文件列表打开',icon:'none'});}});},fail:function(){wx.showToast({title:'DOCX文件生成失败',icon:'none'});}});
  }).catch(function(){wx.showToast({title:'导出失败，请重试',icon:'none'});});
 },
 calculate(){const f=this.data.form,n=k=>Number(f[k]),rho=this.data.materialIndex===0?.0175:.0282,alpha=this.data.materialIndex===0?.00393:.00403,s=this.data.sections[this.data.sectionIndex],len=n('length'),i=n('current'),u=n('voltage'),pf=n('pf');let result='';
 if(this.data.active==='power'){const amps=n('p')*1000/(Math.sqrt(3)*n('u')*n('pf')*(n('eff')/100));result='估算线电流：'+amps.toFixed(2)+' A';}
 if(this.data.active==='transformer'){const rated=n('kva')*1000/(Math.sqrt(3)*n('tv'));result='额定低压电流：'+rated.toFixed(2)+' A；当前负载率：'+(n('ta')/rated*100).toFixed(1)+'%';}
 if(this.data.active==='cable'){const drop=Math.sqrt(3)*i*rho*len/s*pf;result='估算电压降：'+drop.toFixed(2)+' V（'+(drop/u*100).toFixed(2)+'%）';}
 if(this.data.active==='resistance'){const r=rho*len/s*(1+alpha*(n('temp')-20));const watts=3*i*i*r;const kwh=watts/1000*n('hours')*n('days');result='单程每相电阻：'+r.toFixed(5)+' Ω；三相平衡线损：'+watts.toFixed(2)+' W；月损耗电量：'+kwh.toFixed(2)+' kWh；估算电费：'+(kwh*n('tariff')).toFixed(2)+' 元';}
 if(this.data.active==='ampacity'){const idx=this.data.sectionIndex,base=(this.data.materialIndex===0?cu:al)[idx];if(!base){wx.showToast({title:'该规格暂无铝缆参考值',icon:'none'});return}const tf=({25:1.06,30:1,35:.94,40:.87,45:.79,50:.71})[n('ambient')]||1;const core=n('cores')===2?1.15:1;result='修正后估算载流量：'+(base*tf*core*n('group')).toFixed(1)+' A（基准 '+base+' A）';}
 if(this.data.active==='recommend'){const phase=this.data.phaseIndex===0?3:1,limit=n('drop'),tempFactor=({25:1.06,30:1,35:.94,40:.87,45:.79,50:.71})[n('ambient')]||1;const coreFactor=phase===1?1.15:1;let outputs=[];[['铜芯',cu,.0175,.00393],['铝芯',al,.0282,.00403]].forEach(([name,arr,r20,a])=>{const found=sections.map((x,k)=>({s:x,amp:arr[k]*tempFactor*coreFactor,drop:(phase===3?Math.sqrt(3):2)*i*r20*(1+a*(n('temp')-20))*len/x*pf/u*100})).find(x=>arr[sections.indexOf(x.s)]>0&&x.amp>=i&&x.drop<=limit);outputs.push(name+'：'+(found?found.s+' mm²（载流量 '+found.amp.toFixed(1)+' A，压降 '+found.drop.toFixed(2)+'%）':'未找到满足条件的规格'));});result=outputs.join('\n');}
 if(this.data.active==='battery'){
   const load=n('bLoad'),groups=n('bGroups'),ah=n('bAh'),health=n('bHealth')/100,factor=n('bFactor')/100,target=n('bTarget');
   if(![load,groups,ah,health,factor,target].every(x=>Number.isFinite(x)&&x>0)||health>1||factor>1||!Number.isSafeInteger(groups)){
     wx.showToast({title:'请输入有效正数，组数为整数，系数不超过100%',icon:'none'});return;
   }
   const rated=groups*ah,available=rated*health*factor,runtime=available/load;
   const requiredTotal=load*target/(health*factor),requiredPerGroup=requiredTotal/groups;
   const neededGroups=Math.ceil(load*target/(ah*health*factor));
   if(![rated,available,runtime,runtime*60,requiredTotal,requiredPerGroup,neededGroups].every(Number.isFinite)||!Number.isSafeInteger(neededGroups)||runtime<=0||requiredTotal<=0||requiredPerGroup<=0||neededGroups<1){
     wx.showToast({title:'输入超出可计算范围',icon:'none'});return;
   }
   result='【电池组配置】\n并联电池组：'+groups+' 组；单组额定容量：'+ah.toFixed(1)+' Ah\n额定总容量：'+rated.toFixed(1)+' Ah\n【修正后可用容量】\n电池健康系数：'+(health*100).toFixed(0)+'%；放电综合修正系数：'+(factor*100).toFixed(0)+'%\n估算可用容量：'+available.toFixed(1)+' Ah\n【后备时间】\n直流负载：'+load.toFixed(1)+' A\n预计后备时间：'+runtime.toFixed(2)+' 小时（约 '+(runtime*60).toFixed(0)+' 分钟）\n目标后备时间：'+target.toFixed(1)+' 小时；'+(runtime>=target?'满足目标时间':'不满足目标时间')+'\n【反向容量计算】\n达到目标时间所需总额定容量：'+requiredTotal.toFixed(1)+' Ah\n按当前单组容量估算至少需要：'+neededGroups+' 组并联\n当前组数下每组至少需要：'+requiredPerGroup.toFixed(1)+' Ah';
   if(groups>1)result+='\n提示：并联电池组应核查型号、容量、年限、连接条件及组间电流分配。';
   result+='\n注意：结果仅供估算，实际后备时间须结合温度、放电倍率、终止电压、内阻及厂家放电曲线校核。';
 }
 if(this.data.active==='fault'){result=faultText[this.data.faultIndex];}
 if(!result){wx.showToast({title:'请检查输入参数',icon:'none'});return}this.setData({result});if(['power','transformer','cable','resistance','ampacity','recommend','battery'].includes(this.data.active))this.saveHistory(this.data.currentTitle,result);
 }
});