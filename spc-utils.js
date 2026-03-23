// spc-utils.js
// SPC 分析工具公共函数库

// --- 常量 ---

/**
 * Xbar-R 和 Xbar-S 控制图常用常数
 * Key: n (子组大小)
 * Values: { A2, A3, B3, B4, D3, D4, d2, c4 }
 * 注意: A3, B3, B4 是用于 S 图的常数，也包含在此处以便扩展
 */
const CONTROL_CHART_CONSTANTS = {
    2: { A2: 1.880, A3: 2.659, B3: 0,     B4: 3.267, D3: 0,     D4: 3.267, d2: 1.128, c4: 0.7979 },
    3: { A2: 1.023, A3: 1.954, B3: 0,     B4: 2.568, D3: 0,     D4: 2.574, d2: 1.693, c4: 0.8862 },
    4: { A2: 0.729, A3: 1.628, B3: 0,     B4: 2.266, D3: 0,     D4: 2.282, d2: 2.059, c4: 0.9213 },
    5: { A2: 0.577, A3: 1.427, B3: 0,     B4: 2.089, D3: 0,     D4: 2.114, d2: 2.326, c4: 0.9400 },
    6: { A2: 0.483, A3: 1.287, B3: 0.030, B4: 1.970, D3: 0,     D4: 2.004, d2: 2.534, c4: 0.9515 },
    7: { A2: 0.419, A3: 1.182, B3: 0.118, B4: 1.882, D3: 0.076, D4: 1.924, d2: 2.704, c4: 0.9594 },
    8: { A2: 0.373, A3: 1.099, B3: 0.185, B4: 1.815, D3: 0.136, D4: 1.864, d2: 2.847, c4: 0.9650 },
    9: { A2: 0.337, A3: 1.032, B3: 0.239, B4: 1.761, D3: 0.184, D4: 1.816, d2: 2.970, c4: 0.9693 },
   10: { A2: 0.308, A3: 0.975, B3: 0.284, B4: 1.716, D3: 0.223, D4: 1.777, d2: 3.078, c4: 0.9727 },
   11: { A2: 0.285, A3: 0.927, B3: 0.321, B4: 1.679, D3: 0.256, D4: 1.744, d2: 3.173, c4: 0.9754 },
   12: { A2: 0.266, A3: 0.886, B3: 0.354, B4: 1.646, D3: 0.283, D4: 1.717, d2: 3.258, c4: 0.9776 },
   13: { A2: 0.249, A3: 0.850, B3: 0.382, B4: 1.618, D3: 0.307, D4: 1.693, d2: 3.336, c4: 0.9794 },
   14: { A2: 0.235, A3: 0.817, B3: 0.406, B4: 1.594, D3: 0.328, D4: 1.672, d2: 3.407, c4: 0.9810 },
   15: { A2: 0.223, A3: 0.789, B3: 0.428, B4: 1.572, D3: 0.347, D4: 1.653, d2: 3.472, c4: 0.9823 },
   16: { A2: 0.212, A3: 0.763, B3: 0.448, B4: 1.552, D3: 0.363, D4: 1.637, d2: 3.532, c4: 0.9835 },
   17: { A2: 0.203, A3: 0.739, B3: 0.466, B4: 1.534, D3: 0.378, D4: 1.622, d2: 3.588, c4: 0.9845 },
   18: { A2: 0.194, A3: 0.718, B3: 0.482, B4: 1.518, D3: 0.391, D4: 1.609, d2: 3.640, c4: 0.9854 },
   19: { A2: 0.187, A3: 0.698, B3: 0.497, B4: 1.503, D3: 0.403, D4: 1.597, d2: 3.689, c4: 0.9862 },
   20: { A2: 0.180, A3: 0.680, B3: 0.510, B4: 1.490, D3: 0.415, D4: 1.585, d2: 3.735, c4: 0.9869 },
   21: { A2: 0.173, A3: 0.663, B3: 0.523, B4: 1.477, D3: 0.425, D4: 1.575, d2: 3.778, c4: 0.9876 },
   22: { A2: 0.167, A3: 0.647, B3: 0.534, B4: 1.466, D3: 0.434, D4: 1.566, d2: 3.819, c4: 0.9882 },
   23: { A2: 0.162, A3: 0.633, B3: 0.545, B4: 1.455, D3: 0.443, D4: 1.557, d2: 3.858, c4: 0.9887 },
   24: { A2: 0.157, A3: 0.619, B3: 0.555, B4: 1.445, D3: 0.451, D4: 1.549, d2: 3.895, c4: 0.9892 },
   25: { A2: 0.153, A3: 0.606, B3: 0.565, B4: 1.435, D3: 0.459, D4: 1.541, d2: 3.931, c4: 0.9896 }
};
/**
* I-MR 控制图常数 (基于 n=2 的移动极差)
*/
const IMR_CONSTANTS = {
   d2: 1.128, // 用于估计 sigma (MR_bar / d2)
   D3: 0,     // MR 图 LCL 因子
   D4: 3.267, // MR 图 UCL 因子
   E2: 2.660  // I 图控制限因子 (3 / d2)
};

// --- 基础统计函数 ---

/**
* 计算数组中有效数值的总和
* @param {number[]} arr - 输入数组
* @returns {number} 总和
*/
const sum = (arr) => arr.filter(n => typeof n === 'number' && isFinite(n)).reduce((a, b) => a + b, 0);

/**
* 计算数组中有效数值的平均值
* @param {number[]} arr - 输入数组
* @returns {number} 平均值 (如果数组无效或为空则返回 NaN)
*/
const mean = (arr) => {
   const validArr = arr.filter(n => typeof n === 'number' && isFinite(n));
   return validArr.length === 0 ? NaN : sum(validArr) / validArr.length;
};

/**
* 计算数组中有效数值的极差 (最大值 - 最小值)
* @param {number[]} arr - 输入数组
* @returns {number} 极差 (如果数组无效或少于一个有效值则返回 NaN)
*/
const range = (arr) => {
   const valid = arr.filter(n => typeof n === 'number' && isFinite(n));
   return valid.length > 0 ? Math.max(...valid) - Math.min(...valid) : NaN;
};

/**
* 计算数组的标准差
* @param {number[]} arr - 输入数组
* @param {boolean} [isSample=true] - true 计算样本标准差 (n-1)，false 计算总体标准差 (n)
* @returns {number} 标准差 (如果无法计算则返回 NaN)
*/
const stdDev = (arr, isSample = true) => {
   const validArr = arr.filter(n => typeof n === 'number' && isFinite(n));
   const n = validArr.length;
   if (n === 0 || (isSample && n === 1)) return NaN;
   const m = mean(validArr);
   if (isNaN(m)) return NaN;
   const variance = sum(validArr.map(x => Math.pow(x - m, 2))) / (isSample ? n - 1 : n);
   return Math.sqrt(variance);
};

/**
* 计算数组的中位数
* @param {number[]} arr - 输入数组
* @returns {number|NaN} 中位数 (如果数组无效或为空则返回 NaN)
*/
const median = (arr) => {
   const validArr = arr.filter(n => typeof n === 'number' && isFinite(n)).sort((a, b) => a - b);
   const len = validArr.length;
   if (len === 0) return NaN;
   const mid = Math.floor(len / 2);
   return len % 2 !== 0 ? validArr[mid] : (validArr[mid - 1] + validArr[mid]) / 2;
};

/**
 * 计算移动极差 (Moving Range)
 * @param {number[]} arr - 输入的个体值数组
 * @returns {number[]} 移动极差数组 (长度比原数组少1)
 */
const movingRanges = (arr) => {
    const mrs = [];
    // 先过滤掉非数值，确保只对有效数据计算MR
    const validData = arr.filter(n => typeof n === 'number' && isFinite(n));
    if (validData.length < 2) {
        return mrs; // 有效数据不足2个，无法计算MR
    }
    for (let i = 1; i < validData.length; i++) {
        // 此处 validData[i] 和 validData[i-1] 必然是有效数值
        mrs.push(Math.abs(validData[i] - validData[i - 1]));
    }
    return mrs;
};


// --- 正态性相关函数 ---

/**
* 使用 Sturges' Rule 计算直方图的最佳分箱数
* @param {number[]} data - 数据数组
* @returns {number} 建议的分箱数
*/
const sturgesRuleBins = (data) => {
   const validData = data.filter(n => typeof n === 'number' && isFinite(n));
   const n = validData.length;
   // 至少需要1个箱子，即使数据很少
   return n > 1 ? Math.ceil(1 + 3.322 * Math.log10(n)) : 1;
};

/**
* 生成直方图数据 (用于 ECharts bar series)
* @param {number[]} data - 原始数据数组
* @param {number} numBins - 分箱数量
* @returns {Array<Array<number>>} 格式为 [[binStart, binEnd, count], ...] 的数组
*/
const histogramData = (data, numBins) => {
   const validData = data.filter(n => typeof n === 'number' && isFinite(n)).sort((a, b) => a - b);
   const n = validData.length;
   if (n === 0) return [];

   const minVal = validData[0];
   const maxVal = validData[n - 1];

   // 处理只有一个唯一值的情况
   if (minVal === maxVal) {
       // 创建一个包含该值的单个箱子
       const buffer = Math.max(Math.abs(minVal * 0.01), 0.001); // 添加一点宽度
       return [[minVal - buffer, minVal + buffer, n]];
   }
   // 处理分箱数为1的情况
    if (numBins <= 0) numBins = 1;
   if (numBins === 1) {
       return [[minVal, maxVal, n]];
   }

   const binWidth = (maxVal - minVal) / numBins;
   const bins = [];
   const counts = [];

   // 创建箱子边界
   for (let i = 0; i < numBins; i++) {
       const binStart = minVal + i * binWidth;
       // 确保最后一个箱子的右边界是最大值
       const binEnd = (i === numBins - 1) ? maxVal : minVal + (i + 1) * binWidth;
       bins.push([binStart, binEnd]);
       counts.push(0);
   }

   // 分配数据到箱子
   validData.forEach(val => {
       for (let i = 0; i < numBins; i++) {
           const [binStart, binEnd] = bins[i];
           // 值在 [binStart, binEnd) 区间内，或者等于最后一个箱子的 binEnd
           if ((val >= binStart && val < binEnd) || (i === numBins - 1 && val === binEnd)) {
               counts[i]++;
               break; // 值只属于一个箱子
           }
       }
   });

   // 格式化为 ECharts 需要的格式
   return bins.map((bin, i) => [bin[0], bin[1], counts[i]]);
};


/**
* 正态分布概率密度函数 (PDF)
* @param {number} x - 需要计算密度的点
* @param {number} mu - 均值
* @param {number} sigma - 标准差
* @returns {number} 在 x 点的概率密度
*/
const normalPdf = (x, mu, sigma) => {
   if (sigma <= 0 || !isFinite(sigma) || !isFinite(mu) || !isFinite(x)) return 0;
   const sigmaSqrt2Pi = sigma * Math.sqrt(2 * Math.PI);
   if (sigmaSqrt2Pi === 0) return 0; // Avoid division by zero
   const exponent = -Math.pow(x - mu, 2) / (2 * Math.pow(sigma, 2));
   return (1 / sigmaSqrt2Pi) * Math.exp(exponent);
};

/**
* 生成用于绘制正态曲线的点集
* @param {number[]} data - 原始数据（用于确定范围）
* @param {number} mu - 均值
* @param {number} sigma - 标准差
* @param {number} [numPoints=100] - 生成点的数量
* @returns {Array<Array<number>>} 格式为 [[x, density], ...] 的数组
*/
const generateNormalCurveData = (data, mu, sigma, numPoints = 100) => {
   const validData = data.filter(n => typeof n === 'number' && isFinite(n)).sort((a, b) => a - b);
   if (validData.length < 2 || sigma <= 0 || !isFinite(sigma) || !isFinite(mu)) return [];

   // 确定绘图范围，通常取均值加减几个标准差，或者基于数据的 min/max
   const dataMin = validData[0];
   const dataMax = validData[validData.length - 1];
   const range = dataMax - dataMin;

   // 如果数据范围太小，用均值加减标准差确定范围
   const plotMin = range < 1e-6 ? mu - 3.5 * sigma : dataMin - range * 0.1;
   const plotMax = range < 1e-6 ? mu + 3.5 * sigma : dataMax + range * 0.1;

   // 确保 plotMin 和 plotMax 是有效的数字
   if (!isFinite(plotMin) || !isFinite(plotMax) || plotMin >= plotMax) {
       console.warn("无法确定正态曲线的有效绘图范围。");
       return [];
   }

   const step = (plotMax - plotMin) / (numPoints - 1);
   const curveData = [];
   for (let i = 0; i < numPoints; i++) {
       const x = plotMin + i * step;
       const density = normalPdf(x, mu, sigma);
       curveData.push([x, density]);
   }
   return curveData;
};


/**
* 计算偏度 (使用调整后的样本偏度估计 G1)
* @param {number[]} data - 数据数组
* @returns {number|NaN} 偏度值
*/
const skewness = (data) => {
   const validData = data.filter(n => typeof n === 'number' && isFinite(n));
   const n = validData.length;
   if (n < 3) return NaN;
   const m = mean(validData);
   const s = stdDev(validData, true); // Sample standard deviation
   if (s === 0 || !isFinite(s)) return 0; // Skewness is 0 or undefined if variance is 0

   const m3 = sum(validData.map(x => Math.pow(x - m, 3))) / n; // 3rd central moment (population version)
   const g1 = m3 / Math.pow(s, 3); // Population skewness estimate

   // Apply sample correction (G1)
   const G1 = (Math.sqrt(n * (n - 1)) / (n - 2)) * g1;
   return G1;
};

/**
* 计算超额峰度 (使用调整后的样本峰度估计 G2)
* @param {number[]} data - 数据数组
* @returns {number|NaN} 超额峰度值 (Kurtosis - 3)
*/
const kurtosis = (data) => {
   const validData = data.filter(n => typeof n === 'number' && isFinite(n));
   const n = validData.length;
   if (n < 4) return NaN; // Kurtosis requires at least 4 data points for sample correction

   const m = mean(validData);
   const m2 = sum(validData.map(x => Math.pow(x - m, 2))) / n; // 2nd central moment (population version)
   const m4 = sum(validData.map(x => Math.pow(x - m, 4))) / n; // 4th central moment (population version)

   if (m2 === 0 || !isFinite(m2)) return NaN; // Undefined if variance is 0

   // Population Excess Kurtosis (g2)
   const g2 = (m4 / Math.pow(m2, 2)) - 3;

   // Apply sample correction (G2)
   const G2 = ((n - 1) / ((n - 2) * (n - 3))) * ((n + 1) * g2 + 6);
   return G2;
};


// --- 格式化函数 ---
const formatNum = (num, digits = 6) => (typeof num === 'number' && isFinite(num)) ? num.toFixed(digits) : 'N/A';
const formatIndex = (num, digits = 3) => (typeof num === 'number' && isFinite(num)) ? num.toFixed(digits) : 'N/A';

// --- 正态性检验增强函数 ---

/**
 * 标准正态分布累积分布函数 (CDF) 近似
 * 使用 Abramowitz & Stegun 7.1.26 公式，精度约 ±1.5e-7
 * @param {number} z - 标准正态变量
 * @returns {number} P(Z <= z)
 */
const normalCDF = (z) => {
    const t = 1.0 / (1.0 + 0.2316419 * Math.abs(z));
    const poly = t * (0.319381530
        + t * (-0.356563782
        + t * (1.781477937
        + t * (-1.821255978
        + t * 1.330274429))));
    const pdf = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    const p = 1.0 - pdf * poly;
    return z >= 0 ? p : 1.0 - p;
};

/**
 * 标准正态分布分位数函数 (逆CDF / probit)
 * 使用 Beasley-Springer-Moro (BSM) 算法，精度约 ±1e-9
 * @param {number} p - 概率 (0, 1)
 * @returns {number} z 值使得 P(Z <= z) = p
 */
const normalQuantile = (p) => {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    if (p === 0.5) return 0;

    // Rational approximation coefficients (Peter Acklam's method)
    const a = [-3.969683028665376e+01, 2.209460984245205e+02,
               -2.759285104469687e+02, 1.383577518672690e+02,
               -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02,
               -1.556989798598866e+02, 6.680131188771972e+01,
               -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01,
               -2.400758277161838e+00, -2.549732539343734e+00,
                4.374664141464968e+00,  2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01,
               2.445134137142996e+00, 3.754408661907416e+00];

    const p_low = 0.02425;
    const p_high = 1 - p_low;
    let q;

    if (p < p_low) {
        // Rational approximation for lower region
        q = Math.sqrt(-2 * Math.log(p));
        return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) /
               ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
    } else if (p <= p_high) {
        // Rational approximation for central region
        q = p - 0.5;
        const r = q * q;
        return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q /
               (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
    } else {
        // Rational approximation for upper region
        q = Math.sqrt(-2 * Math.log(1 - p));
        return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) /
                ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
    }
};

/**
 * Shapiro-Wilk 正态性检验 (Royston 1992 近似算法)
 * 适用范围: 3 ≤ n ≤ 5000，工业SPC典型样本量范围内精度良好
 * @param {number[]} inputData - 数据数组
 * @returns {{W: number, pValue: number, isNormal: boolean, interpretation: string, n: number}}
 */
function shapiroWilkTest(inputData) {
    const data = inputData.filter(n => typeof n === 'number' && isFinite(n)).slice().sort((a, b) => a - b);
    const n = data.length;

    const result = { W: NaN, pValue: NaN, isNormal: null, interpretation: 'N/A', n };

    if (n < 3) {
        result.interpretation = '样本量不足 (需 n ≥ 3)';
        return result;
    }
    if (n > 5000) {
        result.interpretation = '样本量过大 (> 5000)，使用偏度/峰度判断';
        return result;
    }

    // 计算均值和方差
    const mu = mean(data);
    const ss = sum(data.map(x => Math.pow(x - mu, 2))); // 总离差平方和

    if (ss === 0) {
        result.W = 1;
        result.pValue = 1;
        result.isNormal = true;
        result.interpretation = '所有数据相同，无法判断分布';
        return result;
    }

    // 计算 a_i 系数 (使用 Shapiro-Wilk 系数近似公式)
    // 基于 Royston (1992) 的 Algorithm AS R94
    const half = Math.floor(n / 2);
    const a = new Array(half).fill(0);

    // 生成期望正态顺序统计量 m_i
    const m = [];
    for (let i = 1; i <= n; i++) {
        m.push(normalQuantile((i - 0.375) / (n + 0.25)));
    }

    // 计算 m 的平方和
    const mSS = sum(m.map(v => v * v));
    const mNorm = Math.sqrt(mSS);

    // Royston 近似：直接从期望顺序统计量导出系数
    // 使用多项式近似 u = 1/sqrt(n)
    const u = 1.0 / Math.sqrt(n);

    // 最后一个系数 a_n (对应最大值)
    const poly1 = [0.459, -2.273, -1.270, 1.290, -0.2763];
    let an = poly1[0];
    for (let k = 1; k < poly1.length; k++) an = an * u + poly1[k];
    // 使用期望正态顺序统计量归一化
    const c = mNorm * Math.SQRT2 / Math.sqrt(2 * mSS - 2 * m[n-1] * m[n-1]);
    a[0] = -c * m[n - 1];
    // a[0] = -a_n 对应 a(n) 即对最大值

    // 剩余系数通过 Gram-Schmidt 正交化得到近似值
    if (half >= 2) {
        const phi = (mSS - 2 * m[n-1] * m[n-1]) / (1 - 2 * a[0] * a[0]);
        for (let i = 1; i < half; i++) {
            a[i] = -m[n - 1 - i] / Math.sqrt(phi);
        }
    }

    // 计算 W 统计量
    let W_num = 0;
    for (let i = 0; i < half; i++) {
        W_num += a[i] * (data[n - 1 - i] - data[i]);
    }
    const W = (W_num * W_num) / ss;
    result.W = Math.min(1, Math.max(0, W)); // 约束在 [0,1]

    // 用 Royston 1992 的对数正态近似计算 p 值
    // ln(1-W) ~ 正态分布，参数依赖 n
    const lnW = Math.log(1 - result.W + 1e-10); // 防止 log(0)

    // 均值 mu_y 和标准差 sigma_y 的多项式系数（来自 Royston 1992 Table 1）
    let mu_y, sigma_y;
    const ln_n = Math.log(n);

    if (n <= 11) {
        // 小样本近似
        const gamma = [-2.706056, 4.434685, -2.071190, -0.147981, 0.221157, 0.0];
        const delta = [-3.582633, 5.682633, -1.752461, -0.293762, 0.042981, 0.0];
        let gam = gamma[0], del = delta[0];
        const y = n;
        for (let k = 1; k < gamma.length; k++) { gam = gam * y + gamma[k]; del = del * y + delta[k]; }
        mu_y = -gam;
        sigma_y = Math.exp(del);
    } else {
        // 大样本近似 (基于 ln(n))
        const c3 = [0.544241, -0.39978, 0.025054, -0.0006714];
        const c4 = [1.3822, -0.77857, 0.062767, -0.0020322];
        const c5 = [-1.5861, -0.31082, -0.083751, 0.0038915];
        const c6 = [-0.4803, -0.082676, 0.0030302];
        mu_y = c3[0] + c3[1]*ln_n + c3[2]*ln_n*ln_n + c3[3]*ln_n*ln_n*ln_n;
        sigma_y = Math.exp(c4[0] + c4[1]*ln_n + c4[2]*ln_n*ln_n + c4[3]*ln_n*ln_n*ln_n);
    }

    const z = (lnW - mu_y) / sigma_y;
    result.pValue = 1 - normalCDF(z);
    // p 值约束在合理范围
    result.pValue = Math.min(1, Math.max(0, result.pValue));

    // 解读
    if (result.pValue >= 0.10) {
        result.isNormal = true;
        result.interpretation = `无法拒绝正态假设 (p=${result.pValue.toFixed(4)}≥0.10)`;
    } else if (result.pValue >= 0.05) {
        result.isNormal = null; // 临界区间
        result.interpretation = `临界状态 (p=${result.pValue.toFixed(4)}，0.05≤p<0.10)`;
    } else {
        result.isNormal = false;
        result.interpretation = `拒绝正态假设 (p=${result.pValue.toFixed(4)}<0.05)`;
    }

    return result;
}

/**
 * 生成正态概率图 (Q-Q Plot) 数据
 * @param {number[]} inputData - 数据数组
 * @returns {{qqPoints: Array<{theoretical: number, sample: number, label: string}>,
 *            referenceLine: Array<[number, number]>,
 *            xRange: [number, number],
 *            yRange: [number, number]}} Q-Q 图数据
 */
function generateQQData(inputData) {
    const data = inputData.filter(n => typeof n === 'number' && isFinite(n)).slice().sort((a, b) => a - b);
    const n = data.length;

    if (n < 3) return { qqPoints: [], referenceLine: [], xRange: [-3, 3], yRange: [0, 1] };

    const mu = mean(data);
    const s = stdDev(data, true);
    if (!isFinite(s) || s === 0) return { qqPoints: [], referenceLine: [], xRange: [-3, 3], yRange: [mu-1, mu+1] };

    // 使用 Blom (1958) 公式计算理论分位数: (i - 0.375) / (n + 0.25)
    const qqPoints = data.map((val, i) => {
        const p = (i + 1 - 0.375) / (n + 0.25);
        const theoretical = normalQuantile(p);
        return {
            theoretical,
            sample: val,
            label: `第${i+1}点`
        };
    });

    // 参考直线：经过 (Q1_theoretical, Q1_sample) 和 (Q3_theoretical, Q3_sample)
    // 即使用样本的 1/4 和 3/4 分位数定义参考线斜率 = s，截距 = mu
    const xMin = qqPoints[0].theoretical - 0.3;
    const xMax = qqPoints[n - 1].theoretical + 0.3;
    const referenceLine = [
        [xMin, mu + s * xMin],
        [xMax, mu + s * xMax]
    ];

    const allX = qqPoints.map(p => p.theoretical);
    const allY = qqPoints.map(p => p.sample);
    const xRange = [Math.min(...allX) - 0.3, Math.max(...allX) + 0.3];
    const yRange = [Math.min(...allY, referenceLine[0][1]) - Math.abs(s) * 0.2,
                    Math.max(...allY, referenceLine[1][1]) + Math.abs(s) * 0.2];

    return { qqPoints, referenceLine, xRange, yRange };
}

// --- MSA 量具分辨率适用性检查 ---
/**
 * 检查量测数据的分辨率是否满足 SPC 分析要求。
 * 依据: AIAG MSA 第4版 及 AIAG SPC 第2版
 *
 * 检查指标:
 *   1. 唯一值数量 (nDistinct)    : ≥ 5 (AIAG MSA P.21)
 *   2. 分辨率/过程σ 比值 (ratio) : ≤ 0.1（分辨率应 ≤ σ/10）
 *   3. NDC 近似值                : ≥ 5（区分类别数，AIAG MSA P.179）
 *
 * 分级:
 *   PASS   — 全部指标通过，分辨率充足
 *   CAUTION— nDistinct 5~9 或 ratio 0.1~0.3 或 NDC 5~9，分辨率略粗，结论需谨慎
 *   WARN   — nDistinct < 5 或 ratio > 0.3 或 NDC < 5，分辨率明显不足，SPC 结论可信度下降
 *
 * @param {number[]} allData   - 所有原始数据点（flat数组）
 * @param {number}   sigmaHat  - 过程标准差估计值 (如 R̄/d₂)
 * @returns {{ level: 'PASS'|'CAUTION'|'WARN', resolution: number, nDistinct: number,
 *             ratio: number, ndc: number, tieRatio: number, messages: string[] }}
 */
function checkMeasurementResolution(allData, sigmaHat) {
    const result = { level: 'PASS', resolution: 0, nDistinct: 0, ratio: 0, ndc: 0, tieRatio: 0, messages: [] };
    if (!Array.isArray(allData) || allData.length < 2 || !isFinite(sigmaHat) || sigmaHat <= 0) {
        result.level = 'PASS'; // 数据不足时不干扰
        return result;
    }

    // 1. 推断分辨率（最小非零相邻差值，向10的幂次取整）
    const sorted = [...allData].sort((a, b) => a - b);
    let minDiff = Infinity;
    for (let i = 1; i < sorted.length; i++) {
        const d = sorted[i] - sorted[i - 1];
        if (d > 0 && d < minDiff) minDiff = d;
    }
    // 将 minDiff 归一到最近的 10^n（如 0.00123 -> 0.001）
    if (minDiff === Infinity) minDiff = 1;
    const exp = Math.floor(Math.log10(minDiff));
    result.resolution = Math.pow(10, exp);

    // 2. 唯一值数量
    result.nDistinct = new Set(allData.map(v => Math.round(v / result.resolution))).size;

    // 3. 分辨率/σ 比值
    result.ratio = result.resolution / sigmaHat;

    // 4. NDC（区分类别数）近似：√2 × σ / resolution
    result.ndc = (Math.sqrt(2) * sigmaHat) / result.resolution;

    // 5. 等值比率（相邻数据点中值相同的比例）
    let ties = 0;
    for (let i = 1; i < allData.length; i++) {
        if (Math.round(allData[i] / result.resolution) === Math.round(allData[i - 1] / result.resolution)) ties++;
    }
    result.tieRatio = ties / (allData.length - 1);

    // 6. 判级
    const issues = [];
    let maxLevel = 'PASS';

    if (result.nDistinct < 5) {
        issues.push(`唯一值数量仅 ${result.nDistinct} 个（AIAG MSA 要求 ≥ 5），量具分辨率严重不足`);
        maxLevel = 'WARN';
    } else if (result.nDistinct < 10) {
        issues.push(`唯一值数量 ${result.nDistinct} 个（建议 ≥ 10），分辨率略粗`);
        if (maxLevel === 'PASS') maxLevel = 'CAUTION';
    }

    if (result.ratio > 0.3) {
        issues.push(`分辨率 / σ̂ = ${result.ratio.toFixed(3)}（AIAG 建议 ≤ 0.1），分辨率明显偏粗`);
        maxLevel = 'WARN';
    } else if (result.ratio > 0.1) {
        issues.push(`分辨率 / σ̂ = ${result.ratio.toFixed(3)}（建议 ≤ 0.1），分辨率略粗`);
        if (maxLevel === 'PASS') maxLevel = 'CAUTION';
    }

    if (result.ndc < 5) {
        issues.push(`NDC（区分类别数）≈ ${result.ndc.toFixed(1)}（AIAG MSA 要求 ≥ 5），量具无法有效区分过程变异`);
        maxLevel = 'WARN';
    } else if (result.ndc < 9) {
        issues.push(`NDC ≈ ${result.ndc.toFixed(1)}（建议 ≥ 9），区分能力有限`);
        if (maxLevel === 'PASS') maxLevel = 'CAUTION';
    }

    result.level = maxLevel;
    result.messages = issues;
    return result;
}

// --- 获取评价 ---
// 采用 AIAG SPC 第二版 / IATF 16949 / ISO 22514 五级分级标准
// 等级 1 (特优)  : Cpk ≥ 1.67  → 过程能力充裕，可考虑放宽检验
// 等级 2 (优秀)  : 1.33 ≤ Cpk < 1.67 → 达标，持续维持
// 等级 3 (需改进): 1.00 ≤ Cpk < 1.33 → 勉强接受，须持续监控并推进改善
// 等级 4 (不合格): 0.67 ≤ Cpk < 1.00 → 过程能力不足，须立即改善
// 等级 5 (严重)  : Cpk < 0.67  → 过程失控，产品大量不合格，须紧急处理
function getEvaluation(value) {
    if (typeof value !== 'number' || !isFinite(value)) return 'N/A';
    if (value >= 1.67) return '特优 (≥1.67)';
    if (value >= 1.33) return '优秀 (1.33~1.67)';
    if (value >= 1.00) return '需改进 (1.00~1.33)';
    if (value >= 0.67) return '不合格 (0.67~1.00)';
    return '严重不合格 (<0.67)';
}

// --- 西格玛规则检查 ---
/**
* 检查控制图数据是否违反常见的西格玛判异规则 (基于 I 图或 Xbar 图)
* @param {number[]} data - 数据点数组 (个体值或子组均值)
* @param {number} centerLine - 中心线值
* @param {number} sigma - 过程标准差估计值
* @returns {{violations: object, descriptions: object}} 包含违规点索引和规则描述的对象
*/
function checkControlChartRules(data, centerLine, sigma) {
   const violations = {};
   const n = data.length;
   const sigma1 = sigma;
   const sigma2 = 2 * sigma;
   const sigma3 = 3 * sigma;
   // 基于 Western Electric Rules (WECO) 或 Nelson Rules 的常见规则
   const ruleDescriptions = {
       1: "1点超出±3σ控制限 (A区外)",
       2: "连续9点落在中心线同一侧",
       3: "连续6点递增或递减",
       4: "连续14点交互上下波动",
       5: "连续3点中有2点落在±2σ之外 (A区) 同一侧", // 修正：通常要求同一侧
       6: "连续5点中有4点落在±1σ之外 (B区) 同一侧", // 修正：通常要求同一侧
       7: "连续15点落在±1σ之内 (C区)",
       8: "连续8点落在中心线两侧，但没有点在±1σ内 (C区)" // 这条规则较少用，且较难精确定义，此处为简化版
   };

   if (n === 0 || !isFinite(centerLine) || !isFinite(sigma) || sigma <= 0) {
        return { violations: {}, descriptions: ruleDescriptions };
   }

    const ucl3Sigma = centerLine + sigma3;
    const lcl3Sigma = centerLine - sigma3;
    const ucl2Sigma = centerLine + sigma2;
    const lcl2Sigma = centerLine - sigma2;
    const ucl1Sigma = centerLine + sigma1;
    const lcl1Sigma = centerLine - sigma1;

   // Rule 1: 1 point beyond Zone A
   const rule1_indices = data.reduce((acc, val, idx) => { if (val > ucl3Sigma || val < lcl3Sigma) acc.push(idx); return acc; }, []);
   if (rule1_indices.length) violations[1] = rule1_indices;

   // Rule 2: 9 points in a row on same side of CL
   if (n >= 9) { const rule2_indices = new Set(); for (let i = 0; i <= n - 9; i++) { const subset = data.slice(i, i + 9); const above = subset.every(val => val > centerLine); const below = subset.every(val => val < centerLine); if (above || below) { for (let j = 0; j < 9; j++) rule2_indices.add(i + j); } } if (rule2_indices.size) violations[2] = Array.from(rule2_indices).sort((a, b) => a - b); }

   // Rule 3: 6 points in a row, all increasing or all decreasing
   if (n >= 6) { const rule3_indices = new Set(); for (let i = 0; i <= n - 6; i++) { const subset = data.slice(i, i + 6); let increasing = true; let decreasing = true; for (let j = 0; j < 5; j++) { if (subset[j+1] <= subset[j]) increasing = false; if (subset[j+1] >= subset[j]) decreasing = false; if (!increasing && !decreasing) break;} if (increasing || decreasing) { for (let j = 0; j < 6; j++) rule3_indices.add(i + j); } } if (rule3_indices.size) violations[3] = Array.from(rule3_indices).sort((a, b) => a - b); }

   // Rule 4: 14 points in a row, alternating up and down
   if (n >= 14) { const rule4_indices = new Set(); for (let i = 0; i <= n - 14; i++) { const subset = data.slice(i, i + 14); let alternating = true; let lastDiffSign = 0; for (let j = 0; j < 13; j++) { const diff = subset[j+1] - subset[j]; const currentSign = Math.sign(diff); if (currentSign === 0 || (lastDiffSign !== 0 && currentSign === lastDiffSign)) { alternating = false; break; } if (currentSign !== 0) lastDiffSign = currentSign; } if (alternating) { for (let j = 0; j < 14; j++) rule4_indices.add(i + j); } } if (rule4_indices.size) violations[4] = Array.from(rule4_indices).sort((a, b) => a - b); }

   // Rule 5: 2 out of 3 points in Zone A or beyond (on same side)
   if (n >= 3) { const rule5_indices = new Set(); for (let i = 0; i <= n - 3; i++) { const subset = data.slice(i, i + 3); const aboveCount = subset.filter(val => val > ucl2Sigma).length; const belowCount = subset.filter(val => val < lcl2Sigma).length; if (aboveCount >= 2 || belowCount >= 2) { for (let j = 0; j < 3; j++) rule5_indices.add(i + j); } } if (rule5_indices.size) violations[5] = Array.from(rule5_indices).sort((a, b) => a - b); }

   // Rule 6: 4 out of 5 points in Zone B or beyond (on same side)
   if (n >= 5) { const rule6_indices = new Set(); for (let i = 0; i <= n - 5; i++) { const subset = data.slice(i, i + 5); const aboveCount = subset.filter(val => val > ucl1Sigma).length; const belowCount = subset.filter(val => val < lcl1Sigma).length; if (aboveCount >= 4 || belowCount >= 4) { for (let j = 0; j < 5; j++) rule6_indices.add(i + j); } } if (rule6_indices.size) violations[6] = Array.from(rule6_indices).sort((a, b) => a - b); }

   // Rule 7: 15 points in a row in Zone C
   if (n >= 15) { const rule7_indices = new Set(); for (let i = 0; i <= n - 15; i++) { if (data.slice(i, i + 15).every(val => val < ucl1Sigma && val > lcl1Sigma)) { for (let j = 0; j < 15; j++) rule7_indices.add(i + j); } } if (rule7_indices.size) violations[7] = Array.from(rule7_indices).sort((a, b) => a - b); }

   // Rule 8: 8 points in a row beyond Zone C (no points within +/- 1 sigma)
   if (n >= 8) { const rule8_indices = new Set(); for (let i = 0; i <= n - 8; i++) { if (data.slice(i, i + 8).every(val => val > ucl1Sigma || val < lcl1Sigma)) { for (let j = 0; j < 8; j++) rule8_indices.add(i + j); } } if (rule8_indices.size) violations[8] = Array.from(rule8_indices).sort((a, b) => a - b); }

   return { violations: violations, descriptions: ruleDescriptions };
}

// --- MSA 横幅渲染 ---
/**
 * 将 checkMeasurementResolution 的结果渲染到页面的 #msa-banner 元素。
 * 三级颜色：红色警告(WARN) / 黄色提示(CAUTION) / 绿色通过(PASS)
 * @param {string} bannerId   - HTML 元素 id，默认 'msa-banner'
 * @param {object} msaResult  - checkMeasurementResolution 返回对象
 */
function renderMsaBanner(bannerId, msaResult) {
    const banner = document.getElementById(bannerId);
    if (!banner) return;

    // 重置样式
    banner.classList.remove('msa-warn', 'msa-caution', 'msa-pass');
    banner.style.display = 'none';

    if (!msaResult) return;

    const titleEl = document.getElementById(bannerId + '-title');
    const listEl  = document.getElementById(bannerId + '-list');
    const metaEl  = document.getElementById(bannerId + '-meta');

    const levelMap = {
        WARN:    { cls: 'msa-warn',    icon: '⚠️', label: '量具分辨率不足！4—SPC 分析结论可信度降低' },
        CAUTION: { cls: 'msa-caution', icon: '🔶', label: '量具分辨率略粗—SPC 结论需谨慎解读' },
        PASS:    { cls: 'msa-pass',    icon: '✅', label: '量具分辨率通过—SPC 分析结论可信' },
    };
    const info = levelMap[msaResult.level] || levelMap.PASS;

    banner.classList.add(info.cls);

    if (titleEl) titleEl.textContent = `${info.icon} MSA 分辨率检查：${info.label}`;

    if (listEl) {
        listEl.innerHTML = '';
        if (msaResult.messages && msaResult.messages.length > 0) {
            msaResult.messages.forEach(msg => {
                const li = document.createElement('li');
                li.textContent = msg;
                listEl.appendChild(li);
            });
        } else {
            const li = document.createElement('li');
            li.textContent = `分辨率 ${msaResult.resolution}、NDC ≈ ${msaResult.ndc.toFixed(1)}、唯一值 ${msaResult.nDistinct} 个—全部指标均在建议范围内。`;
            listEl.appendChild(li);
        }
    }

    if (metaEl) {
        metaEl.textContent = `参数：分辨率=${msaResult.resolution}, 分辨率/σ̂=${msaResult.ratio.toFixed(3)}, NDC≈${msaResult.ndc.toFixed(1)}, 唯一值=${msaResult.nDistinct}个 | 标准: AIAG MSA 第4版`;
    }

    banner.style.display = 'block';
}

// --- 错误显示 ---
function displayError(message, containerId = 'error-container') {
   const errorContainer = document.getElementById(containerId);
   if (errorContainer) {
       errorContainer.textContent = message;
       errorContainer.classList.remove('hidden');
       // Hide content sections on error
       document.querySelectorAll('.container-section').forEach(el => el.style.display = 'none');
   } else {
       alert("发生错误: " + message); // Fallback
   }
}

// --- 日期时间格式化 ---
const getCurrentTimestamp = () => {
    const now = new Date();
    const YYYY = now.getFullYear();
    const MM = String(now.getMonth() + 1).padStart(2, '0');
    const DD = String(now.getDate()).padStart(2, '0');
    const HH = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `${YYYY}-${MM}-${DD} ${HH}:${mm}:${ss}`;
};

// --- PDF和Excel导出功能 ---

/**
 * 将ECharts图表转换为图片
 * @param {Object} chart - ECharts实例
 * @param {number} [pixelRatio=2] - 像素比率，用于提高图片清晰度
 * @returns {Promise<string>} 返回base64格式的图片数据
 */
async function chartToImage(chart, pixelRatio = 2) {
    return new Promise((resolve) => {
        const imgData = chart.getDataURL({
            type: 'png',
            pixelRatio: pixelRatio,
            backgroundColor: '#fff'
        });
        resolve(imgData);
    });
}

/**
 * 根据图表类型获取图表配置
 */
function getChartConfigs(chartType, charts) {
    const configs = {
        'imr': [
            { chart: charts.normality, title: '正态性检验', height: 60 },
            { chart: charts.individual, title: 'I 控制图 (个体值)', height: 60 },
            { chart: charts.movingRange, title: 'MR 控制图 (移动极差)', height: 60 }
        ],
        'xr': [
            { chart: charts.normality, title: '正态性检验', height: 60 },
            { chart: charts.xbar, title: 'Xbar 控制图 (均值)', height: 60 },
            { chart: charts.r, title: 'R 控制图 (极差)', height: 60 }
        ],
        'xs': [
            { chart: charts.normality, title: '正态性检验', height: 60 },
            { chart: charts.xbar, title: 'Xbar 控制图 (均值)', height: 60 },
            { chart: charts.s, title: 'S 控制图 (标准差)', height: 60 }
        ]
    };
    
    return configs[chartType] || [];
}

/**
 * 生成PDF报告
 * @param {Object} config - PDF配置对象
 * @param {string} config.title - 报告标题
 * @param {string} config.reportText - 报告文本内容
 * @param {Object} config.charts - 包含各个图表实例的对象
 * @param {string} config.chartType - 图表类型 ('imr', 'xr', 'xs')
 */
async function generatePDFReport(config) {
    try {
        const { title, reportText, charts, chartType } = config;
        
        // 创建一个新窗口用于打印
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            throw new Error('无法打开打印窗口，请检查浏览器弹出窗口设置');
        }
        
        // 构建打印页面的HTML内容
        const printContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        @media print {
            @page {
                size: A4;
                margin: 15mm;
            }
            body {
                margin: 0;
                padding: 0;
            }
            .page-break {
                page-break-after: always;
            }
            .no-print {
                display: none !important;
            }
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Microsoft YaHei', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 210mm;
            margin: 0 auto;
            padding: 20px;
            background-color: white;
        }
        
        h1 {
            text-align: center;
            font-size: 24px;
            margin-bottom: 10px;
            color: #1a202c;
        }
        
        h2 {
            font-size: 18px;
            margin-top: 20px;
            margin-bottom: 10px;
            color: #2d3748;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 5px;
        }
        
        h3 {
            font-size: 16px;
            margin-top: 15px;
            margin-bottom: 8px;
            color: #4a5568;
        }
        
        .timestamp {
            text-align: center;
            color: #718096;
            font-size: 12px;
            margin-bottom: 20px;
        }
        
        .section {
            margin-bottom: 20px;
        }
        
        .stats-table {
            width: 100%;
            border-collapse: collapse;
            margin: 10px 0;
        }
        
        .stats-table td {
            padding: 8px;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .stats-table td:first-child {
            font-weight: 500;
            color: #4a5568;
            width: 40%;
        }
        
        ul {
            margin: 10px 0;
            padding-left: 25px;
        }
        
        li {
            margin-bottom: 5px;
        }
        
        .chart-container {
            margin: 15px 0;
            text-align: center;
            break-inside: avoid;
        }
        
        .chart-title {
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 8px;
            color: #2d3748;
        }
        
        .chart-image {
            max-width: 100%;
            height: auto;
            max-height: 200mm;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
        }
        
        .charts-grid {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }
        
        .info-box {
            background-color: #f7fafc;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
            padding: 15px;
            margin: 10px 0;
        }
        
        .warning-box {
            background-color: #fffaf0;
            border: 1px solid #feb2b2;
            border-radius: 4px;
            padding: 15px;
            margin: 10px 0;
            color: #c53030;
        }
        
        .success-box {
            background-color: #f0fff4;
            border: 1px solid #9ae6b4;
            border-radius: 4px;
            padding: 15px;
            margin: 10px 0;
            color: #22543d;
        }
        
        strong {
            color: #2d3748;
        }
        
        .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 20px;
            background-color: #4299e1;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            z-index: 1000;
        }
        
        .print-button:hover {
            background-color: #3182ce;
        }
        
        @media screen {
            body {
                background-color: #f8f9fa;
            }
            .page-content {
                background-color: white;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                border-radius: 8px;
                padding: 40px;
                margin: 20px auto;
            }
        }
        
        @media print {
            .chart-image {
                max-height: 180mm;
            }
        }
    </style>
</head>
<body>
    <button class="print-button no-print" onclick="window.print()">打印/保存为PDF</button>
    <div class="page-content">
        <h1>${title}</h1>
        <p class="timestamp">生成时间: ${getCurrentTimestamp()}</p>
        
        <div id="report-content"></div>
        
        <div class="page-break"></div>
        
        <h2>控制图分析</h2>
        <div id="charts-content" class="charts-grid"></div>
    </div>
    
    <script>
        // 处理报告文本内容
        const reportContent = document.getElementById('report-content');
        const reportText = \`${reportText.replace(/`/g, '\\`')}\`;
        const lines = reportText.split('\\n');
        
        let currentSection = document.createElement('div');
        currentSection.className = 'section';
        
        lines.forEach(line => {
            if (!line.trim()) return;
            
            if (line.startsWith('# ')) {
                // 主标题已经在上面处理了，跳过
                return;
            } else if (line.startsWith('## ')) {
                // 二级标题
                if (currentSection.childNodes.length > 0) {
                    reportContent.appendChild(currentSection);
                    currentSection = document.createElement('div');
                    currentSection.className = 'section';
                }
                const h2 = document.createElement('h2');
                h2.textContent = line.replace(/^##\\s*/, '');
                currentSection.appendChild(h2);
            } else if (line.startsWith('### ')) {
                // 三级标题
                const h3 = document.createElement('h3');
                h3.textContent = line.replace(/^###\\s*/, '');
                currentSection.appendChild(h3);
            } else if (line.match(/^\\s*-\\s+/)) {
                // 列表项
                const ul = currentSection.lastElementChild?.tagName === 'UL' 
                    ? currentSection.lastElementChild 
                    : document.createElement('ul');
                if (ul.parentNode !== currentSection) {
                    currentSection.appendChild(ul);
                }
                const li = document.createElement('li');
                li.textContent = line.replace(/^\\s*-\\s+/, '');
                ul.appendChild(li);
            } else {
                // 普通段落
                const p = document.createElement('p');
                // 处理加粗文本
                const formattedText = line.replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>');
                p.innerHTML = formattedText;
                currentSection.appendChild(p);
            }
        });
        
        if (currentSection.childNodes.length > 0) {
            reportContent.appendChild(currentSection);
        }
        
        // 自动触发打印
        window.onload = function() {
            setTimeout(() => {
                window.print();
            }, 1000);
        };
    </script>
</body>
</html>
        `;
        
        // 写入内容到新窗口
        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // 等待图表渲染
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // 添加图表到打印页面
        const chartsContainer = printWindow.document.getElementById('charts-content');
        const chartConfigs = getChartConfigs(chartType, charts);
        
        // 将所有图表添加到同一个容器中，不添加分页符
        for (const chartConfig of chartConfigs) {
            if (chartConfig.chart) {
                try {
                    const imgData = await chartToImage(chartConfig.chart, 3); // 高分辨率
                    
                    const chartDiv = printWindow.document.createElement('div');
                    chartDiv.className = 'chart-container';
                    
                    const chartTitle = printWindow.document.createElement('div');
                    chartTitle.className = 'chart-title';
                    chartTitle.textContent = chartConfig.title;
                    chartDiv.appendChild(chartTitle);
                    
                    const chartImg = printWindow.document.createElement('img');
                    chartImg.className = 'chart-image';
                    chartImg.src = imgData;
                    chartDiv.appendChild(chartImg);
                    
                    chartsContainer.appendChild(chartDiv);
                } catch (error) {
                    console.error(`无法添加图表 ${chartConfig.title}:`, error);
                }
            }
        }
        
        // 提示用户
        const filename = `SPC_${chartType.toUpperCase()}_Report_${new Date().getTime()}.pdf`;
        
        // 在原窗口显示提示
        const tipDiv = document.createElement('div');
        tipDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: #4299e1;
            color: white;
            padding: 20px 40px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 10000;
            font-size: 16px;
        `;
        tipDiv.innerHTML = `
            <div style="text-align: center;">
                <p style="margin: 0 0 10px 0;">已打开打印预览窗口</p>
                <p style="margin: 0; font-size: 14px;">请在打印对话框中选择"另存为PDF"</p>
                <p style="margin: 10px 0 0 0; font-size: 12px; opacity: 0.9;">建议文件名: ${filename}</p>
            </div>
        `;
        document.body.appendChild(tipDiv);
        
        // 5秒后自动移除提示
        setTimeout(() => {
            if (tipDiv.parentNode) {
                tipDiv.parentNode.removeChild(tipDiv);
            }
        }, 5000);
        
        return { success: true, filename, message: '请在打印对话框中选择"另存为PDF"' };
    } catch (error) {
        console.error('生成PDF时出错:', error);
        return { success: false, error: error.message };
    }
}

/**
 * 导出控制图数据到Excel
 * @param {Object} config - 导出配置
 * @param {string} config.chartType - 图表类型 ('imr', 'xr', 'xs')
 * @param {Object} config.data - 包含各种数据的对象
 */
function exportToExcel(config) {
    try {
        // 检查SheetJS是否已加载
        if (typeof XLSX === 'undefined') {
            throw new Error('SheetJS库未加载。请确保已引入SheetJS库。');
        }

        const { chartType, data } = config;
        const wb = XLSX.utils.book_new();
        
        // 根据图表类型创建不同的工作表
        if (chartType === 'imr') {
            createIMRSheets(wb, data);
        } else if (chartType === 'xr') {
            createXRSheets(wb, data);
        } else if (chartType === 'xs') {
            createXSSheets(wb, data);
        }
        
        // 添加统计信息工作表
        createStatsSheet(wb, data, chartType);
        
        // 保存文件
        const filename = `SPC_${chartType.toUpperCase()}_Data_${new Date().getTime()}.xlsx`;
        XLSX.writeFile(wb, filename);
        
        return { success: true, filename };
    } catch (error) {
        console.error('导出Excel时出错:', error);
        return { success: false, error: error.message };
    }
}

/**
 * 创建I-MR图表的Excel工作表
 */
function createIMRSheets(wb, data) {
    // 个体值数据表
    const iData = data.individualValues.map((value, index) => ({
        '序号': index + 1,
        '个体值': value,
        'UCL': data.iUCL,
        'CL': data.iCL,
        'LCL': data.iLCL,
        '是否违规': data.iViolations?.includes(index) ? '是' : '否'
    }));
    const iSheet = XLSX.utils.json_to_sheet(iData);
    XLSX.utils.book_append_sheet(wb, iSheet, 'I控制图数据');
    
    // 移动极差数据表
    const mrData = data.movingRanges.map((value, index) => ({
        '序号': index + 1,
        '移动极差': value,
        'UCL': data.mrUCL,
        'CL': data.mrCL,
        'LCL': data.mrLCL,
        '是否违规': data.mrViolations?.includes(index) ? '是' : '否'
    }));
    const mrSheet = XLSX.utils.json_to_sheet(mrData);
    XLSX.utils.book_append_sheet(wb, mrSheet, 'MR控制图数据');
}

/**
 * 创建Xbar-R图表的Excel工作表
 */
function createXRSheets(wb, data) {
    // Xbar数据表
    const xbarData = data.xbarValues.map((value, index) => ({
        '子组': index + 1,
        'Xbar值': value,
        'UCL': data.xUCL,
        'CL': data.xCL,
        'LCL': data.xLCL,
        '是否违规': data.xViolations?.includes(index) ? '是' : '否'
    }));
    const xbarSheet = XLSX.utils.json_to_sheet(xbarData);
    XLSX.utils.book_append_sheet(wb, xbarSheet, 'Xbar控制图数据');
    
    // R数据表
    const rData = data.rValues.map((value, index) => ({
        '子组': index + 1,
        'R值': value,
        'UCL': data.rUCL,
        'CL': data.rCL,
        'LCL': data.rLCL,
        '是否违规': data.rViolations?.includes(index) ? '是' : '否'
    }));
    const rSheet = XLSX.utils.json_to_sheet(rData);
    XLSX.utils.book_append_sheet(wb, rSheet, 'R控制图数据');
    
    // 原始数据表
    if (data.rawData) {
        const rawDataFormatted = [];
        data.rawData.forEach((subgroup, i) => {
            subgroup.forEach((value, j) => {
                rawDataFormatted.push({
                    '子组': i + 1,
                    '样本': j + 1,
                    '值': value
                });
            });
        });
        const rawSheet = XLSX.utils.json_to_sheet(rawDataFormatted);
        XLSX.utils.book_append_sheet(wb, rawSheet, '原始数据');
    }
}

/**
 * 创建Xbar-S图表的Excel工作表
 */
function createXSSheets(wb, data) {
    // Xbar数据表
    const xbarData = data.xbarValues.map((value, index) => ({
        '子组': index + 1,
        'Xbar值': value,
        'UCL': data.xUCL,
        'CL': data.xCL,
        'LCL': data.xLCL,
        '是否违规': data.xViolations?.includes(index) ? '是' : '否'
    }));
    const xbarSheet = XLSX.utils.json_to_sheet(xbarData);
    XLSX.utils.book_append_sheet(wb, xbarSheet, 'Xbar控制图数据');
    
    // S数据表
    const sData = data.sValues.map((value, index) => ({
        '子组': index + 1,
        'S值': value,
        'UCL': data.sUCL,
        'CL': data.sCL,
        'LCL': data.sLCL,
        '是否违规': data.sViolations?.includes(index) ? '是' : '否'
    }));
    const sSheet = XLSX.utils.json_to_sheet(sData);
    XLSX.utils.book_append_sheet(wb, sSheet, 'S控制图数据');
    
    // 原始数据表
    if (data.rawData) {
        const rawDataFormatted = [];
        data.rawData.forEach((subgroup, i) => {
            subgroup.forEach((value, j) => {
                rawDataFormatted.push({
                    '子组': i + 1,
                    '样本': j + 1,
                    '值': value
                });
            });
        });
        const rawSheet = XLSX.utils.json_to_sheet(rawDataFormatted);
        XLSX.utils.book_append_sheet(wb, rawSheet, '原始数据');
    }
}

/**
 * 创建统计信息工作表
 */
function createStatsSheet(wb, data, chartType) {
    const statsData = [];
    
    // 基本统计信息
    statsData.push({ '指标': '数据点数', '值': data.totalPoints || 'N/A' });
    statsData.push({ '指标': '均值', '值': data.mean || 'N/A' });
    statsData.push({ '指标': '标准差', '值': data.stdDev || 'N/A' });
    
    if (data.USL !== null) statsData.push({ '指标': 'USL', '值': data.USL });
    if (data.LSL !== null) statsData.push({ '指标': 'LSL', '值': data.LSL });
    
    // 过程能力指标
    if (data.Cp !== undefined) statsData.push({ '指标': 'Cp', '值': data.Cp });
    if (data.Cpk !== undefined) statsData.push({ '指标': 'Cpk', '值': data.Cpk });
    if (data.Pp !== undefined) statsData.push({ '指标': 'Pp', '值': data.Pp });
    if (data.Ppk !== undefined) statsData.push({ '指标': 'Ppk', '值': data.Ppk });
    
    // 正态性检验
    if (data.skewness !== undefined) statsData.push({ '指标': '偏度', '值': data.skewness });
    if (data.kurtosis !== undefined) statsData.push({ '指标': '峰度', '值': data.kurtosis });
    
    const statsSheet = XLSX.utils.json_to_sheet(statsData);
    XLSX.utils.book_append_sheet(wb, statsSheet, '统计信息');
}

// --- 页脚创建函数 ---
/**
 * 创建统一的页脚元素
 * @param {Object} options - 配置选项
 * @param {string} [options.department='库卡质量'] - 技术支持部门
 * @param {string} [options.supportPerson='Joey.you'] - 技术支持人员
 * @param {string} [options.email='joey.you@kuka.com'] - 邮箱地址
 * @returns {HTMLElement} 页脚元素
 */
function createFooter(options = {}) {
    const config = {
        department: '库卡质量',
        supportPerson: 'Joey.you',
        email: 'joey.you@kuka.com',
        ...options
    };

    // 创建页脚容器
    const footer = document.createElement('footer');
    footer.style.cssText = `
        margin-top: auto;
        padding: 30px 20px;
        background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        border-top: 3px solid #e67e22;
        text-align: center;
        font-size: 0.9rem;
        color: #6c757d;
        box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
    `;

    // 创建内容容器
    const contentDiv = document.createElement('div');
    contentDiv.style.cssText = `
        max-width: 1200px;
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 20px;
    `;

    // 创建KUKA logo和公司信息
    const companyInfo = document.createElement('div');
    companyInfo.style.cssText = `
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    companyInfo.innerHTML = `
        <span style="font-size: 1.5rem; color: #e67e22; font-weight: bold;">KUKA</span>
        <span style="color: #495057; font-weight: 500;">| 库卡中国</span>
    `;

    // 创建分隔符
    const separator1 = document.createElement('span');
    separator1.style.cssText = `
        color: #dee2e6;
        font-size: 1.2rem;
        display: none;
    `;
    separator1.textContent = '•';

    // 创建技术支持信息
    const supportInfo = document.createElement('div');
    supportInfo.style.cssText = `
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 15px;
        justify-content: center;
    `;

    // 部门信息
    const deptSpan = document.createElement('span');
    deptSpan.innerHTML = `
        <strong style="color: #495057;">技术支持部门：</strong>
        <span style="color: #e67e22; font-weight: 500;">${config.department}</span>
    `;

    // 人员信息
    const personSpan = document.createElement('span');
    personSpan.innerHTML = `
        <strong style="color: #495057;">技术支持：</strong>
        <span style="color: #495057;">${config.supportPerson}</span>
    `;

    // 邮箱信息（可点击）
    const emailSpan = document.createElement('span');
    emailSpan.innerHTML = `
        <strong style="color: #495057;">邮箱：</strong>
        <a href="mailto:${config.email}" style="color: #e67e22; text-decoration: none; transition: all 0.3s ease;">
            ${config.email}
        </a>
    `;

    // 添加hover效果
    const emailLink = emailSpan.querySelector('a');
    emailLink.addEventListener('mouseenter', function() {
        this.style.textDecoration = 'underline';
        this.style.color = '#d35400';
    });
    emailLink.addEventListener('mouseleave', function() {
        this.style.textDecoration = 'none';
        this.style.color = '#e67e22';
    });

    // 组装支持信息
    supportInfo.appendChild(deptSpan);
    supportInfo.appendChild(personSpan);
    supportInfo.appendChild(emailSpan);

    // 创建版权信息
    const copyrightDiv = document.createElement('div');
    copyrightDiv.style.cssText = `
        width: 100%;
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid #dee2e6;
        color: #adb5bd;
        font-size: 0.85rem;
    `;
    copyrightDiv.innerHTML = `
        © ${new Date().getFullYear()} KUKA Robotics China. All rights reserved. | 
        <span style="color: #6c757d;">SPC质量分析工具 v1.0</span>
    `;

    // 组装所有元素
    contentDiv.appendChild(companyInfo);
    contentDiv.appendChild(separator1);
    contentDiv.appendChild(supportInfo);
    
    footer.appendChild(contentDiv);
    footer.appendChild(copyrightDiv);

    // 响应式设计
    const style = document.createElement('style');
    style.textContent = `
        @media (min-width: 768px) {
            footer span[style*="display: none"] {
                display: inline !important;
            }
        }
        
        @media (max-width: 767px) {
            footer > div:first-child {
                flex-direction: column;
                gap: 15px;
            }
            
            footer .support-info {
                flex-direction: column;
                gap: 10px;
            }
        }
        
        @media print {
            footer {
                display: none !important;
            }
        }
    `;
    document.head.appendChild(style);

    return footer;
}

/**
 * 自动添加页脚到页面
 * @param {Object} options - 配置选项（同 createFooter）
 */
function addFooterToPage(options = {}) {
    // 确保DOM加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => addFooterToPage(options));
        return;
    }

    // 检查是否已存在页脚
    if (document.querySelector('footer')) {
        console.warn('页面已存在页脚元素');
        return;
    }

    // 创建并添加页脚
    const footer = createFooter(options);
    document.body.appendChild(footer);
}

// 如果使用模块化系统，可以在这里导出:
// export { CONTROL_CHART_CONSTANTS, IMR_CONSTANTS, mean, stdDev, ..., createFooter, addFooterToPage };