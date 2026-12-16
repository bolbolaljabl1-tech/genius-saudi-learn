import { describe, expect, it } from 'vitest';
import { buildChampionHtml, calculateChampionPoints, championFilename, championSamples, championQuestionsToBatch, parseChampionBatch, parseChampionStudents, validateChampionQuestion } from '@/lib/knowledge-champions';

describe('Knowledge Champions rules', () => {
  it.each([10, 20, 30, 40])('awards exactly %i base points with no timer', level => {
    expect(calculateChampionPoints(level, 0, 0, true)).toBe(level);
  });
  it('awards a speed bonus only on a correct timed answer', () => {
    expect(calculateChampionPoints(20, 29, 30, true)).toBe(25);
    expect(calculateChampionPoints(20, 29, 30, false)).toBe(0);
    expect(calculateChampionPoints(20, 30, 0, true)).toBe(20);
  });
  it('ships 16 valid sample questions across the four levels and all question kinds', () => {
    const questions = championSamples();
    expect(questions).toHaveLength(16);
    for (const level of [10, 20, 30, 40]) expect(questions.filter(q => q.level === level)).toHaveLength(4);
    expect(new Set(questions.map(q => q.kind))).toEqual(new Set(['choice', 'boolean', 'open']));
    expect(questions.map(validateChampionQuestion)).toEqual(Array(16).fill(null));
    expect(parseChampionBatch(championQuestionsToBatch(questions)).errors).toEqual([]);
  });
  it('preserves the first true/false answer and the explanation during bulk import', () => {
    const { questions, errors } = parseChampionBatch('[30] الشمس تدور حول الأرض | خطأ | صح | شرح: الأرض تدور حول الشمس');
    expect(errors).toEqual([]);
    expect(questions[0]).toMatchObject({ kind: 'boolean', answer: 'خطأ', level: 30, explanation: 'الأرض تدور حول الشمس' });
  });
  it('distributes untagged questions automatically', () => {
    const result = parseChampionBatch('س1 | ج1\nس2 | ج2\nس3 | ج3\nس4 | ج4');
    expect(result.questions.map(q => q.level)).toEqual([10, 20, 30, 40]);
  });
  it('rejects duplicate and missing multiple choice options', () => {
    const q = championSamples()[0];
    expect(validateChampionQuestion({ ...q, distractors: [q.answer, 'أ', 'ب'] })).not.toBeNull();
    expect(validateChampionQuestion({ ...q, distractors: ['أ', '', 'ب'] })).not.toBeNull();
  });
  it('deduplicates initial students while preserving Arabic names', () => {
    expect(parseChampionStudents(' أحمد\nسارة\nأحمد\n\n')).toEqual(['أحمد', 'سارة']);
  });
  it('uses the requested Arabic filename', () => {
    expect(championFilename('مراجعة العلوم')).toBe('أبطال_المعرفة_مراجعة_العلوم.html');
  });
  it('embeds script-safe content without interpreting placeholder-like user text', () => {
    const q = { ...championSamples()[0], prompt: '</script><script>__SCORE__ $&</script>' };
    const html = buildChampionHtml({ title: '__CONFIG__', subject: '', theme: 'girls', students: ['سارة'], questions: [q], instanceId: 'kc-test' });
    expect(html).toContain('"instanceId":"kc-test"');
    expect(html).toContain('\\u003c/script>');
    expect(html).toContain('__SCORE__ $&');
    expect(html).not.toContain('</script><script>__SCORE__');
    expect(html).toContain(`const calculatePoints=${calculateChampionPoints.toString()};`);
  });
  it('gives each generated file an isolated identity', () => {
    const config = { title: 'العلوم', subject: '', theme: 'boys' as const, students: [], questions: championSamples() };
    const id = (html: string) => JSON.parse(html.match(/const CONFIG=(.*);/)?.[1] ?? '{}').instanceId;
    expect(id(buildChampionHtml(config))).not.toBe(id(buildChampionHtml(config)));
  });
});
