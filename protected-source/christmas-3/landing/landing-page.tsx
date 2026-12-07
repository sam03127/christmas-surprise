import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Gift, Image as ImageIcon, Mail, Newspaper, Play, Share2, Sparkles, TreePine } from 'lucide-react';
import { Button } from '../components/ui/button.js';
import { Snowfall } from '../components/shared/snowfall.js';
import { ChristmasTree } from '../components/shared/christmas-tree.js';
import { BrandMark } from '../components/shared/brand-mark.js';
import { EASE, rise, stagger } from '../design/motion.js';
import styles from './landing-page.module.css';

const SCENES = [
  { icon: Sparkles, title: 'The Entrance', text: 'A dark pine night, falling snow and a tree waiting to be lit. Their name appears as the lights come on.' },
  { icon: Newspaper, title: 'The Christmas Times', text: 'A vintage front page written about them, with headlines that make them laugh and stories that make them feel seen.' },
  { icon: ImageIcon, title: 'Memory Wonderland', text: 'Your photographs hang on the tree as golden ornaments. Each one opens into a story.' },
  { icon: Gift, title: 'The Mystery Gift Room', text: 'Wrapped boxes with ribbon and bow, each hiding a small surprise, a message or a memory.' },
  { icon: Mail, title: 'The Christmas Letter', text: 'A sealed envelope and a handwritten letter, signed by you.' },
  { icon: TreePine, title: 'The Finale', text: 'A fully lit tree, soft snow and a Merry Christmas meant for exactly one person.' },
];

const STEPS = [
  { n: '01', title: 'Write', text: 'Add their name, a greeting, a few headlines and the letter you have been meaning to write.' },
  { n: '02', title: 'Decorate', text: 'Upload photographs, wrap the gifts and choose one of five Christmas moods.' },
  { n: '03', title: 'Share', text: 'Publish and send one private link by WhatsApp or QR code. No accounts, ever.' },
];

/**
 * The CHRISTMAS UNWRAPPED landing page.
 * @returns the cinematic landing page
 */
export function LandingPage() {
  const navigate = useNavigate();
  const discover = () => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className={styles.page}>
      <header className={styles.nav}>
        <BrandMark />
        <nav aria-label="Primary" className={styles.navLinks}>
          <button type="button" onClick={discover}>The experience</button>
          <button type="button" onClick={() => navigate('/christmas/demo')}>Live demo</button>
        </nav>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroBg} aria-hidden="true" />
        <Snowfall count={110} speed={0.9} />
        <div className={styles.heroInner}>
          <motion.div className={styles.heroCopy} variants={stagger(0.22, 0.2)} initial="hidden" animate="show">
            <motion.p variants={rise} className={styles.eyebrow}>A GREY FX Christmas experience</motion.p>
            <motion.h1 variants={rise} className={styles.title}>
              Christmas
              <span>Unwrapped</span>
            </motion.h1>
            <motion.p variants={rise} className={styles.tagline}>A little magic, made just for you.</motion.p>
            <motion.p variants={rise} className={styles.lede}>
              Create a Christmas surprise filled with memories, little gifts, heartfelt letters, and moments worth remembering.
            </motion.p>
            <motion.div variants={rise} className={styles.ctas}>
              <Button size="lg" icon={<ArrowRight size={18} />} onClick={() => navigate('/create')}>
                Create Your Christmas Surprise
              </Button>
              <Button size="lg" variant="ghost" onClick={discover}>
                Discover the Experience
              </Button>
            </motion.div>
            <motion.p variants={rise} className={styles.free}>₹299 one-time purchase · No account needed</motion.p>
          </motion.div>
          <motion.div className={styles.heroTree} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.6, delay: 0.4, ease: EASE }}>
            <ChristmasTree lit />
            <div className={styles.floor} aria-hidden="true" />
          </motion.div>
        </div>
      </section>

      <section id="experience" className={styles.section}>
        <div className={styles.sectionHead}>
          <p className={styles.eyebrow}>The experience</p>
          <h2 className={styles.h2}>Six scenes. One person.</h2>
          <p className={styles.sub}>Your recipient opens a single link and walks through a Christmas world built entirely around them.</p>
        </div>
        <ol className={styles.scenes}>
          {SCENES.map(({ icon: Icon, title, text }, i) => (
            <motion.li key={title} className={styles.scene} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, ease: EASE, delay: (i % 3) * 0.08 }}>
              <span className={styles.sceneNum}>{String(i + 1).padStart(2, '0')}</span>
              <Icon size={22} strokeWidth={1.4} className={styles.sceneIcon} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </motion.li>
          ))}
        </ol>
        <div className={styles.demoCta}>
          <Button size="lg" icon={<Play size={17} />} onClick={() => navigate('/christmas/demo')}>
            Watch a live demo
          </Button>
          <p>See a finished surprise, made for “Amelia”.</p>
        </div>
      </section>

      <section className={`${styles.section} ${styles.how}`}>
        <div className={styles.sectionHead}>
          <p className={styles.eyebrow}>How it works</p>
          <h2 className={styles.h2}>Made in an evening. Remembered for years.</h2>
        </div>
        <ol className={styles.steps}>
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className={styles.stepNum}>{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section}>
        <div className={styles.features}>
          <div className={styles.featureText}>
            <p className={styles.eyebrow}>Made to be shared</p>
            <h2 className={styles.h2}>Five moods, one private link.</h2>
            <ul className={styles.list}>
              <li>Five distinct themes, from Magical Evergreen to Velvet Christmas.</li>
              <li>Switch any scene on or off. Make it short and sweet, or the full story.</li>
              <li>Share by link, WhatsApp or QR code. It opens beautifully on any phone.</li>
              <li>Published surprises are view-only for anyone with the private link.</li>
            </ul>
          </div>
          <div className={styles.shareCard} aria-hidden="true">
            <Share2 size={20} strokeWidth={1.4} />
            <span>christmasunwrapped.com/christmas/</span>
            <strong>amelia-7k2x9q</strong>
          </div>
        </div>
      </section>

      <section className={styles.final}>
        <Snowfall count={60} speed={0.7} />
        <div className={styles.finalInner}>
          <h2 className={styles.finalTitle}>Give someone a Christmas they will keep.</h2>
          <Button size="lg" icon={<ArrowRight size={18} />} onClick={() => navigate('/create')}>
            Create Your Christmas Surprise
          </Button>
        </div>
      </section>

      <footer className={styles.footer}>
        <BrandMark />
        <p>A little magic, made just for you.</p>
      </footer>
    </div>
  );
}
