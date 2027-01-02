// 蓄电池后备时间计算：公式与校验与微信小程序版保持一致。
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BatteryCalc = api;
})(typeof self !== 'undefined' ? self : this, function () {
  function computeBattery(input) {
    const load = Number(input.load), groups = Number(input.groups), ah = Number(input.ah);
    const health = Number(input.health) / 100, factor = Number(input.factor) / 100, target = Number(input.target);
    if (!(load > 0 && groups > 0 && ah > 0 && health > 0 && health <= 1 && factor > 0 && factor <= 1 && target > 0)) {
      return { ok: false, error: '请检查输入，数值必须大于零，百分比不超过100' };
    }
    if (!Number.isInteger(groups)) return { ok: false, error: '并联组数请输入整数' };
    const rated = groups * ah, available = rated * health * factor, runtime = available / load;
    const requiredTotal = load * target / (health * factor), requiredPerGroup = requiredTotal / groups;
    const neededGroups = Math.ceil(load * target / (ah * health * factor));
    const enough = runtime >= target;
    let result = '【电池组配置】\n并联组数：' + groups + ' 组；单组额定容量：' + ah.toFixed(1) + ' Ah\n额定总容量：' + rated.toFixed(1) + ' Ah\n【修正后可用容量】\n电池健康系数：' + (health * 100).toFixed(0) + '%；放电综合修正系数：' + (factor * 100).toFixed(0) + '%\n估算可用容量：' + available.toFixed(1) + ' Ah\n【后备时间】\n直流负载：' + load.toFixed(1) + ' A\n预计后备时间：' + runtime.toFixed(2) + ' 小时（约 ' + (runtime * 60).toFixed(0) + ' 分钟）\n目标后备时间：' + target.toFixed(1) + ' 小时；' + (enough ? '满足目标时间' : '不满足目标时间') + '\n【反向容量计算】\n达到目标时间所需总额定容量：' + requiredTotal.toFixed(1) + ' Ah\n按当前单组容量估算至少需要：' + neededGroups + ' 组并联\n当前组数下每组至少需要：' + requiredPerGroup.toFixed(1) + ' Ah';
    if (groups > 1) result += '\n提示：并联电池组应尽量保持型号、容量、使用年限、连接电缆及充电条件一致，并核查各组电流分配。';
    result += '\n注意：这是基于用户输入修正系数的工程估算，不是厂家放电曲线计算；实际后备时间还受电池温度、放电倍率、终止电压、内阻和电池一致性影响。';
    return { ok: true, rated, available, runtime, requiredTotal, requiredPerGroup, neededGroups, enough, result };
  }
  return { computeBattery };
});
