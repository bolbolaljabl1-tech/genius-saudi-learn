import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LEVELS, LEVEL_NAMES, type ChampionQuestion, type ChampionKind, type ChampionLevel } from '@/lib/knowledge-champions';
export const championInput = 'mt-2 w-full min-h-12 rounded-md border border-input bg-background px-3 py-2 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30';
export default function ChampionQuestionEditor({ question: q, index, error, onChange, onDelete }: { question: ChampionQuestion; index: number; error: string | null; onChange: (q: ChampionQuestion) => void; onDelete: () => void }) {
  const update = (patch: Partial<ChampionQuestion>) => onChange({ ...q, ...patch });
  return <article className="rounded-lg border border-border bg-card p-4 shadow-sm">
    <div className="mb-3 flex items-center justify-between"><h3 className="font-bold text-heading">السؤال {index + 1}</h3><Button variant="ghost" size="icon" onClick={onDelete} aria-label={`حذف السؤال ${index + 1}`} title="حذف السؤال"><Trash2 className="text-destructive" /></Button></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="font-bold">نوع السؤال<select className={championInput} value={q.kind} onChange={e => { const kind = e.target.value as ChampionKind; update({ kind, answer: kind === 'boolean' ? 'صح' : '', distractors: ['', '', ''] }); }}><option value="choice">اختيار من متعدد</option><option value="boolean">صح وخطأ</option><option value="open">سؤال مفتوح</option></select></label>
      <label className="font-bold">مستوى الصعوبة<select className={championInput} value={q.level} onChange={e => update({ level: Number(e.target.value) as ChampionLevel })}>{LEVELS.map((v, i) => <option key={v} value={v}>{LEVEL_NAMES[i]} — {v} نقطة</option>)}</select></label>
    </div>
    <label className="mt-4 block font-bold">نص السؤال<textarea className={championInput} rows={2} value={q.prompt} onChange={e => update({ prompt: e.target.value })} /></label>
    <label className="mt-4 block font-bold">{q.kind === 'open' ? 'الإجابة النموذجية' : 'الإجابة الصحيحة'}{q.kind === 'boolean' ? <select className={championInput} value={q.answer} onChange={e => update({ answer: e.target.value })}><option>صح</option><option>خطأ</option></select> : <input className={championInput} value={q.answer} onChange={e => update({ answer: e.target.value })} />}</label>
    {q.kind === 'choice' && <div className="mt-4 grid gap-3 sm:grid-cols-3">{q.distractors.map((v, i) => <label key={i} className="font-bold">خيار خاطئ {i + 1}<input className={championInput} value={v} onChange={e => update({ distractors: q.distractors.map((item, j) => j === i ? e.target.value : item) })} /></label>)}</div>}
    <label className="mt-4 block font-bold">شرح أو خطوات الحل <span className="text-sm font-normal text-muted-foreground">(اختياري)</span><textarea className={championInput} rows={2} value={q.explanation} onChange={e => update({ explanation: e.target.value })} /></label>
    {error && <p className="mt-3 text-sm font-bold text-destructive" role="alert">{error}</p>}
  </article>;
}
