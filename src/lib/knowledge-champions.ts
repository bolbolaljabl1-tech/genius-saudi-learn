import template from '@/templates/knowledge-champions.html?raw';

export type ChampionTheme = 'boys' | 'girls' | 'neutral';
export type ChampionKind = 'choice' | 'boolean' | 'open';
export type ChampionLevel = 10 | 20 | 30 | 40;
export interface ChampionQuestion {
  id: string;
  kind: ChampionKind;
  prompt: string;
  answer: string;
  distractors: string[];
  level: ChampionLevel;
  explanation: string;
}
export interface ChampionConfig {
  title: string;
  subject: string;
  theme: ChampionTheme;
  students: string[];
  questions: ChampionQuestion[];
  instanceId?: string;
}
export const LEVELS = [10, 20, 30, 40] as const;
export const LEVEL_NAMES = ['بسيط', 'متوسط', 'تحدي', 'التحدي المتقدم'];
export function newChampionQuestion(kind: ChampionKind = 'choice'): ChampionQuestion {
  return { id: crypto.randomUUID(), kind, prompt: '', answer: kind === 'boolean' ? 'صح' : '', distractors: ['', '', ''], level: 10, explanation: '' };
}
export function validateChampionQuestion(q: ChampionQuestion): string | null {
  if (!q.prompt.trim()) return 'نص السؤال مطلوب.';
  if (!LEVELS.includes(q.level)) return 'اختر مستوى صالحًا.';
  if (!q.answer.trim()) return 'الإجابة الصحيحة أو النموذجية مطلوبة.';
  if (q.kind === 'boolean' && !['صح', 'خطأ'].includes(q.answer)) return 'اختر صح أو خطأ.';
  if (q.kind === 'choice') {
    const options = [q.answer, ...q.distractors].map(v => v.trim());
    if (q.distractors.length !== 3 || options.some(v => !v)) return 'أكمل الخيارات الأربعة.';
    if (new Set(options).size !== 4) return 'يجب أن تكون الخيارات الأربعة مختلفة.';
  }
  return null;
}
// Deliberately standalone: this exact tested function is embedded into offline files.
export function calculateChampionPoints(level: number, remaining: number, duration: number, correct: boolean) {
  if (!correct) return 0;
  return level + (duration > 0 ? Math.floor(Math.max(0, Math.min(remaining, duration)) / 5) : 0);
}
export function parseChampionStudents(text: string) {
  return [...new Set(text.split(/\r?\n/).map(v => v.trim().slice(0, 80)).filter(Boolean))];
}
export function parseChampionBatch(text: string): { questions: ChampionQuestion[]; errors: string[] } {
  const questions: ChampionQuestion[] = [], errors: string[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const parts = line.split('|').map(v => v.trim());
    const taggedLevel = parts[0].match(/^\[(10|20|30|40)\]\s*/);
    const level = taggedLevel ? Number(taggedLevel[1]) as ChampionLevel : LEVELS[questions.length % 4];
    const prompt = parts[0].replace(/^\[(10|20|30|40)\]\s*/, '');
    const rest = parts.slice(1);
    let explanation = '';
    if (rest.at(-1)?.startsWith('شرح:')) explanation = (rest.pop() ?? '').slice(4).trim();
    const kind: ChampionKind = rest.length === 4 ? 'choice' : rest.length === 2 && rest.includes('صح') && rest.includes('خطأ') ? 'boolean' : 'open';
    if ((kind === 'open' && rest.length !== 1) || !prompt) {
      errors.push(`السطر ${index + 1}: استخدم أربعة خيارات، أو صح وخطأ، أو إجابة نموذجية واحدة.`);
      return;
    }
    const q = { ...newChampionQuestion(kind), prompt, level, explanation, answer: rest[0] ?? '', distractors: kind === 'choice' ? rest.slice(1) : [] };
    const error = validateChampionQuestion(q);
    if (error) errors.push(`السطر ${index + 1}: ${error}`); else questions.push(q);
  });
  return { questions, errors };
}
export function championQuestionsToBatch(questions: ChampionQuestion[]) {
  return questions.map(q => `[${q.level}] ${q.prompt} | ${q.answer}${q.kind === 'choice' ? ' | ' + q.distractors.join(' | ') : q.kind === 'boolean' ? ' | ' + (q.answer === 'صح' ? 'خطأ' : 'صح') : ''}${q.explanation ? ' | شرح: ' + q.explanation : ''}`).join('\n');
}
export function championFilename(title: string) {
  const name = title.trim().replace(/[\\/:*?"<>|%\u0000-\u001f]/g, '').replace(/\s+/g, '_').replace(/^\.+/, '').slice(0, 70);
  return `أبطال_المعرفة_${name || 'مسابقة'}.html`;
}
export function buildChampionHtml(config: ChampionConfig) {
  if (!config.title.trim() || !config.questions.length || config.questions.some(q => validateChampionQuestion(q))) throw new Error('أكمل العنوان والأسئلة قبل التوليد.');
  const data = { ...config, instanceId: config.instanceId ?? `kc-${crypto.randomUUID()}` };
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return template.replace(/__CONFIG__|__SCORE__/g, key => key === '__CONFIG__' ? json : calculateChampionPoints.toString());
}
export function championSamples(): ChampionQuestion[] {
  const rows: Array<[ChampionKind, string, string, string[], string]> = [
    ['choice', 'ما عاصمة المملكة العربية السعودية؟', 'الرياض', ['جدة', 'مكة المكرمة', 'الدمام'], 'الرياض هي العاصمة ومقر الحكم.'],
    ['boolean', 'الأرض كوكب يدور حول الشمس.', 'صح', [], 'تدور الأرض حول الشمس مرة كل سنة تقريبًا.'],
    ['open', 'اذكر حاسة نستخدمها لتمييز الأصوات.', 'السمع', [], 'نسمع الأصوات بواسطة الأذن.'],
    ['choice', 'ما ناتج 5 × 6؟', '30', ['11', '25', '35'], 'نجمع العدد 6 خمس مرات: 6 + 6 + 6 + 6 + 6 = 30.'],
    ['choice', 'كم عدد أيام الأسبوع؟', '7', ['5', '6', '8'], 'يتكون الأسبوع من سبعة أيام.'],
    ['open', 'ما وظيفة جذور النبات؟', 'امتصاص الماء والأملاح وتثبيت النبات.', [], 'الجذور تثبت النبات وتمتص الماء والأملاح من التربة.'],
    ['boolean', 'كل الأعداد الزوجية تقبل القسمة على 2 دون باقٍ.', 'صح', [], 'هذه هي صفة العدد الزوجي.'],
    ['choice', 'ما ناتج 3² + 4²؟', '25', ['7', '14', '49'], '3² = 9، و4² = 16، إذن المجموع 25.'],
    ['boolean', 'القمر يصدر الضوء من ذاته.', 'خطأ', [], 'القمر يعكس ضوء الشمس.'],
    ['choice', 'أي الكلمات الآتية فعل ماضٍ؟', 'كتبَ', ['يكتبُ', 'اكتبْ', 'كاتب'], 'كتبَ يدل على حدث وقع في الماضي.'],
    ['open', 'اذكر مصدرين متجددين للطاقة.', 'الطاقة الشمسية وطاقة الرياح.', [], 'الشمس والرياح من مصادر الطاقة المتجددة.'],
    ['choice', 'إذا كان محيط مربع 36 سم، فما مساحته؟', '81 سم²', ['9 سم²', '36 سم²', '144 سم²'], 'طول الضلع = 36 ÷ 4 = 9 سم. المساحة = 9 × 9 = 81 سم².'],
    ['open', 'اذكر اسم الكوكب الذي نعيش عليه.', 'الأرض', [], 'الأرض هي موطننا في المجموعة الشمسية.'],
    ['boolean', 'الاسم في اللغة العربية قد يكون مفردًا أو مثنى أو جمعًا.', 'صح', [], 'مثل طالب، طالبان، طلاب.'],
    ['choice', 'أي الأعداد التالية عدد أولي؟', '17', ['15', '21', '27'], '17 لا يقبل القسمة إلا على 1 وعلى نفسه.'],
    ['open', 'اشرح لماذا نرى البرق قبل سماع الرعد.', 'لأن سرعة الضوء أكبر بكثير من سرعة الصوت.', [], 'يصل ضوء البرق إلينا أسرع من صوت الرعد.'],
  ];
  return rows.map(([kind, prompt, answer, distractors, explanation], i) => ({ ...newChampionQuestion(kind), prompt, answer, distractors, explanation, level: LEVELS[i % 4] }));
}
