import { useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft, Eye, FileText, Gift, Image as ImageIcon, Mail, Newspaper, Palette, RotateCcw, Send, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../../components/shared/brand-mark.js';
import { useStudio } from '../state/use-studio.js';
import { LivePreview } from '../components/live-preview.js';
import { PublishPanel } from '../components/publish-panel.js';
import { WelcomeForm } from '../forms/welcome-form.js';
import { NewspaperForm } from '../forms/newspaper-form.js';
import { MemoriesForm } from '../forms/memories-form.js';
import { GiftsForm } from '../forms/gifts-form.js';
import { LetterForm } from '../forms/letter-form.js';
import { ThemeForm } from '../forms/theme-form.js';
import { SectionsForm } from '../forms/sections-form.js';
import type { StudioSection } from '../../utils/validation.js';
import styles from './studio-page.module.css';

const STEPS: Array<{ id: StudioSection; label: string; icon: typeof FileText }> = [
  { id: 'welcome', label: 'Welcome', icon: FileText },
  { id: 'newspaper', label: 'Newspaper', icon: Newspaper },
  { id: 'memories', label: 'Memories', icon: ImageIcon },
  { id: 'gifts', label: 'Gifts', icon: Gift },
  { id: 'letter', label: 'Letter', icon: Mail },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'sections', label: 'Scenes', icon: SlidersHorizontal },
  { id: 'publish', label: 'Publish', icon: Send },
];

const TITLES: Record<StudioSection, string> = {
  welcome: 'Who is this for?',
  newspaper: 'The Christmas Times',
  memories: 'Memory Wonderland',
  gifts: 'The Mystery Gift Room',
  letter: 'The Christmas Letter',
  theme: 'Choose a mood',
  sections: 'Choose your scenes',
  publish: 'Publish & share',
};

/**
 * Creator Studio: step navigation, the active editor and a live preview that mirrors the draft.
 * No login is needed — the draft is kept in this browser until publishing is connected.
 * @returns the studio page
 */
export function StudioPage() {
  const studio = useStudio();
  const [step, setStep] = useState<StudioSection>('welcome');
  const [showPreview, setShowPreview] = useState(false);
  const { data, update, issues, saveFailed } = studio;
  const attention = new Set(issues.map((i) => i.section));

  const body = (): ReactNode => {
    switch (step) {
      case 'welcome': return <WelcomeForm data={data} update={update} />;
      case 'newspaper': return <NewspaperForm data={data} update={update} />;
      case 'memories': return <MemoriesForm data={data} update={update} />;
      case 'gifts': return <GiftsForm data={data} update={update} />;
      case 'letter': return <LetterForm data={data} update={update} />;
      case 'theme': return <ThemeForm data={data} update={update} />;
      case 'sections': return <SectionsForm data={data} update={update} />;
      default: return <PublishPanel data={data} issues={issues} onJump={setStep} saveFailed={saveFailed} />;
    }
  };

  const idx = STEPS.findIndex((s) => s.id === step);

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link to="/" className={styles.back} aria-label="Back to home"><ArrowLeft size={18} /></Link>
        <BrandMark variant="maker" />
        <div className={styles.topActions}>
          <button type="button" className={styles.reset} onClick={() => { if (window.confirm('Start over with a blank surprise? Your current draft will be replaced.')) studio.reset('empty'); }}>
            <RotateCcw size={15} /> <span>Start blank</span>
          </button>
          <button type="button" className={styles.previewToggle} onClick={() => setShowPreview((v) => !v)} aria-pressed={showPreview}>
            <Eye size={16} /> {showPreview ? 'Edit' : 'Preview'}
          </button>
        </div>
      </header>

      <nav className={styles.steps} aria-label="Studio sections">
        {STEPS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className={`${styles.step} ${step === id ? styles.stepOn : ''}`} aria-current={step === id ? 'step' : undefined} onClick={() => { setStep(id); setShowPreview(false); }}>
            <Icon size={16} />
            <span>{label}</span>
            {attention.has(id) && id !== 'publish' ? <i className={styles.dot} aria-label="Needs attention" /> : null}
          </button>
        ))}
      </nav>

      <div className={styles.layout}>
        <section className={`${styles.editor} ${showPreview ? styles.hiddenMobile : ''}`} aria-label={TITLES[step]}>
          <p className={styles.kicker}>Step {idx + 1} of {STEPS.length}</p>
          <h1 className={styles.title}>{TITLES[step]}</h1>
          <div className={styles.body}>{body()}</div>
          <div className={styles.pager}>
            <button type="button" className={styles.pagerBtn} disabled={idx === 0} onClick={() => setStep(STEPS[idx - 1].id)}>Back</button>
            <button type="button" className={`${styles.pagerBtn} ${styles.pagerPrimary}`} disabled={idx === STEPS.length - 1} onClick={() => setStep(STEPS[idx + 1].id)}>Next</button>
          </div>
        </section>

        <aside className={`${styles.preview} ${showPreview ? styles.showMobile : ''}`} aria-label="Live preview">
          <LivePreview />
        </aside>
      </div>
    </div>
  );
}
