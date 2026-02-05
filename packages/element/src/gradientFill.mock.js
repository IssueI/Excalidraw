/**
 * 渐变填充功能 - 独立测试脚本
 * 运行方式: node packages/element/src/gradientFill.mock.js
 */

// ============ Mock Canvas API ============
class MockCanvasGradient {
  constructor(type) {
    this.type = type;
    this.colorStops = [];
  }
  addColorStop(offset, color) {
    this.colorStops.push({ offset, color });
  }
}

class MockCanvasContext {
  constructor() {
    this.fillStyle = null;
    this.operations = [];
    this.saved = false;
  }
  
  createLinearGradient(x0, y0, x1, y1) {
    const gradient = new MockCanvasGradient('linear');
    gradient.coords = { x0, y0, x1, y1 };
    return gradient;
  }
  
  createRadialGradient(x0, y0, r0, x1, y1, r1) {
    const gradient = new MockCanvasGradient('radial');
    gradient.coords = { x0, y0, r0, x1, y1, r1 };
    return gradient;
  }
  
  save() { this.saved = true; this.operations.push('save'); }
  restore() { this.saved = false; this.operations.push('restore'); }
  beginPath() { this.operations.push('beginPath'); }
  closePath() { this.operations.push('closePath'); }
  moveTo(x, y) { this.operations.push(['moveTo', x, y]); }
  lineTo(x, y) { this.operations.push(['lineTo', x, y]); }
  fill() { this.operations.push('fill'); }
  fillRect(x, y, w, h) { this.operations.push(['fillRect', x, y, w, h]); }
  ellipse(cx, cy, rx, ry, rotation, start, end) {
    this.operations.push(['ellipse', cx, cy, rx, ry]);
  }
  roundRect(x, y, w, h, r) { this.operations.push(['roundRect', x, y, w, h, r]); }
}

// ============ 渐变创建逻辑 (从 renderElement.ts 复制) ============
function isTransparent(color) {
  return !color || color === 'transparent' || color === 'rgba(0,0,0,0)';
}

function createGradientFill(element, context, renderConfig = { theme: 'light' }) {
  if (!element.gradient?.enabled || isTransparent(element.backgroundColor)) {
    return null;
  }

  const { type, intensity } = element.gradient;
  const baseColor = element.backgroundColor;

  const factor = intensity / 100;

  let gradient;

  if (type === 'linear') {
    gradient = context.createLinearGradient(0, 0, element.width, element.height);
  } else {
    const cx = element.width / 2;
    const cy = element.height / 2;
    const radius = Math.max(element.width, element.height) / 2;
    gradient = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
  }

  gradient.addColorStop(0, baseColor);

  const endAlpha = Math.max(0.1, 1 - factor * 0.8);
  let endColor;
  
  if (baseColor.startsWith('rgba')) {
    endColor = baseColor.replace(/[\d.]+\)$/, `${endAlpha})`);
  } else if (baseColor.startsWith('rgb')) {
    endColor = baseColor.replace('rgb', 'rgba').replace(')', `, ${endAlpha})`);
  } else if (baseColor.startsWith('#')) {
    endColor = `${baseColor}${Math.round(endAlpha * 255).toString(16).padStart(2, '0')}`;
  } else {
    endColor = baseColor;
  }

  gradient.addColorStop(1, endColor);

  return gradient;
}

// ============ 测试框架 ============
let testsPassed = 0;
let testsFailed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    testsPassed++;
  } catch (error) {
    console.log(`❌ ${name}`);
    console.log(`   错误: ${error.message}`);
    testsFailed++;
  }
}

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`期望 ${expected}, 实际得到 ${actual}`);
      }
    },
    toBeNull() {
      if (actual !== null) {
        throw new Error(`期望 null, 实际得到 ${actual}`);
      }
    },
    toBeCloseTo(expected, precision = 2) {
      const diff = Math.abs(actual - expected);
      const threshold = Math.pow(10, -precision);
      if (diff > threshold) {
        throw new Error(`期望约等于 ${expected}, 实际得到 ${actual}`);
      }
    },
    toHaveLength(length) {
      if (actual.length !== length) {
        throw new Error(`期望长度 ${length}, 实际长度 ${actual.length}`);
      }
    }
  };
}

// ============ 测试用例 ============
console.log('\n========== 渐变填充功能测试 ==========\n');

test('渐变未启用时返回 null', () => {
  const element = {
    width: 100,
    height: 100,
    backgroundColor: '#ff0000',
    gradient: { enabled: false, type: 'linear', intensity: 50 }
  };
  const ctx = new MockCanvasContext();
  const result = createGradientFill(element, ctx);
  expect(result).toBeNull();
});

test('无渐变配置时返回 null', () => {
  const element = {
    width: 100,
    height: 100,
    backgroundColor: '#ff0000'
  };
  const ctx = new MockCanvasContext();
  const result = createGradientFill(element, ctx);
  expect(result).toBeNull();
});

test('透明背景时返回 null', () => {
  const element = {
    width: 100,
    height: 100,
    backgroundColor: 'transparent',
    gradient: { enabled: true, type: 'linear', intensity: 50 }
  };
  const ctx = new MockCanvasContext();
  const result = createGradientFill(element, ctx);
  expect(result).toBeNull();
});

test('线性渐变创建正确', () => {
  const element = {
    width: 200,
    height: 100,
    backgroundColor: '#ff0000',
    gradient: { enabled: true, type: 'linear', intensity: 50 }
  };
  const ctx = new MockCanvasContext();
  const gradient = createGradientFill(element, ctx);
  
  expect(gradient.type).toBe('linear');
  expect(gradient.coords.x0).toBe(0);
  expect(gradient.coords.y0).toBe(0);
  expect(gradient.coords.x1).toBe(200);
  expect(gradient.coords.y1).toBe(100);
});

test('径向渐变创建正确', () => {
  const element = {
    width: 200,
    height: 100,
    backgroundColor: '#ff0000',
    gradient: { enabled: true, type: 'radial', intensity: 50 }
  };
  const ctx = new MockCanvasContext();
  const gradient = createGradientFill(element, ctx);
  
  expect(gradient.type).toBe('radial');
  expect(gradient.coords.x0).toBe(100); // cx = width/2
  expect(gradient.coords.y0).toBe(50);  // cy = height/2
  expect(gradient.coords.r1).toBe(100); // radius = max(width, height)/2
});

test('渐变有两个颜色停止点', () => {
  const element = {
    width: 100,
    height: 100,
    backgroundColor: '#ff0000',
    gradient: { enabled: true, type: 'linear', intensity: 50 }
  };
  const ctx = new MockCanvasContext();
  const gradient = createGradientFill(element, ctx);
  
  expect(gradient.colorStops).toHaveLength(2);
  expect(gradient.colorStops[0].offset).toBe(0);
  expect(gradient.colorStops[1].offset).toBe(1);
});

test('强度为0时，结束alpha接近1', () => {
  const element = {
    width: 100,
    height: 100,
    backgroundColor: 'rgb(255, 0, 0)',
    gradient: { enabled: true, type: 'linear', intensity: 0 }
  };
  const ctx = new MockCanvasContext();
  const gradient = createGradientFill(element, ctx);
  
  // intensity=0 => factor=0 => endAlpha = max(0.1, 1-0) = 1
  const endColor = gradient.colorStops[1].color;
  expect(endColor).toBe('rgba(255, 0, 0, 1)');
});

test('强度为100时，结束alpha为0.2', () => {
  const element = {
    width: 100,
    height: 100,
    backgroundColor: 'rgb(255, 0, 0)',
    gradient: { enabled: true, type: 'linear', intensity: 100 }
  };
  const ctx = new MockCanvasContext();
  const gradient = createGradientFill(element, ctx);
  
  // intensity=100 => factor=1 => endAlpha = max(0.1, 1-0.8) = 0.2
  const endColor = gradient.colorStops[1].color;
  // 使用包含检查来处理浮点精度问题
  if (!endColor.includes('0.2') && !endColor.includes('0.19999')) {
    throw new Error(`期望 alpha 约为 0.2, 实际得到 ${endColor}`);
  }
});

test('十六进制颜色转换正确', () => {
  const element = {
    width: 100,
    height: 100,
    backgroundColor: '#ff0000',
    gradient: { enabled: true, type: 'linear', intensity: 50 }
  };
  const ctx = new MockCanvasContext();
  const gradient = createGradientFill(element, ctx);
  
  // intensity=50 => factor=0.5 => endAlpha = max(0.1, 1-0.4) = 0.6
  // 0.6 * 255 = 153 => hex = 99
  const endColor = gradient.colorStops[1].color;
  expect(endColor).toBe('#ff000099');
});

test('rgba颜色处理正确', () => {
  const element = {
    width: 100,
    height: 100,
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    gradient: { enabled: true, type: 'linear', intensity: 50 }
  };
  const ctx = new MockCanvasContext();
  const gradient = createGradientFill(element, ctx);
  
  expect(gradient.colorStops[0].color).toBe('rgba(255, 0, 0, 0.8)');
});

// ============ 测试结果 ============
console.log('\n========================================');
console.log(`测试结果: ${testsPassed} 通过, ${testsFailed} 失败`);
console.log('========================================\n');

process.exit(testsFailed > 0 ? 1 : 0);