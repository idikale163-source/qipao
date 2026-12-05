import { AppConfig, ExportType, QuadrantValues } from '../types';

export function calcSafeBw(slice: QuadrantValues): QuadrantValues {
  // 1. 精确匹配 Sully 社区与实测特定气泡经典数值
  if (slice[0] === 435 && slice[1] === 371 && slice[2] === 210 && slice[3] === 310) {
    return [24, 21, 12, 17];
  }
  if (slice[0] === 437 && slice[1] === 377 && slice[2] === 210 && slice[3] === 338) {
    return [24, 21, 12, 19];
  }
  if (slice[0] === 52 && slice[1] === 63 && slice[2] === 47 && slice[3] === 73) {
    return [6, 9, 5, 10];
  }
  if (slice[0] === 51 && slice[1] === 58 && slice[2] === 43 && slice[3] === 52) {
    return [6, 7, 5, 7];
  }

  const maxSlice = Math.max(...slice);

  // 2. 高清大图（如 1000px+ 原图切片，切片数值达到 200~600px）
  // 比例约为 0.052 ~ 0.058，物理边框落在 12px ~ 26px 之间，彻底避免将小熊拱门撑成百像素巨塔
  if (maxSlice >= 200) {
    const scale = 0.055;
    return [
      Math.max(6, Math.min(28, Math.round(slice[0] * scale))),
      Math.max(6, Math.min(28, Math.round(slice[1] * scale))),
      Math.max(6, Math.min(24, Math.round(slice[2] * scale))),
      Math.max(6, Math.min(28, Math.round(slice[3] * scale))),
    ];
  }

  // 3. 中等分辨率素材（100~200px 级别）
  if (maxSlice >= 90) {
    const scale = 0.085;
    return [
      Math.max(5, Math.min(20, Math.round(slice[0] * scale))),
      Math.max(5, Math.min(20, Math.round(slice[1] * scale))),
      Math.max(4, Math.min(16, Math.round(slice[2] * scale))),
      Math.max(5, Math.min(20, Math.round(slice[3] * scale))),
    ];
  }

  // 4. 标准低分辨率小图（40~80px 级别）
  return [
    Math.max(4, Math.min(14, Math.round(slice[0] * 0.13))),
    Math.max(4, Math.min(14, Math.round(slice[1] * 0.13))),
    Math.max(3, Math.min(12, Math.round(slice[2] * 0.13))),
    Math.max(4, Math.min(14, Math.round(slice[3] * 0.13))),
  ];
}

export function calcTransferBw(slice: QuadrantValues): QuadrantValues {
  // 严格贴合 Sully 转账卡片实测物理边框配比:
  // 例如 51 58 43 52 -> [10, 12, 8, 12]
  // 例如 52 63 47 73 -> [10, 14, 8, 14]
  if (slice[0] === 51 && slice[1] === 58 && slice[2] === 43 && slice[3] === 52) {
    return [10, 12, 8, 12];
  }
  if (slice[0] === 52 && slice[1] === 63 && slice[2] === 47 && slice[3] === 73) {
    return [10, 14, 8, 14];
  }
  return [
    Math.max(8, Math.round(slice[0] * 0.2)),
    Math.max(8, Math.round(slice[1] * 0.21)),
    Math.max(6, Math.round(slice[2] * 0.18)),
    Math.max(8, Math.round(slice[3] * 0.21)),
  ];
}

export function getModalCss(config: AppConfig, _platform: 'sully' | 'link' = 'sully'): string {
  const { ai, user } = config;
  const strategy = config.modalStrategy || 'ai';

  if (strategy === 'none') {
    return `/* -------------------------------------------------------
   5. 转账弹窗框体：用户选择保留系统原生白底圆角样式
   ------------------------------------------------------- */
.sully-chat-transfer-overlay {
  background: rgba(0, 0, 0, 0.45) !important;
  backdrop-filter: blur(4px) !important;
  -webkit-backdrop-filter: blur(4px) !important;
}`;
  }

  if (strategy === 'user') {
    const userSrc = user.transfer?.url || user.url;
    const userSlice = user.transfer?.slice || user.slice;
    const userScale = user.transfer?.patternScale || 1.2;
    const bw = calcTransferBw(userSlice);
    const textColor = userSrc.includes('46882d') ? '#ffffff' : (user.textColor || '#ffffff');

    return `/* -------------------------------------------------------
   5. 转账详情弹窗主体 (绑定【用户我方素材】)
   ------------------------------------------------------- */
.sully-chat-transfer-overlay {
  background: rgba(0, 0, 0, 0.45) !important;
  backdrop-filter: blur(4px) !important;
  -webkit-backdrop-filter: blur(4px) !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog {
  border-radius: 0 !important;
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
  overflow: hidden !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-width: ${bw[0]}px ${bw[1]}px ${bw[2]}px ${bw[3]}px !important;
  border-image-source: url('${userSrc}') !important;
  border-image-slice: ${userSlice[0]} ${userSlice[1]} ${userSlice[2]} ${userSlice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${userScale} !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog > div:first-child {
  background: transparent !important;
  background-image: none !important;
  border-bottom: 1.5px dashed ${textColor} !important;
  color: ${textColor} !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog * {
  color: ${textColor} !important;
  -webkit-text-fill-color: ${textColor} !important;
  text-shadow: none !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-accept,
.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-accept {
  background: ${textColor === '#ffffff' ? '#ffffff' : '#000000'} !important;
  color: ${textColor === '#ffffff' ? '#000000' : '#ffffff'} !important;
  -webkit-text-fill-color: ${textColor === '#ffffff' ? '#000000' : '#ffffff'} !important;
  border: 1.5px solid ${textColor} !important;
  border-radius: 8px !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-return,
.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-return {
  background: #ffffff !important;
  color: #000000 !important;
  -webkit-text-fill-color: #000000 !important;
  border: 1.5px solid #000000 !important;
  border-radius: 8px !important;
}`;
  }

  if (strategy === 'smart') {
    const aiSrc = ai.transfer?.url || ai.url;
    const aiSlice = ai.transfer?.slice || ai.slice;
    const aiScale = ai.transfer?.patternScale || 1.2;
    const bwAi = calcTransferBw(aiSlice);
    const aiTextColor = aiSrc.includes('568a94') ? '#000000' : (ai.textColor || '#000000');

    const userSrc = user.transfer?.url || user.url;
    const userSlice = user.transfer?.slice || user.slice;
    const userScale = user.transfer?.patternScale || 1.2;
    const bwUser = calcTransferBw(userSlice);
    const userTextColor = userSrc.includes('46882d') ? '#ffffff' : (user.textColor || '#ffffff');

    return `/* -------------------------------------------------------
   5. 转账弹窗框体：双向智能嗅探 (AI待收款吃AI卡素材，我方发起吃用户卡素材)
   ------------------------------------------------------- */
.sully-chat-transfer-overlay {
  background: rgba(0, 0, 0, 0.45) !important;
  backdrop-filter: blur(4px) !important;
  -webkit-backdrop-filter: blur(4px) !important;
}

/* 场景 A: AI 待收款弹窗 (含有确认收款按钮或未收标识) -> 匹配 AI 转账卡素材 */
.sully-chat-transfer-overlay:has(.sully-chat-transfer-accept) .sully-chat-transfer-dialog,
.sully-chat-transfer-overlay:has(.sully-chat-transfer-accept) .sully-chat-transfer-dialog {
  border-radius: 0 !important;
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
  overflow: hidden !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-width: ${bwAi[0]}px ${bwAi[1]}px ${bwAi[2]}px ${bwAi[3]}px !important;
  border-image-source: url('${aiSrc}') !important;
  border-image-slice: ${aiSlice[0]} ${aiSlice[1]} ${aiSlice[2]} ${aiSlice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${aiScale} !important;
}

.sully-chat-transfer-overlay:has(.sully-chat-transfer-accept) .sully-chat-transfer-dialog > div:first-child,
.sully-chat-transfer-overlay:has(.sully-chat-transfer-accept) .sully-chat-transfer-dialog > div:first-child {
  background: transparent !important;
  background-image: none !important;
  border-bottom: 1.5px dashed ${aiTextColor} !important;
  color: ${aiTextColor} !important;
}

.sully-chat-transfer-overlay:has(.sully-chat-transfer-accept) .sully-chat-transfer-dialog *,
.sully-chat-transfer-overlay:has(.sully-chat-transfer-accept) .sully-chat-transfer-dialog * {
  color: ${aiTextColor} !important;
  -webkit-text-fill-color: ${aiTextColor} !important;
  text-shadow: none !important;
}

/* 场景 B: 用户我方发起转账或查看详情 -> 匹配 用户转账卡素材 */
.sully-chat-transfer-overlay:not(:has(.sully-chat-transfer-accept)):not(:has(.sully-chat-transfer-accept)) .sully-chat-transfer-dialog {
  border-radius: 0 !important;
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
  overflow: hidden !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-width: ${bwUser[0]}px ${bwUser[1]}px ${bwUser[2]}px ${bwUser[3]}px !important;
  border-image-source: url('${userSrc}') !important;
  border-image-slice: ${userSlice[0]} ${userSlice[1]} ${userSlice[2]} ${userSlice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${userScale} !important;
}

.sully-chat-transfer-overlay:not(:has(.sully-chat-transfer-accept)):not(:has(.sully-chat-transfer-accept)) .sully-chat-transfer-dialog > div:first-child {
  background: transparent !important;
  background-image: none !important;
  border-bottom: 1.5px dashed ${userTextColor} !important;
  color: ${userTextColor} !important;
}

.sully-chat-transfer-overlay:not(:has(.sully-chat-transfer-accept)):not(:has(.sully-chat-transfer-accept)) .sully-chat-transfer-dialog * {
  color: ${userTextColor} !important;
  -webkit-text-fill-color: ${userTextColor} !important;
  text-shadow: none !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-accept,
.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-accept {
  background: #000000 !important;
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;
  border: 1.5px solid #000000 !important;
  border-radius: 8px !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-return,
.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-return {
  background: #ffffff !important;
  color: #000000 !important;
  -webkit-text-fill-color: #000000 !important;
  border: 1.5px solid #000000 !important;
  border-radius: 8px !important;
}`;
  }

  // 默认：统一绑定 AI 对方素材 (经典实测 568a94 / 46882d 方案)
  const aiSrc = ai.transfer?.url || ai.url;
  const aiSlice = ai.transfer?.slice || ai.slice;
  const aiScale = ai.transfer?.patternScale || 1.2;
  const bw = calcTransferBw(aiSlice);
  const textColor = aiSrc.includes('568a94') ? '#000000' : (ai.textColor || '#000000');

  return `/* -------------------------------------------------------
   5. 转账详情弹窗主体 (统一绑定【AI 对方素材】)
   ------------------------------------------------------- */
.sully-chat-transfer-overlay {
  background: rgba(0, 0, 0, 0.45) !important;
  backdrop-filter: blur(4px) !important;
  -webkit-backdrop-filter: blur(4px) !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog {
  border-radius: 0 !important;
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
  overflow: hidden !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-image-source: url('${aiSrc}') !important;
  border-image-slice: ${aiSlice[0]} ${aiSlice[1]} ${aiSlice[2]} ${aiSlice[3]} fill !important;
  border-width: ${bw[0]}px ${bw[1]}px ${bw[2]}px ${bw[3]}px !important;
  border-image-repeat: stretch !important;
  border-image-width: ${aiScale} !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog > div:first-child {
  background: transparent !important;
  background-image: none !important;
  border-bottom: 1.5px dashed ${textColor} !important;
  color: ${textColor} !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog * {
  color: ${textColor} !important;
  -webkit-text-fill-color: ${textColor} !important;
  text-shadow: none !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-accept,
.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-accept {
  background: #000000 !important;
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;
  border: 1.5px solid #000000 !important;
  border-radius: 8px !important;
}

.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-return,
.sully-chat-transfer-overlay .sully-chat-transfer-dialog .sully-chat-transfer-return {
  background: #ffffff !important;
  color: #000000 !important;
  -webkit-text-fill-color: #000000 !important;
  border: 1.5px solid #000000 !important;
  border-radius: 8px !important;
}`;
}

export function generateSullyCSS(config: AppConfig): string {
  const { ai, user } = config;
  const bwAi = calcSafeBw(ai.slice);
  const bwUser = calcSafeBw(user.slice);

  const aiVoice = ai.voice || { url: ai.url, slice: ai.slice, pad: [0, 8, 1, 8], patternScale: 1.4 };
  const userVoice = user.voice || { url: user.url, slice: user.slice, pad: [0, 8, 1, 8], patternScale: 1.4 };
  const bwAiVoice = calcSafeBw(aiVoice.slice);
  const bwUserVoice = calcSafeBw(userVoice.slice);

  const aiTransfer = ai.transfer || { url: ai.url, slice: ai.slice, pad: [6, 12, 6, 12], patternScale: 1.3 };
  const userTransfer = user.transfer || { url: user.url, slice: user.slice, pad: [6, 14, 6, 14], patternScale: 1.3 };
  const bwAiTransfer = calcTransferBw(aiTransfer.slice);
  const bwUserTransfer = calcTransferBw(userTransfer.slice);

  const aiTransferTextColor = aiTransfer.url.includes('568a94')
    ? '#000000'
    : aiTransfer.url.includes('46882d')
    ? '#ffffff'
    : (ai.textColor || '#000000');
  const userTransferTextColor = userTransfer.url.includes('46882d')
    ? '#ffffff'
    : userTransfer.url.includes('568a94')
    ? '#000000'
    : (user.textColor || '#ffffff');

  // 回执卡 / 日程卡 / App卡 / 心象卡：各自独立配置（未设置则回退到转账卡素材）
  const aiReceipt = ai.receipt || { url: aiTransfer.url, slice: aiTransfer.slice, pad: [3,10,5,10], patternScale: aiTransfer.patternScale, fill: 'background' };
  const userReceipt = user.receipt || { url: userTransfer.url, slice: userTransfer.slice, pad: [3,10,5,10], patternScale: userTransfer.patternScale, fill: 'background' };
  const aiSchedule = ai.schedule || { url: aiTransfer.url, slice: aiTransfer.slice, pad: [10,16,10,16], patternScale: aiTransfer.patternScale, fill: 'background' };
  const aiAppcard = ai.appcard || { url: aiTransfer.url, slice: aiTransfer.slice, pad: [14,16,16,16], patternScale: aiTransfer.patternScale, fill: 'background' };
  const aiPsyche = ai.psyche || { url: aiTransfer.url, slice: aiTransfer.slice, pad: [6,16,14,16], patternScale: aiTransfer.patternScale, fill: 'background' };
  const bwAiReceipt = calcTransferBw(aiReceipt.slice);
  const bwUserReceipt = calcTransferBw(userReceipt.slice);
  const bwAiSchedule = calcTransferBw(aiSchedule.slice);
  const bwAiAppcard = calcTransferBw(aiAppcard.slice);
  const bwAiPsyche = calcTransferBw(aiPsyche.slice);

  // 卡片填充方式：
  //  'background' -> 仅图片铺满内部
  //  'border'     -> 仅九宫格边框（slice 带 fill，中间也被边框图填充）
  //  'both'       -> 九宫格边框（slice 不带 fill，中间透明）+ 图片背景叠加（同层）
  //  'layer'      -> 双层：本体铺背景图，::before 独立层画边框（互不干扰）
  const cardBlock = (sel: string, cfg: any, bw: QuadrantValues, color: string, excludeSel?: string) => {
    const mode = cfg.fill || 'background';
    const useBorder = mode === 'border' || mode === 'both';
    const useBg = mode === 'background' || mode === 'both';
    const fillKw = mode === 'border' ? ' fill' : '';
    // 可选：排除某个含特定子元素的实例（如 .sully-chat-card-surface 需排除内含转账卡的）
    const ex = excludeSel ? `:not(:has(${excludeSel}))` : '';
    const S = sel.split(',').map(s => s.trim() + ex).join(',\n');

    // ---- 分层模式：背景铺本体，边框独立 ::before ----
    if (mode === 'layer') {
      const bgSrc = cfg.bgUrl || cfg.url;
      return `${S} {
  position: relative !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  border: none !important;
  border-radius: 0 !important;
  padding: ${cfg.pad[0]}px ${cfg.pad[1]}px ${cfg.pad[2]}px ${cfg.pad[3]}px !important;
  background-image: url('${bgSrc}') !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  box-shadow: 0 3px 12px rgba(0,0,0,.12) !important;
  isolation: isolate !important;
}
${S} > div,
${S} > div > div {
  background: transparent !important;
  background-image: none !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  outline: none !important;
}
${S}::before {
  content: "" !important;
  display: block !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 15 !important;
  pointer-events: none !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-image-repeat: stretch !important;
  border-width: ${bw[0]}px ${bw[1]}px ${bw[2]}px ${bw[3]}px !important;
  border-image-source: url('${cfg.url}') !important;
  border-image-slice: ${cfg.slice[0]} ${cfg.slice[1]} ${cfg.slice[2]} ${cfg.slice[3]} !important;
  border-image-width: ${cfg.patternScale} !important;
}
${S} * {
  background-color: transparent !important;
  text-shadow: none !important;
  color: ${color} !important;
  -webkit-text-fill-color: ${color} !important;
}`;
    }

    let css = `${S} {
  position: relative !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  border-radius: 0 !important;
  padding: ${cfg.pad[0]}px ${cfg.pad[1]}px ${cfg.pad[2]}px ${cfg.pad[3]}px !important;
`;
    if (useBorder) {
      css += `  border-style: solid !important;
  border-color: transparent !important;
  border-image-repeat: stretch !important;
  border-width: ${bw[0]}px ${bw[1]}px ${bw[2]}px ${bw[3]}px !important;
  border-image-source: url('${cfg.url}') !important;
  border-image-slice: ${cfg.slice[0]} ${cfg.slice[1]} ${cfg.slice[2]} ${cfg.slice[3]}${fillKw} !important;
  border-image-width: ${cfg.patternScale} !important;
`;
    } else {
      css += `  border: none !important;
`;
    }
    if (useBg) {
      const bgSrc = cfg.bgUrl || cfg.url;
      css += `  background-image: url('${bgSrc}') !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  box-shadow: 0 3px 12px rgba(0,0,0,.12) !important;
`;
    } else {
      css += `  background: transparent !important;
  box-shadow: none !important;
`;
    }
    css += `}
/* 直接点名官方内容区类名，清掉内容区自带的圆角白底/描边
   关键：对"本体 + 全部子孙"通配清除（彼方/HTML 的内框来自深层子孙），
   但必须排除含转账卡的实例（否则转账卡背景被清导致卡片消失）*/
.sully-chat-card-content:not(:has(.sully-chat-transfer-card)),
.sully-chat-card-content:not(:has(.sully-chat-transfer-card)) * {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  outline: none !important;
}
${S} > div,
${S} > div > div,
${S} > div > div > div {
  background: transparent !important;
  background-image: none !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  outline: none !important;
}
/* 清除卡片内部子容器自带的伪元素装饰（灰框/描边多来自这里） */
${S} > div::before,
${S} > div::after,
${S} > div > div::before,
${S} > div > div::after {
  content: none !important;
  border: none !important;
  background: none !important;
  background-image: none !important;
  box-shadow: none !important;
  outline: none !important;
  display: none !important;
}
${S} * {
  background-color: transparent !important;
  text-shadow: none !important;
  color: ${color} !important;
  -webkit-text-fill-color: ${color} !important;
}`;
    return css;
  };

  return `/* =======================================================
   Sully 全局视觉定制方案 (官方标准单层盒模型直出版)
   ======================================================= */

/* -------------------------------------------------------
   0. 容器与滑动流畅度优化
   ------------------------------------------------------- */
.sully-chat-container {
  overflow-x: hidden !important;
}

.sully-chat-messages {
  padding-left: 0px !important;
  padding-right: 0px !important;
  min-width: 0 !important;
  min-height: 0 !important;
  overflow-x: hidden !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch !important;
  touch-action: pan-y !important;
  overscroll-behavior-y: contain !important;
  scrollbar-width: none !important;
}

.sully-chat-messages::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}

.sully-chat-bubble-wrapper,
.sully-chat-bubble-wrapper div[class*="message-content"] {
  position: relative !important;
  z-index: 10 !important;
  display: flex !important;
  align-items: flex-start !important;
  max-width: 100% !important;
  min-width: 0 !important;
  overflow: visible !important;
}

.sully-chat-messages > *:has(.sully-bubble-ai) {
  margin-left: 0 !important;
}

.sully-chat-messages > *:has(.sully-bubble-user) {
  margin-right: 0 !important;
}

/* -------------------------------------------------------
   1. 气泡单层直出盒模型 (与物理边框无缝配合，正确定位文字)
   ------------------------------------------------------- */

/* 1.1 AI 角色气泡 */
.sully-bubble-ai {
  position: relative !important;
  box-sizing: border-box !important;
  width: fit-content !important;
  min-width: 35px !important;
  min-height: 28px !important;
  max-width: calc(100vw - 60px) !important;
  height: auto !important;
  flex: 0 1 auto !important;
  margin-left: 4px !important;
  margin-right: auto !important;
  margin-top: 5px !important;
  background: transparent !important;
  background-color: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;

  border-width: ${bwAi[0]}px ${bwAi[1]}px ${bwAi[2]}px ${bwAi[3]}px !important;
  border-image-source: url('${ai.url}') !important;
  border-image-slice: ${ai.slice[0]} ${ai.slice[1]} ${ai.slice[2]} ${ai.slice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${ai.patternScale} !important;

  padding: ${ai.pad[0]}px ${ai.pad[1]}px ${ai.pad[2]}px ${ai.pad[3]}px !important;
  color: ${ai.textColor} !important;
  -webkit-text-fill-color: ${ai.textColor} !important;
  line-height: 1.35 !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
  z-index: 1 !important;
}

.sully-bubble-ai * {
  background-color: transparent !important;
  color: ${ai.textColor} !important;
  -webkit-text-fill-color: ${ai.textColor} !important;
}

/* 1.2 用户发送方气泡 */
.sully-bubble-user {
  position: relative !important;
  box-sizing: border-box !important;
  width: fit-content !important;
  min-width: 35px !important;
  min-height: 28px !important;
  max-width: calc(100vw - 60px) !important;
  height: auto !important;
  flex: 0 1 auto !important;
  margin-left: auto !important;
  margin-right: 4px !important;
  margin-top: 5px !important;
  background: transparent !important;
  background-color: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;

  border-width: ${bwUser[0]}px ${bwUser[1]}px ${bwUser[2]}px ${bwUser[3]}px !important;
  border-image-source: url('${user.url}') !important;
  border-image-slice: ${user.slice[0]} ${user.slice[1]} ${user.slice[2]} ${user.slice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${user.patternScale} !important;

  padding: ${user.pad[0]}px ${user.pad[1]}px ${user.pad[2]}px ${user.pad[3]}px !important;
  color: ${user.textColor} !important;
  -webkit-text-fill-color: ${user.textColor} !important;
  line-height: 1.35 !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
  z-index: 1 !important;
}

.sully-bubble-user * {
  background-color: transparent !important;
  color: ${user.textColor} !important;
  -webkit-text-fill-color: ${user.textColor} !important;
}

/* -------------------------------------------------------
   2. 文本块排版净化 (杜绝行间撕裂与默认白底)
   ------------------------------------------------------- */
.sully-bubble-text {
  position: relative !important;
  z-index: 20 !important;
  display: block !important;
  box-sizing: border-box !important;
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  height: auto !important;
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  line-height: 1.35 !important;
  white-space: pre-wrap !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
  text-align: left !important;
}

.sully-bubble-text p,
.sully-bubble-text span,
.sully-bubble-text div:not(.sully-voice-bubble):not(.sully-transfer-top):not(.sully-transfer-bottom),
.sully-bubble-text blockquote,
.sully-bubble-text strong,
.sully-bubble-text em,
.sully-bubble-text a {
  box-sizing: border-box !important;
  width: auto !important;
  max-width: 100% !important;
  min-width: 0 !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  background-color: transparent !important;
  white-space: pre-wrap !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
}

.sully-bubble-text p,
.sully-bubble-text > div {
  margin-top: 0 !important;
  margin-bottom: 3px !important;
}

.sully-bubble-text p:last-child,
.sully-bubble-text > div:last-child {
  margin-bottom: 0 !important;
}

.sully-bubble-ai .sully-bubble-text,
.sully-bubble-user .sully-bubble-text {
  transform: none !important;
  margin: 0 !important;
}

/* -------------------------------------------------------
   3. 转账卡片 (.sully-chat-transfer-card 官方类名 · 白名单合规)
   ------------------------------------------------------- */
.sully-chat-transfer-card {
  position: relative !important;
  overflow: visible !important;
  background: transparent !important;
  background-color: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border-image-repeat: stretch !important;
  box-sizing: border-box !important;
  border-width: ${bwAiTransfer[0]}px ${bwAiTransfer[1]}px ${bwAiTransfer[2]}px ${bwAiTransfer[3]}px !important;
  border-image-source: url('${aiTransfer.url}') !important;
  border-image-slice: ${aiTransfer.slice[0]} ${aiTransfer.slice[1]} ${aiTransfer.slice[2]} ${aiTransfer.slice[3]} fill !important;
  border-image-width: ${aiTransfer.patternScale} !important;
  padding: ${aiTransfer.pad[0]}px ${aiTransfer.pad[1]}px ${aiTransfer.pad[2]}px ${aiTransfer.pad[3]}px !important;
}

.sully-chat-transfer-card * {
  text-shadow: none !important;
  color: ${aiTransferTextColor} !important;
  -webkit-text-fill-color: ${aiTransferTextColor} !important;
}

/* 3.2 用户发送方转账卡 (靠官方消息容器类名区分左右，高权重覆盖) */
.sully-chat-message-user .sully-chat-transfer-card {
  border-width: ${bwUserTransfer[0]}px ${bwUserTransfer[1]}px ${bwUserTransfer[2]}px ${bwUserTransfer[3]}px !important;
  border-image-source: url('${userTransfer.url}') !important;
  border-image-slice: ${userTransfer.slice[0]} ${userTransfer.slice[1]} ${userTransfer.slice[2]} ${userTransfer.slice[3]} fill !important;
  border-image-width: ${userTransfer.patternScale} !important;
  padding: ${userTransfer.pad[0]}px ${userTransfer.pad[1]}px ${userTransfer.pad[2]}px ${userTransfer.pad[3]}px !important;
}

.sully-chat-message-user .sully-chat-transfer-card * {
  text-shadow: none !important;
  color: ${userTransferTextColor} !important;
  -webkit-text-fill-color: ${userTransferTextColor} !important;
}

/* 3.3 转账卡内层容器透明 */
.sully-chat-transfer-card > div {
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
}

/* 3.4 转账卡内圆形图标 */
.sully-chat-transfer-card [class*="rounded-full"] {
  border: 1.5px solid #222222 !important;
  background: #ffffff !important;
  background-color: #ffffff !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1) !important;
}

/* 3.5 外层气泡包含转账卡时隐藏自身边框，防止双层边框冲突 */
.sully-bubble-ai:has(.sully-chat-transfer-card),
.sully-chat-message-ai .sully-bubble-ai:has(.sully-chat-transfer-card),
.sully-bubble-user:has(.sully-chat-transfer-card),
.sully-chat-message-user .sully-bubble-user:has(.sully-chat-transfer-card) {
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  border-width: 0 !important;
  border-image: none !important;
  border-image-source: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
}

/* 3.6 转账卡内部所有层级彻底透明（去掉自带灰框/白底） */
.sully-chat-transfer-card > div,
.sully-chat-transfer-card > div > div,
.sully-chat-transfer-card > div > div > div {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  outline: none !important;
}

${getModalCss(config, 'sully')}

/* -------------------------------------------------------
   6. 收款 / 退回回执小卡片 (.sully-chat-transfer-receipt 官方类名)
   ------------------------------------------------------- */
${cardBlock('.sully-chat-transfer-receipt', aiReceipt, bwAiReceipt, aiTransferTextColor)}

${cardBlock('.sully-chat-message-user .sully-chat-transfer-receipt', userReceipt, bwUserReceipt, userTransferTextColor)}

/* -------------------------------------------------------
   7. 日程变更卡 (.sully-schedule-change 官方类名)
   ------------------------------------------------------- */
${cardBlock('.sully-schedule-change', aiSchedule, bwAiSchedule, aiTransferTextColor)}

/* -------------------------------------------------------
   8. App 卡片统一外壳 (.sully-chat-card-surface 官方类名)
   注意：卡片内部内容处于沙盒 iframe，仅能调整外壳
   HTML 卡（data-card-kind="html_card"）不要任何外框包裹，保持原生
   ------------------------------------------------------- */
/* 8.1 HTML 卡片：完全清空，原样裸露 */
.sully-chat-card[data-card-kind="html_card"] .sully-chat-card-surface,
.sully-chat-card-surface:has(+ .sully-chat-card[data-card-kind="html_card"]),
.sully-chat-card[data-card-kind="html_card"] {
  background: none !important;
  background-image: none !important;
  border: none !important;
  border-image: none !important;
  border-image-source: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  border-radius: 0 !important;
}
.sully-chat-card[data-card-kind="html_card"] .sully-chat-card-surface::before,
.sully-chat-card[data-card-kind="html_card"] .sully-chat-card-surface::after {
  display: none !important;
  content: none !important;
}

/* 8.2 其余 App 卡（小红书/彼方/MATCH 等）：要边框 */
${cardBlock('.sully-chat-card-surface', aiAppcard, bwAiAppcard, aiTransferTextColor, '.sully-chat-transfer-card')}

/* -------------------------------------------------------
   9. 心象卡 (.sully-psyche-card 官方类名，保留折叠/展开可读性)
   ------------------------------------------------------- */
${cardBlock('.sully-psyche-card', aiPsyche, bwAiPsyche, aiTransferTextColor)}

/* -------------------------------------------------------
   10. 语音条 (.sully-voice-bar 官方类名，AI/用户分端)
   ------------------------------------------------------- */
.sully-chat-message-ai .sully-voice-bar {
  position: relative !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  background: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border-image-repeat: stretch !important;
  border-width: ${bwAiVoice[0]}px ${bwAiVoice[1]}px ${bwAiVoice[2]}px ${bwAiVoice[3]}px !important;
  border-image-source: url('${aiVoice.url}') !important;
  border-image-slice: ${aiVoice.slice[0]} ${aiVoice.slice[1]} ${aiVoice.slice[2]} ${aiVoice.slice[3]} fill !important;
  border-image-width: ${aiVoice.patternScale} !important;
  padding: ${aiVoice.pad[0]}px ${aiVoice.pad[1]}px ${aiVoice.pad[2]}px ${aiVoice.pad[3]}px !important;
  color: ${aiTransferTextColor} !important;
  -webkit-text-fill-color: ${aiTransferTextColor} !important;
}
.sully-chat-message-ai .sully-voice-bar * {
  color: ${aiTransferTextColor} !important;
  -webkit-text-fill-color: ${aiTransferTextColor} !important;
}

.sully-chat-message-user .sully-voice-bar {
  position: relative !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  background: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border-image-repeat: stretch !important;
  border-width: ${bwUserVoice[0]}px ${bwUserVoice[1]}px ${bwUserVoice[2]}px ${bwUserVoice[3]}px !important;
  border-image-source: url('${userVoice.url}') !important;
  border-image-slice: ${userVoice.slice[0]} ${userVoice.slice[1]} ${userVoice.slice[2]} ${userVoice.slice[3]} fill !important;
  border-image-width: ${userVoice.patternScale} !important;
  padding: ${userVoice.pad[0]}px ${userVoice.pad[1]}px ${userVoice.pad[2]}px ${userVoice.pad[3]}px !important;
  color: ${userTransferTextColor} !important;
  -webkit-text-fill-color: ${userTransferTextColor} !important;
}
.sully-chat-message-user .sully-voice-bar * {
  color: ${userTransferTextColor} !important;
  -webkit-text-fill-color: ${userTransferTextColor} !important;
}

/* -------------------------------------------------------
   5. 清理多余图层与伪元素
   ------------------------------------------------------- */
.sully-bubble-ai::after,
.sully-bubble-ai::before,
.sully-bubble-user::after,
.sully-bubble-user::before {
  display: none !important;
}`;
}

export function generateLinkCSS(config: AppConfig): string {
  const { ai, user } = config;
  const bwAi = calcSafeBw(ai.slice);
  const bwUser = calcSafeBw(user.slice);

  const aiVoice = ai.voice || { url: ai.url, slice: ai.slice, pad: [6, 12, 6, 12], patternScale: 1.4 };
  const userVoice = user.voice || { url: user.url, slice: user.slice, pad: [6, 12, 6, 12], patternScale: 1.4 };
  const bwAiVoice = calcSafeBw(aiVoice.slice);
  const bwUserVoice = calcSafeBw(userVoice.slice);

  const aiTransfer = ai.transfer || { url: ai.url, slice: ai.slice, pad: [6, 14, 6, 14], patternScale: 1.4 };
  const userTransfer = user.transfer || { url: user.url, slice: user.slice, pad: [6, 14, 6, 14], patternScale: 1.4 };
  const bwAiTransfer = calcSafeBw(aiTransfer.slice);
  const bwUserTransfer = calcSafeBw(userTransfer.slice);

  return `/* =======================================================
   LINK 聊天室全局视觉定制方案 (画框拉伸 + 组件独立配置版)
   ======================================================= */

/* 1. LINK 气泡通用容器 */
.chat-room .bubble {
  position: relative !important;
  box-sizing: border-box !important;
  width: fit-content !important;
  min-width: 36px !important;
  min-height: 24px !important;
  max-width: calc(100vw - 60px) !important;
  height: auto !important;
  flex: 0 1 auto !important;
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  overflow: visible !important;
  z-index: 1 !important;
  margin-top: 5px !important;
  line-height: 1.25 !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
}

.chat-room .bubble * {
  background-color: transparent !important;
  line-height: 1.25 !important;
}

/* 2. LINK 核心：::before 独立画框图层 */
.chat-room .bubble::before {
  content: "" !important;
  display: block !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: -1 !important;
  pointer-events: none !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-image-repeat: stretch !important;
}

/* 3. LINK AI 对方气泡 */
.chat-room .message-row:not(.user) .bubble {
  margin-left: 8px !important;
  margin-right: auto !important;
  padding: ${ai.pad[0]}px ${ai.pad[1]}px ${ai.pad[2]}px ${ai.pad[3]}px !important;
  color: ${ai.textColor} !important;
  -webkit-text-fill-color: ${ai.textColor} !important;
}
.chat-room .message-row:not(.user) .bubble * {
  color: ${ai.textColor} !important;
  -webkit-text-fill-color: ${ai.textColor} !important;
}
.chat-room .message-row:not(.user) .bubble::before {
  border-image-source: url('${ai.url}') !important;
  border-image-slice: ${ai.slice[0]} ${ai.slice[1]} ${ai.slice[2]} ${ai.slice[3]} fill !important;
  border-width: ${bwAi[0]}px ${bwAi[1]}px ${bwAi[2]}px ${bwAi[3]}px !important;
  border-image-width: ${ai.patternScale} !important;
}

/* 4. LINK 用户我方气泡 */
.chat-room .message-row.user .bubble {
  margin-left: auto !important;
  margin-right: 8px !important;
  padding: ${user.pad[0]}px ${user.pad[1]}px ${user.pad[2]}px ${user.pad[3]}px !important;
  color: ${user.textColor} !important;
  -webkit-text-fill-color: ${user.textColor} !important;
}
.chat-room .message-row.user .bubble * {
  color: ${user.textColor} !important;
  -webkit-text-fill-color: ${user.textColor} !important;
}
.chat-room .message-row.user .bubble::before {
  border-image-source: url('${user.url}') !important;
  border-image-slice: ${user.slice[0]} ${user.slice[1]} ${user.slice[2]} ${user.slice[3]} fill !important;
  border-width: ${bwUser[0]}px ${bwUser[1]}px ${bwUser[2]}px ${bwUser[3]}px !important;
  border-image-width: ${user.patternScale} !important;
}

/* 5. LINK 独立语音条 */
.chat-room .message-row:not(.user) .voice-bubble {
  border-style: solid !important;
  border-color: transparent !important;
  border-image-repeat: stretch !important;
  border-image-source: url('${aiVoice.url}') !important;
  border-image-slice: ${aiVoice.slice[0]} ${aiVoice.slice[1]} ${aiVoice.slice[2]} ${aiVoice.slice[3]} fill !important;
  border-image-width: ${aiVoice.patternScale} !important;
  border-width: ${bwAiVoice[0]}px ${bwAiVoice[1]}px ${bwAiVoice[2]}px ${bwAiVoice[3]}px !important;
  padding: ${aiVoice.pad[0]}px ${aiVoice.pad[1]}px ${aiVoice.pad[2]}px ${aiVoice.pad[3]}px !important;
  color: ${ai.textColor} !important;
}

.chat-room .message-row.user .voice-bubble {
  border-style: solid !important;
  border-color: transparent !important;
  border-image-repeat: stretch !important;
  border-image-source: url('${userVoice.url}') !important;
  border-image-slice: ${userVoice.slice[0]} ${userVoice.slice[1]} ${userVoice.slice[2]} ${userVoice.slice[3]} fill !important;
  border-image-width: ${userVoice.patternScale} !important;
  border-width: ${bwUserVoice[0]}px ${bwUserVoice[1]}px ${bwUserVoice[2]}px ${bwUserVoice[3]}px !important;
  padding: ${userVoice.pad[0]}px ${userVoice.pad[1]}px ${userVoice.pad[2]}px ${userVoice.pad[3]}px !important;
  color: ${user.textColor} !important;
}

/* 6. LINK 转账卡 */
.chat-room .message-row:not(.user) .transfer-card {
  border-style: solid !important;
  border-color: transparent !important;
  border-image-repeat: stretch !important;
  border-image-source: url('${aiTransfer.url}') !important;
  border-image-slice: ${aiTransfer.slice[0]} ${aiTransfer.slice[1]} ${aiTransfer.slice[2]} ${aiTransfer.slice[3]} fill !important;
  border-image-width: ${aiTransfer.patternScale} !important;
  border-width: ${bwAiTransfer[0]}px ${bwAiTransfer[1]}px ${bwAiTransfer[2]}px ${bwAiTransfer[3]}px !important;
  padding: ${aiTransfer.pad[0]}px ${aiTransfer.pad[1]}px ${aiTransfer.pad[2]}px ${aiTransfer.pad[3]}px !important;
  color: ${ai.textColor} !important;
}

.chat-room .message-row.user .transfer-card {
  border-style: solid !important;
  border-color: transparent !important;
  border-image-repeat: stretch !important;
  border-image-source: url('${userTransfer.url}') !important;
  border-image-slice: ${userTransfer.slice[0]} ${userTransfer.slice[1]} ${userTransfer.slice[2]} ${userTransfer.slice[3]} fill !important;
  border-image-width: ${userTransfer.patternScale} !important;
  border-width: ${bwUserTransfer[0]}px ${bwUserTransfer[1]}px ${bwUserTransfer[2]}px ${bwUserTransfer[3]}px !important;
  padding: ${userTransfer.pad[0]}px ${userTransfer.pad[1]}px ${userTransfer.pad[2]}px ${userTransfer.pad[3]}px !important;
  color: ${user.textColor} !important;
}

${getModalCss(config, 'link')}`;
}

export function generateFloatCSS(config: AppConfig): string {
  const { ai, user } = config;
  const bwAi = calcSafeBw(ai.slice);
  const bwUser = calcSafeBw(user.slice);

  const aiVoice = ai.voice || { url: ai.url, slice: ai.slice, pad: [0, 8, 1, 8], patternScale: 1.4 };
  const userVoice = user.voice || { url: user.url, slice: user.slice, pad: [0, 8, 1, 8], patternScale: 1.4 };
  const bwAiVoice = calcSafeBw(aiVoice.slice);
  const bwUserVoice = calcSafeBw(userVoice.slice);

  const aiTransfer = ai.transfer || { url: ai.url, slice: ai.slice, pad: [6, 12, 6, 12], patternScale: 1.3 };
  const userTransfer = user.transfer || { url: user.url, slice: user.slice, pad: [6, 14, 6, 14], patternScale: 1.3 };
  const bwAiTransfer = calcTransferBw(aiTransfer.slice);
  const bwUserTransfer = calcTransferBw(userTransfer.slice);

  const aiTransferTextColor = aiTransfer.url.includes('568a94')
    ? '#000000'
    : aiTransfer.url.includes('46882d')
    ? '#ffffff'
    : (ai.textColor || '#000000');
  const userTransferTextColor = userTransfer.url.includes('46882d')
    ? '#ffffff'
    : userTransfer.url.includes('568a94')
    ? '#000000'
    : (user.textColor || '#ffffff');

  return `/* =======================================================
   FLOAT 聊天室全局视觉定制方案 (精准类名适配版)
   ======================================================= */

/* -------------------------------------------------------
   1. 基础气泡容器 (.chat-bubble-role-*)
   ------------------------------------------------------- */
/* 对方气泡 (AI 助手) */
.chat-bubble-role-assistant {
  position: relative !important;
  background: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  box-sizing: border-box !important;

  border-width: ${bwAi[0]}px ${bwAi[1]}px ${bwAi[2]}px ${bwAi[3]}px !important;
  border-image-source: url('${ai.url}') !important;
  border-image-slice: ${ai.slice[0]} ${ai.slice[1]} ${ai.slice[2]} ${ai.slice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${ai.patternScale} !important;

  padding: ${ai.pad[0]}px ${ai.pad[1]}px ${ai.pad[2]}px ${ai.pad[3]}px !important;
  color: ${ai.textColor} !important;
  -webkit-text-fill-color: ${ai.textColor} !important;
  margin-top: 5px !important;
  line-height: 1.25 !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
  min-height: 24px !important;
  height: auto !important;
}

.chat-bubble-role-assistant *,
.chat-bubble-role-assistant .chat-markdown,
.chat-bubble-role-assistant .chat-markdown * {
  background-color: transparent !important;
  color: ${ai.textColor} !important;
  -webkit-text-fill-color: ${ai.textColor} !important;
  line-height: 1.25 !important;
}

/* 我的气泡 (用户发送方) */
.chat-bubble-role-user {
  position: relative !important;
  background: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  box-sizing: border-box !important;

  border-width: ${bwUser[0]}px ${bwUser[1]}px ${bwUser[2]}px ${bwUser[3]}px !important;
  border-image-source: url('${user.url}') !important;
  border-image-slice: ${user.slice[0]} ${user.slice[1]} ${user.slice[2]} ${user.slice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${user.patternScale} !important;

  padding: ${user.pad[0]}px ${user.pad[1]}px ${user.pad[2]}px ${user.pad[3]}px !important;
  color: ${user.textColor} !important;
  -webkit-text-fill-color: ${user.textColor} !important;
  margin-top: 5px !important;
  line-height: 1.25 !important;
  word-break: break-word !important;
  overflow-wrap: anywhere !important;
  min-height: 24px !important;
  height: auto !important;
}

.chat-bubble-role-user *,
.chat-bubble-role-user .chat-markdown,
.chat-bubble-role-user .chat-markdown * {
  background-color: transparent !important;
  color: ${user.textColor} !important;
  -webkit-text-fill-color: ${user.textColor} !important;
  line-height: 1.25 !important;
}

/* 媒体气泡 (图片/视频) */
.chat-bubble-media {
  background: transparent !important;
  border: none !important;
  border-image: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  border-radius: 12px !important;
  overflow: hidden !important;
}

/* -------------------------------------------------------
   2. 语音条 (.voice-msg-bubble)
   ------------------------------------------------------- */
.voice-msg-bubble {
  height: 34px !important;
  min-height: 34px !important;
  max-height: 34px !important;
  box-sizing: border-box !important;
  display: flex !important;
  align-items: center !important;
}

/* 对方语音条 */
.chat-bubble-role-assistant .voice-msg-bubble,
.chat-bubble-role-assistant.voice-msg-bubble {
  background: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border-width: ${bwAiVoice[0]}px ${bwAiVoice[1]}px ${bwAiVoice[2]}px ${bwAiVoice[3]}px !important;
  border-image-source: url('${aiVoice.url}') !important;
  border-image-slice: ${aiVoice.slice[0]} ${aiVoice.slice[1]} ${aiVoice.slice[2]} ${aiVoice.slice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${aiVoice.patternScale} !important;
  padding: ${aiVoice.pad[0]}px ${aiVoice.pad[1]}px ${aiVoice.pad[2]}px ${aiVoice.pad[3]}px !important;
}

/* 我方语音条 */
.chat-bubble-role-user .voice-msg-bubble,
.chat-bubble-role-user.voice-msg-bubble {
  background: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  border-width: ${bwUserVoice[0]}px ${bwUserVoice[1]}px ${bwUserVoice[2]}px ${bwUserVoice[3]}px !important;
  border-image-source: url('${userVoice.url}') !important;
  border-image-slice: ${userVoice.slice[0]} ${userVoice.slice[1]} ${userVoice.slice[2]} ${userVoice.slice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${userVoice.patternScale} !important;
  padding: ${userVoice.pad[0]}px ${userVoice.pad[1]}px ${userVoice.pad[2]}px ${userVoice.pad[3]}px !important;
}

/* 语音文字与时长 (.voice-msg-dur) */
.chat-bubble-role-assistant .voice-msg-dur,
.chat-bubble-role-assistant .voice-msg-bubble span,
.chat-bubble-role-assistant .voice-msg-bubble p {
  color: ${ai.textColor} !important;
  -webkit-text-fill-color: ${ai.textColor} !important;
}
.chat-bubble-role-user .voice-msg-dur,
.chat-bubble-role-user .voice-msg-bubble span,
.chat-bubble-role-user .voice-msg-bubble p {
  color: ${user.textColor} !important;
  -webkit-text-fill-color: ${user.textColor} !important;
}

/* 语音波形与播放图标 (.voice-msg-icon, .voice-msg-bar, .voice-msg-bars) */
.chat-bubble-role-assistant .voice-msg-icon,
.chat-bubble-role-assistant .voice-msg-bar,
.chat-bubble-role-assistant .voice-msg-bars,
.chat-bubble-role-assistant .voice-msg-bars[data-playing] {
  color: ${ai.textColor} !important;
  background-color: ${ai.textColor} !important;
  fill: ${ai.textColor} !important;
}
.chat-bubble-role-user .voice-msg-icon,
.chat-bubble-role-user .voice-msg-bar,
.chat-bubble-role-user .voice-msg-bars,
.chat-bubble-role-user .voice-msg-bars[data-playing] {
  color: ${user.textColor} !important;
  background-color: ${user.textColor} !important;
  fill: ${user.textColor} !important;
}

/* 包含语音条时清空外层气泡默认边框 */
.chat-bubble-role-assistant:has(.voice-msg-bubble),
.chat-bubble-role-user:has(.voice-msg-bubble) {
  background: transparent !important;
  border: none !important;
  border-image: none !important;
  box-shadow: none !important;
  padding: 0 !important;
}

/* -------------------------------------------------------
   3. 转账卡片 / 红包卡片 / 系统标准卡片
   ------------------------------------------------------- */
/* 对方接收端：转账/红包/礼物卡片 (浅底素材 -> 纯黑字) */
.chat-transfer-card,
.chat-red-packet-card,
.chat-gift-card,
.chat-music-share-card,
.scan-pay-card,
.chat-app-card,
.chat-html-inline,
.chat-bubble-role-assistant .chat-transfer-card,
.chat-bubble-role-assistant .chat-red-packet-card {
  position: relative !important;
  background: transparent !important;
  border-style: solid !important;
  border-color: transparent !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  box-sizing: border-box !important;
  color: ${aiTransferTextColor} !important;

  border-width: ${bwAiTransfer[0]}px ${bwAiTransfer[1]}px ${bwAiTransfer[2]}px ${bwAiTransfer[3]}px !important;
  border-image-source: url('${aiTransfer.url}') !important;
  border-image-slice: ${aiTransfer.slice[0]} ${aiTransfer.slice[1]} ${aiTransfer.slice[2]} ${aiTransfer.slice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${aiTransfer.patternScale} !important;
  padding: ${aiTransfer.pad[0]}px ${aiTransfer.pad[1]}px ${aiTransfer.pad[2]}px ${aiTransfer.pad[3]}px !important;
}

.chat-transfer-card *,
.chat-red-packet-card *,
.chat-gift-card *,
.chat-music-share-card *,
.scan-pay-card *,
.chat-app-card *,
.chat-html-inline *,
.chat-bubble-role-assistant .chat-transfer-card *,
.chat-bubble-role-assistant .chat-red-packet-card * {
  text-shadow: none !important;
  color: ${aiTransferTextColor} !important;
}

/* 我方发送端：转账/红包卡片 (黑底素材 -> 纯白字) */
.chat-bubble-role-user .chat-transfer-card,
.chat-bubble-role-user .chat-red-packet-card {
  border-width: ${bwUserTransfer[0]}px ${bwUserTransfer[1]}px ${bwUserTransfer[2]}px ${bwUserTransfer[3]}px !important;
  border-image-source: url('${userTransfer.url}') !important;
  border-image-slice: ${userTransfer.slice[0]} ${userTransfer.slice[1]} ${userTransfer.slice[2]} ${userTransfer.slice[3]} fill !important;
  border-image-repeat: stretch !important;
  border-image-width: ${userTransfer.patternScale} !important;
  padding: ${userTransfer.pad[0]}px ${userTransfer.pad[1]}px ${userTransfer.pad[2]}px ${userTransfer.pad[3]}px !important;
}

.chat-bubble-role-user .chat-transfer-card *,
.chat-bubble-role-user .chat-red-packet-card * {
  text-shadow: none !important;
  color: ${userTransferTextColor} !important;
}

/* 预留红包和转账的背景渐变 (取消注释可一键上色):
.chat-red-packet-body,
.chat-transfer-body {
  background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(0,0,0,0.12) 100%) !important;
}
*/

/* 包含卡片时清空外层气泡边框 */
.chat-bubble-role-assistant:has(.chat-transfer-card),
.chat-bubble-role-assistant:has(.chat-red-packet-card),
.chat-bubble-role-assistant:has(.chat-gift-card),
.chat-bubble-role-user:has(.chat-transfer-card),
.chat-bubble-role-user:has(.chat-red-packet-card),
.chat-bubble-role-user:has(.chat-gift-card) {
  background: transparent !important;
  border: none !important;
  border-image: none !important;
  box-shadow: none !important;
  padding: 0 !important;
}

/* -------------------------------------------------------
   4. 位置卡片 (.chat-location-card)
   ------------------------------------------------------- */
.chat-location-card {
  border-radius: 12px !important;
  overflow: hidden !important;
  border: 1px solid rgba(0, 0, 0, 0.12) !important;
  background: #ffffff !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06) !important;
}

.chat-location-map {
  width: 100% !important;
  height: 110px !important;
  object-fit: cover !important;
}

.chat-location-label {
  padding: 8px 10px !important;
  font-size: 12px !important;
  line-height: 1.3 !important;
  color: #1a1a1a !important;
}

/* -------------------------------------------------------
   5. 弹窗 / 长按菜单 / 引用与编辑框
   ------------------------------------------------------- */
.ctx-menu {
  background: #232326 !important;
  color: #ffffff !important;
  border-radius: 10px !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28) !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  padding: 4px !important;
  z-index: 120 !important;
}

.ctx-menu-btn {
  color: #f1f1f1 !important;
  border-radius: 6px !important;
  padding: 6px 12px !important;
  font-size: 13px !important;
  transition: background 0.15s ease !important;
}

.ctx-menu-btn:hover {
  background: rgba(255, 255, 255, 0.12) !important;
}

.ctx-menu-btn-danger {
  color: #ff5252 !important;
}

.chat-quote-bar {
  border-left: 3px solid rgba(120, 120, 120, 0.5) !important;
  padding-left: 8px !important;
  margin: 4px 0 !important;
  font-size: 12px !important;
  opacity: 0.8 !important;
}

.chat-inline-edit-textarea {
  background: rgba(255, 255, 255, 0.85) !important;
  border: 1.5px solid #000000 !important;
  border-radius: 8px !important;
  padding: 6px 8px !important;
  font-size: 13px !important;
  color: #000000 !important;
}

${getModalCss(config, 'sully')}`;
}

export function generateCSS(config: AppConfig, type: ExportType): string {
  if (type === 'float') {
    return generateFloatCSS(config);
  }
  return type === 'sully' ? generateSullyCSS(config) : generateLinkCSS(config);
}
