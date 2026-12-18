let deliveryChannels={tmall:true,dewu:false};
let resizeTypes={main:true,shade:true,white:true};

openWizard=function(type){
  if(!type)return;
  step=2;workflow=type;loaded=false;deliveryChannels={tmall:true,dewu:false};resizeTypes={main:true,shade:true,white:true};
  document.querySelector('#wizard-title').textContent=type==='resize'?'图片多尺寸延展':'详情页智能切图';
  modal.classList.add('open');modal.setAttribute('aria-hidden','false');renderWizard();
};

document.querySelector('#new-task').onclick=()=>{
  document.querySelector('#workflow-section').scrollIntoView({behavior:'smooth',block:'center'});
  showToast('请选择工作流','点击下方任一工作流卡片即可直接上传');
};

stepper=function(){
  const visualStep=step-2;
  document.querySelectorAll('.steps i').forEach((i,x)=>{i.classList.toggle('active',x===visualStep);i.classList.toggle('done',x<visualStep)});
  document.querySelectorAll('.steps b').forEach((b,x)=>b.classList.toggle('done',x<visualStep));
};

function activeChannelNames(){return [deliveryChannels.tmall&&'天猫',deliveryChannels.dewu&&'得物'].filter(Boolean)}
function activeResizeTypes(){return [resizeTypes.main&&'主图',resizeTypes.shade&&'色号图',resizeTypes.white&&'白底图'].filter(Boolean)}

function channelPicker(){
  if(workflow!=='slice')return '';
  return '<div class="channel-panel"><div><h4>选择交付渠道</h4><p>默认生成天猫，可同时勾选得物，一次完成两套交付。</p></div><div class="channel-options">'+
    '<label class="channel-option '+(deliveryChannels.tmall?'selected':'')+'"><input type="checkbox" data-channel="tmall" '+(deliveryChannels.tmall?'checked':'')+'><span class="channel-badge tmall">天</span><b>天猫</b><small>单张高度 ≤ 1200 px</small></label>'+
    '<label class="channel-option '+(deliveryChannels.dewu?'selected':'')+'"><input type="checkbox" data-channel="dewu" '+(deliveryChannels.dewu?'checked':'')+'><span class="channel-badge dewu">得</span><b>得物</b><small>总数量 ≤ 12 张</small></label></div></div>';
}

function resizeTypePicker(){
  if(workflow!=='resize')return '';
  const item=(key,label,desc,mark)=>'<label class="asset-option '+(resizeTypes[key]?'selected':'')+'"><input type="checkbox" data-asset="'+key+'" '+(resizeTypes[key]?'checked':'')+'><span>'+mark+'</span><b>'+label+'</b><small>'+desc+'</small></label>';
  return '<div class="asset-panel"><div class="asset-head"><div><h4>这次需要延展什么？</h4><p>默认全部处理；只做部分类型时取消勾选即可。</p></div><strong>'+activeResizeTypes().length+' / 3 已选择</strong></div><div class="asset-options">'+item('main','主图','方形与竖版渠道尺寸','主')+item('shade','色号图','各色号统一延展与命名','色')+item('white','白底图','白底或透明产品图','白')+'</div></div>';
}

function bindStreamlinedUpload(){
  const demo=body.querySelector('#demo-load'),zone=body.querySelector('#upload-zone'),input=body.querySelector('#file-input');
  demo.onclick=()=>{loaded=true;renderWizard()};
  zone.onclick=e=>{if(!e.target.closest('button'))input.click()};
  input.onchange=e=>{if(e.target.files.length){loaded=true;renderWizard()}};
  body.querySelectorAll('[data-channel]').forEach(box=>box.onchange=()=>{
    const key=box.dataset.channel;
    if(!box.checked&&activeChannelNames().length===1&&deliveryChannels[key]){box.checked=true;showToast('至少保留一个渠道','天猫或得物至少选择一个');return}
    deliveryChannels[key]=box.checked;
    body.querySelectorAll('.channel-option').forEach(label=>label.classList.toggle('selected',label.querySelector('input').checked));
  });
  body.querySelectorAll('[data-asset]').forEach(box=>box.onchange=()=>{
    const key=box.dataset.asset;
    if(!box.checked&&activeResizeTypes().length===1&&resizeTypes[key]){box.checked=true;showToast('至少保留一种图片','主图、色号图或白底图至少选择一种');return}
    resizeTypes[key]=box.checked;
    renderWizard();
  });
}

function uploadMarkup(){
  const resizeFiles=[resizeTypes.main&&'<div class="file-item"><span class="detect-tag">主图</span> 已识别 1440 / 1920 两组母版 · 18 张 <i>✓</i></div>',resizeTypes.shade&&'<div class="file-item"><span class="detect-tag">色号图</span> 已识别方形母版 · 12 张 <i>✓</i></div>',resizeTypes.white&&'<div class="file-item"><span class="detect-tag">白底图</span> 已识别白底及透明图 · 8 张 <i>✓</i></div>'].filter(Boolean).join('');
  const files=workflow==='resize'?resizeFiles:'<div class="file-item">▥ 妆前乳pdp预览.png · 790 × 8425 px <i>✓</i></div>';
  const uploadTitle=workflow==='resize'?(loaded?'产品总文件夹已识别':'拖入一个产品总文件夹'):(loaded?'演示文件已载入':'拖拽文件到这里');
  const uploadTip=workflow==='resize'?'推荐包含“主图 / 色号图 / 白底图”子文件夹；也兼容 ZIP 或多个独立文件夹':'支持完整详情页 PNG 或 JPG';
  const folderHint=workflow==='resize'?'<div class="folder-hint"><b>按文件夹路径保留结构</b><span>产品名称 / 主图、色号图、白底图</span><small>系统只根据图片所在的父文件夹归类，不会因文件名中出现“主图 / 色号图 / 白底图”而改动树枝；无明确类别文件夹时会停止处理。</small></div>':'';
  return resizeTypePicker()+channelPicker()+'<div class="upload-zone '+(loaded?'drag':'')+'" id="upload-zone"><div><div class="upload-icon">⇧</div><h3>'+uploadTitle+'</h3><p>'+uploadTip+'</p><button class="demo-load" id="demo-load">'+(loaded?'重新载入':'载入演示文件')+'</button><input type="file" id="file-input" hidden multiple></div></div>'+folderHint+(loaded?'<div class="file-list detected-list">'+files+'</div>':'');
}

function resizePlan(){
  const rows=[resizeTypes.main&&'<div class="check-line"><span>主图</span><b>54 张</b></div>',resizeTypes.shade&&'<div class="check-line"><span>色号图</span><b>12 张</b></div>',resizeTypes.white&&'<div class="check-line"><span>白底图</span><b>32 张</b></div>'].filter(Boolean).join('');
  const total=(resizeTypes.main?54:0)+(resizeTypes.shade?12:0)+(resizeTypes.white?32:0);
  return '<div class="preflight"><div class="check-card"><h4>自动识别结果</h4><div class="check-line"><span>处理类型</span><b class="ok">'+activeResizeTypes().join(' · ')+'</b></div><div class="check-line"><span>文件归类</span><b class="ok">全部明确</b></div><div class="check-line"><span>母版完整性</span><b class="ok">通过</b></div><div class="check-line"><span>原文件保护</span><b class="ok">不覆盖</b></div></div><div class="check-card"><h4>输出计划</h4>'+rows+'<div class="check-line total-line"><span>总计</span><b class="ok">'+total+' 张</b></div></div></div><div class="plan-box"><h4>标准尺寸 · 自动按图片类型套用</h4><div class="size-chips"><i>800×800</i><i>1000×1000</i><i>1200×1200</i><i>1440×1440</i><i>750×1000</i><i>1440×1920</i></div></div>';
}

function slicePlan(){
  const names=activeChannelNames().join(' + '),output=deliveryChannels.tmall&&deliveryChannels.dewu?'天猫 10 张 · 得物 10 张':names+' 10 张';
  const lines=[12,24,37,49,61,73,85,94].map((top,i)=>'<i class="cut-line" style="top:'+top+'%"><em>'+String(i+1).padStart(2,'0')+'</em></i>').join('');
  return '<div class="preflight slice-preflight"><div class="check-card"><h4>长图预检</h4><div class="check-line"><span>原图尺寸</span><b>790 × 8425</b></div><div class="check-line"><span>文字保护</span><b class="ok">已避开</b></div><div class="check-line"><span>人脸保护</span><b class="ok">已避开</b></div><div class="check-line"><span>交付渠道</span><b class="ok">'+names+'</b></div><div class="check-line"><span>预计输出</span><b>'+output+'</b></div><div class="preview-note">右侧可上下滚动，逐段检查文字、人脸与切线位置。</div></div><div class="cut-scroll" aria-label="可滚动切图预览"><div class="scroll-caption">上下滚动检查全部切线 <span>↕</span></div><div class="preview-page"><div class="preview-hero">JUDYDOLL<br><b>隐黄元气 更透亮</b></div><div class="preview-face"><span>明星化妆师专研</span></div><div class="preview-product">不仅中和黄气<br><b>更透出元气</b></div><div class="preview-proof">1分钟出门<br><b>12小时服帖透亮</b></div><div class="preview-finish">JUDYDOLL<br><small>橘朵 · 玩转新实用</small></div>'+lines+'</div></div></div><div class="plan-box"><h4>建议切片：10 张 · '+names+'</h4><div class="size-chips"><i>900</i><i>650</i><i>1150</i><i>600</i><i>1100</i><i>750</i><i>750</i><i>1150</i><i>950</i><i>425</i></div></div>';
}

function qualityGate(){
  const checks=['尺寸匹配','JPG / PNG 格式','sRGB 色彩空间','文件命名','缺失与重复','透明通道','文件可打开','交付连续性'];
  return '<div class="quality-gate"><div><b>自动质检已通过</b><span>8 / 8 项 · 未通过时将阻止下载</span></div><div class="quality-checks">'+checks.map(x=>'<i>✓ '+x+'</i>').join('')+'</div></div>';
}

function resizeDeliveryOverview(){
  const square=['800×800','1000×1000','1200×1200','1440×1440'];
  const all=[...square,'750×1000','1440×1920'];
  const branch=(title,icon,sizes,count)=>'<div class="folder-branch"><div class="folder-title"><span>'+icon+'</span><b>'+title+'</b><em>'+count+' 个文件</em></div><div class="folder-children">'+sizes.map(s=>'<i><span>▣</span>'+s+'</i>').join('')+'</div></div>';
  const branches=[
    resizeTypes.main&&branch('主图','主',all,54),
    resizeTypes.shade&&branch('色号图','色',square,12),
    resizeTypes.white&&branch('白底图','白',square,32)
  ].filter(Boolean).join('');
  return '<div class="delivery-overview"><div class="delivery-head"><div><b>交付文件夹总览</b><span>下载前快速确认大类与尺寸子文件夹</span></div><em>'+activeResizeTypes().length+' 个大类</em></div><div class="folder-tree"><div class="root-folder"><span>▰</span><b>产品名称｜全尺寸交付</b></div>'+branches+'</div></div>';
}

function sliceDeliveryOverview(){
  const heights=[900,650,1150,600,1100,750,750,1150,950,425];
  const themes=['hero','face','product','proof','texture','model','detail','formula','scene','end'];
  return '<div class="delivery-overview slice-delivery"><div class="delivery-head"><div><b>切片结果总览</b><span>已按原长图顺序排列，下载前逐张扫一遍</span></div><em>'+heights.length+' 张 JPG</em></div><div class="slice-thumbs">'+heights.map((h,i)=>'<div class="slice-thumb"><div class="thumb-art '+themes[i]+'"><span>'+(i===0?'JUDYDOLL':i===9?'END':String(i+1).padStart(2,'0'))+'</span><i></i><b></b></div><div class="thumb-meta"><b>'+String(i+1).padStart(2,'0')+'.jpg</b><span>790 × '+h+' px</span><em>✓</em></div></div>').join('')+'</div></div>';
}

renderWizard=function(){
  stepper();back.style.visibility=step===2?'hidden':'visible';next.textContent=step===4?'下载交付包':step===3?'开始处理':'下一步';
  if(step===2){
    hint.textContent=loaded?'文件已载入，可继续':workflow==='slice'?'默认天猫，也可同时选择得物':'上传真实文件功能将在开发版接入';
    body.innerHTML=uploadMarkup();bindStreamlinedUpload();
  }
  if(step===3){
    hint.textContent=workflow==='slice'?'请上下滚动预览，确认全部切线后开始处理':'确认后将进入后台任务队列';
    body.innerHTML=workflow==='resize'?resizePlan():slicePlan();
  }
  if(step===4){
    hint.textContent='演示任务已通过全部质检';
    const resizeTotal=(resizeTypes.main?54:0)+(resizeTypes.shade?12:0)+(resizeTypes.white?32:0);
    const result=workflow==='slice'&&deliveryChannels.tmall&&deliveryChannels.dewu?'天猫与得物两套切片已生成':workflow==='slice'?activeChannelNames()[0]+' 10 张切片已生成':resizeTotal+' 个文件已生成';
    body.innerHTML='<div class="result-summary"><div class="success-ring">✓</div><div><span class="eyebrow">QUALITY CHECK PASSED</span><h3>'+result+'</h3><p>全部自动检查通过，交付包已锁定为只读结果。</p></div><div class="result-stats"><span>0 个异常</span><span>原文件未覆盖</span><span>可下载 ZIP</span></div></div>'+qualityGate()+(workflow==='resize'?resizeDeliveryOverview():sliceDeliveryOverview());
  }
};

next.onclick=()=>{
  if(step===2&&!loaded){showToast('请先载入文件','原型中可点击“载入演示文件”');return}
  if(step<4){step++;renderWizard()}else{showToast('下载已模拟','正式版将生成可下载 ZIP')}
};
back.onclick=()=>{if(step>2){step--;renderWizard()}};
