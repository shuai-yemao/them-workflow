'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { recover } = require('../skills/workflow-task-execution/scripts/recovery');
const read = file => fs.readFileSync(path.resolve(__dirname, '../skills', file), 'utf8');
const text = read('workflow-acceptance-feedback/SKILL.md');
const packet = JSON.parse(read('workflow-task-execution/references/execution-policy.md')
  .split(String.fromCharCode(96).repeat(3) + 'json')[1].split(String.fromCharCode(96).repeat(3))[0]);
const frozen = packet.input.review;
const rows = text.split(/\r?\n/).filter(line => line.startsWith('{"wf21":'));

test('replaying a closed feedback event must not reopen it', () => {
  const fault = packet.faults.find(([id]) => id === 'T-011');
  // Reproduce the approved negative control before a projection exists.
  const decision = rows.length ? JSON.parse(rows[0]).duplicate : fault[2];
  expect(decision).toBe('keep-closed');
});

test('history survives two migrations, reopening only the affected entry on fresh evidence', () => {
  expect(rows).toHaveLength(1);
  const stage = JSON.parse(rows[0]);
  expect(stage).toMatchObject({
    wf21: 1, stage: 'feedback', source: 'workflow-acceptance-feedback', action: 'feedback',
    ruleVersion: packet.ruleVersion, grantsImplementation: false,
    binding: ['project', 'task', 'version', 'actor', 'inputDigest', 'mode', 'write_set']
  });
  const history = JSON.parse(text.split(/\r?\n/).find(line => line.startsWith('{"feedbackInput":'))).feedbackInput;
  const key = frozen.feedback;
  const result = recover(history);
  expect(result.record.project).toBe(frozen.project);
  expect(result.record.tasks[0]).toMatchObject({
    id: key, state: frozen.feedbackStatus, source: frozen.source, version: frozen.resultVersion,
    authorization: frozen.authorization,
    events: [{ version: 'r0', quote: 'count moved', state: 'failed' },
      { version: 'r1', quote: 'retest passed', state: 'closed' }]
  });
  const replay = recover({ ...history, applied: [result.key] });
  expect(replay.additions).toEqual([]);
  expect(replay.actions[key]).toBe('keep-closed');
  expect(replay.executionAuthorized).toBe(false);
  const challenge = recover({ ...history, applied: [result.key],
    changes: [{ id: key, kind: 'counterevidence' }] });
  expect(challenge.actions).toEqual({ 'FB-1': 'reopen', 'FB-2': 'keep-closed' });
  expect(challenge.affected).toEqual(['FB-1']);
  expect(challenge.record).toEqual(result.record);
  expect(challenge.executionAuthorized).toBe(false);
  expect(recover({ ...history, project: 'other' }).reason).toBe('project-mismatch');
  expect(recover({ ...history, currentDigest: 'changed' }).status).toBe('pause');
});

test('2.1.1 never interprets a prior plan or automatic pass as user acceptance', () => {
  const { projectReview } = require('../skills/workflow-task-execution/scripts/recovery');
  const decision = ruleVersion => projectReview({ ruleVersion, gate: 'H-03' });
  expect(decision('2.1.0').meaning).toBe('plan');
  expect(decision('2.1.1')).toEqual({ meaning: 'human-acceptance', executionAuthorized: false });
  expect(decision('unknown').meaning).toBeNull();
  for (const word of ['H-03 人工验收', '自动全绿仍待人工', '保持开放', '同版人工复验', '同步关闭']) {
    expect(text).toContain(word);
  }
});
test('B3 counterevidence for one acceptance item does not reopen its closed sibling', () => {
  const ids = ['visibility', 'position'].map(id => 'PROJ-A/R03/FB-03/' + id);
  const source = { project: 'PROJ-A', version: '1.1', digest: 'snapshot',
    tasks: ids.map(id => ({ id, state: 'closed' })) };
  const options = { source, project: 'PROJ-A', target: '2.1.1', currentDigest: source.digest };
  expect(recover(options).actions).toEqual({ [ids[0]]: 'keep-closed', [ids[1]]: 'keep-closed' });
  const result = recover({ ...options, changes: [{ id: ids[1], kind: 'counterevidence' }] });
  expect(result.actions).toEqual({ [ids[0]]: 'keep-closed', [ids[1]]: 'reopen' });
  expect(result.executionAuthorized).toBe(false);
});

test('B3 separates plugin candidates from project feedback and keeps item events distinct', () => {
  for (const label of ['产品缺陷', '需求分析缺陷', '工作流缺陷', '能力缺陷', '效率问题']) {
    expect(text.includes(label) ? [] : [label]).toEqual([]);
  }
  expect(text).toMatch(/候选.{0,90}feedback_id/);
  expect(text).toMatch(/验收 ID.{0,70}来源版.{0,15}结果版.{0,15}原始证据标识/);
  expect(text).toMatch(/撤权|撤销授权/);
  expect(text).toMatch(/需求池/);
});

// The executable module owns decisions only. Check the actual host instructions
// separately. These static contracts cannot certify a live bridge or destination.
describe('B5 feedback host contract', () => {
  const api = require('../skills/workflow-acceptance-feedback/references/distribution.cjs');
  const rules = text.replace(/<!--[^]*?-->/g, '').replace(/```[^]*?```/g, '')
    .replace(/[`*]/g, '').replace(/\s+/g, ' ');
  test.each(Object.entries({
    prepare: 'quarantine', preview: 'blocked', decide: 'deny', reconcile: 'unknown'
  }))('%s is a real fail-closed interface named by the host', (name, status) => {
    expect(api[name]({ schemaVersion: 99 })).toMatchObject({ status });
    expect(rules).toContain(name);
    expect(rules).toContain(status);
  });

  const contracts = {
    'trusted host and preview fallback': [
      /固定.{0,25}根.{0,100}references\/distribution\.cjs|references\/distribution\.cjs.{0,80}固定.{0,20}根/,
      /版本.{0,25}摘要/, /漂移.{0,50}预览/, /schemaVersion\s*[:=为]\s*1/,
      /正文.{0,32}(不得|禁止|不能|不提供|不作).{0,25}(控制|授权)/,
    ],
    'event scope and expiry': [
      /无.{0,8}事件.{0,40}(跳过|不触发|不启动)/, /域.{0,50}已验.{0,15}反馈/,
      /工况.{0,40}原因.{0,35}方案.{0,35}反例.{0,35}验证.{0,35}边界/,
      /非同步.{0,25}私有|私有.{0,25}非同步/, /安全存储.{0,50}预览/,
      /(到期|过期).{0,40}停.{0,15}读写/, /模板.{0,60}采纳.{0,60}(分发|外发).{0,40}(分别|独立|单独|互不)/,
    ],
    'reuse existing source refresh and protect originals': [
      /rcp-template\.md.{0,80}18/, /同步授权.{0,60}(远端|远程)/,
      /锁内.{0,80}HEAD/, /干净.{0,30}快进/, /分叉.{0,70}基线.{0,18}本地.{0,18}远端/,
      /刷新.{0,65}(失效|冻结)/,
    ],
    'intent before dispatch and uncertain outcome': [
      /逐目标|每个目标|按目标/, /eligible.{0,40}(仅|建议|不授权)/,
      /意图.{0,70}(复核|再核|重新核|重核)/, /超时.{0,60}(未知|unknown)/,
      /独立.{0,12}(读回|回读)/, /接管.{0,50}停写/, /交还.{0,40}(重核|复核)/,
    ],
    'live endpoint and distinct transport shapes': [
      /启动命令/, /扩展版本|扩展.{0,8}版本/, /构建.{0,20}摘要/, /tools\/list/,
      /(派发前|发送前|发前).{0,60}(重核|复核|再核)/,
      /list_platforms/, /check_auth/, /sync_article.{0,60}(单个|一个|单平台|单元素)/,
      /index\.(js|ts).{0,90}platforms.{0,30}title.{0,25}markdown/,
      /server\.ts.{0,90}platforms.{0,30}title.{0,25}content.{0,15}HTML/i,
      /draftOnly/, /草稿箱.{0,45}公开页/,
    ],
    'privacy veto before bridge access': [
      /cover.{0,24}(缺省|省略|不传)/, /data URI/i, /重定向/, /(禁止|不得|不)自动抓图/,
      /回填.{0,65}(重.{0,6}预览|再预览)/, /失败缓存/, /保留期/, /可见范围/, /清除/,
      /日志.{0,25}(不得|禁止|不记|不写).{0,40}标题/, /标题日志.{0,45}(禁|停|拒绝|不得).{0,12}桥接/,
    ],
    'isolated import and explicit production veto': [
      /preview_note.{0,40}摘要/, /隔离.{0,50}import_note/,
      /(禁止|不得|严禁).{0,30}import_note.{0,30}正式根|正式根.{0,20}(禁止|不得|严禁).{0,25}import_note/,
      /隔离.{0,35}受控交付/, /完整写集/, /实际字节/, /资源名.{0,40}(误伤|替换)/,
    ],
    'physical destination and index commit order': [
      /父目录/, /Unicode/i, /保留名/, /未跟踪.{0,15}忽略/, /重解析点/, /硬链接/,
      /排他创建/, /孤立.{0,25}冲突/, /共享索引.{0,65}摘要.{0,35}增量/,
      /仓库.{0,20}共享索引.{0,28}排序/, /最后更新.{0,6}索引|索引最后更新/,
      /中断.{0,40}(阻止|禁止|暂停|停).{0,40}推送/, /后像.{0,15}未漂移/,
    ],
  };
  test.each(Object.entries(contracts))('%s', (_label, requirements) => {
    expect(requirements.filter(pattern => !pattern.test(rules)).map(String)).toEqual([]);
  });
});

test('B5 host can locate nested input examples without inheriting test authority', () => {
  const host = text.replace(/<!--[^]*?-->/g, '').replace(/[`*]/g, '');
  const requirements = [
    /tests\/workflow-wf21-distribution\.test\.js/, /preparation\b/, /previewCase\b/,
    /decision\b/, /reconciliation\b/, /retryDecision\b/,
    /(禁止|不得|严禁).{0,16}(复制|沿用|复用|照搬).{0,25}(测试|示例).{0,18}(许可|授权)/,
    /(绑定|重建|重取).{0,24}(当前|当次|本次).{0,15}证据/,
    /identity-v1/, /(power-notes|NotePackage).{0,65}\.txt/i, /UTF-?8.{0,30}base64/i,
    /(其他|其余|其他目标|其余目标).{0,20}(资源|附件|resources).{0,12}(空|禁止|不支持|\[\])/,
  ];
  expect(requirements.filter(pattern => !pattern.test(host)).map(String)).toEqual([]);
});

test('B5 host verifies attempt timing, category prefix, taxonomy and live package limits', () => {
  const host = text.replace(/<!--[^]*?-->/g, '').replace(/[`*]/g, '');
  const requirements = [
    /receipt\.startedAt/, /startedAt.{0,60}observedAt.{0,30}now/,
    /(?:target\.)?path\[0\]\s*(?:===|==|等于|必须等于|须等于|应等于)\s*(?:target\.)?category/,
    /taxonomy|分类树/i, /maxMarkdownBytes/, /maxAssetBytes/, /maxAssetsPerNote/,
    /(?:当前|实际|动态|运行时|目标端).{0,45}(?:限额|上限|配置).{0,65}max(?:MarkdownBytes|AssetBytes|AssetsPerNote)/,
  ];
  expect(requirements.filter(pattern => !pattern.test(host)).map(String)).toEqual([]);
});
