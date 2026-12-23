// Installed inside createSchema. The strict operation union is still the authority.
export function cleanTurnOperations(input, operation, warn) {
  if (!Array.isArray(input) || input.length > 100) return input;
  const keep = [], rejected = [];
  for (const [i, raw] of input.entries()) {
    let item = raw;
    if (item && typeof item === 'object' && !Array.isArray(item) && Object.hasOwn(item, 'type')) {
      const {type, ...rest} = item;
      if (Object.hasOwn(rest, '类型') && rest.类型 !== type) {
        rejected.push([i + 1, '操作类型冲突']);
        continue;
      }
      item = {...rest, 类型: type};
    }
    const parsed = operation.safeParse(item);
    if (parsed.success) keep.push(parsed.data);
    else rejected.push([i + 1, '类型、编号或字段不合规']);
  }
  if (rejected.length) warn(rejected);
  return keep;
}

// Use one set of settlement instructions for inline and independent updates.
export const jumpAudit = [
  '逐日核对本轮已经发生的具体结果，包括已证实的场外事件。先从本局提取事实，再匹配可按事实核对的编号。不要只更新抵达时刻、地点和人物离场。',
  '每个编号独立核对主体、场所、核心结果和前置条件。标题所指的核心结果必须有本局依据；参考资料本身不能作证。同日同类事件不可连带确认。一所学校上课不能证明其他学校的课程，学期结束不能证明某人转学，案件出现不能证明救援或结案。计划、传闻、仅提及人物、部分发生或缺前提均保留未定。',
  '在原有 Analysis 一行摘要中按日期写“完整编号=本轮已证实的具体结果”，逐项写明谁做了什么，不能只列编号。无证据允许零项，严禁按日期批量完成。对照本轮全部回顾复查有无遗漏。',
  '只把有对应事实且满足条件的编号各提交一次 {"类型":"完成","事件":"完整编号"}，先列事件操作，再合并人物操作。对象用中文键“类型”，离场用 {"类型":"离场","姓名":"人物固定键"}。/本轮操作 全部合并为一次 replace，避免离场覆盖事件。'
].join('');
