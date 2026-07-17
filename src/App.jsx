import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronRight,
  Heart,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react'

const HEROES = [
  {
    id: 'liangzi',
    name: '良子',
    title: '味真足主理人',
    stamp: '良',
    color: '#ef3f31',
    accent: '#ffd84d',
    quote: '来点味真足的！',
    passive: '大胃袋',
    passiveText: '每接住 5 个本命梗，额外吞下 500 梗力。',
    memes: ['味真足', '大胃袋', '经典咏流传', '带派'],
    skills: ['大胃袋', '味真足', '经典咏流传'],
  },
  {
    id: 'yujie',
    name: '雨姐',
    title: '东北带派猛姐',
    stamp: '雨',
    color: '#267f78',
    accent: '#f2b441',
    quote: '这点活儿一会儿干完。',
    passive: '带派连击',
    passiveText: '本命梗会额外增加 1 层连击。',
    memes: ['带派', '这点活儿', '铁锅一掀', '一会干完'],
    skills: ['铁锅开宴', '带派连击', '一会干完'],
  },
  {
    id: 'tingquan',
    name: '听泉',
    title: '九点半开门',
    stamp: '泉',
    color: '#2f6ec8',
    accent: '#5de0e6',
    quote: '宝友，这个开门！',
    passive: '九点半开门',
    passiveText: '突发事件成功奖励翻倍。',
    memes: ['宝友', '开门', '南天门', '九点半'],
    skills: ['九点半开门', '到南天门', '传递'],
  },
  {
    id: 'jipai',
    name: '鸡排哥',
    title: '情绪价值满格',
    stamp: '排',
    color: '#d97916',
    accent: '#ffe36e',
    quote: '袋子打开，做完你的做你的。',
    passive: '满格服务',
    passiveText: '每达到 8 的连击倍数，恢复 1 点网感。',
    memes: ['袋子打开', '做完你的', '情绪价值', '油温正好'],
    skills: ['袋子打开', '控温大师', '满格服务'],
  },
  {
    id: 'dengchao',
    name: '邓超',
    title: '开发不足 1%',
    stamp: '超',
    color: '#8957d8',
    accent: '#e4c8ff',
    quote: '人类对我的开发还不够。',
    passive: '再开发 1%',
    passiveText: '所有技能的基础冷却减少 3 秒。',
    memes: ['开发不足1%', 'AI超人', '随机技能', '再来一点'],
    skills: ['再开发1%', '魔性变身', '超哥整活'],
  },
  {
    id: 'speed',
    name: '极速哥',
    title: '高能城市探索',
    stamp: '速',
    color: '#e52b4b',
    accent: '#5be2ff',
    quote: '下一站，继续冲！',
    passive: '极速冲刺',
    passiveText: '每波前 5 秒获得 1.5 倍梗力。',
    memes: ['中国行', '高能反应', '极速探索', '城市穿梭'],
    skills: ['极速冲刺', '高能反应', '城市穿梭'],
  },
  {
    id: 'xiangzuo',
    name: '向佐',
    title: '左右反转大师',
    stamp: '佐',
    color: '#26398f',
    accent: '#ef6cce',
    quote: '所以，到底向左还是向右？',
    passive: '左右横跳',
    passiveText: '左右半场交替接梗时获得 1.5 倍梗力。',
    memes: ['摸鼻梁', '向左向右', '手势密码', '反转方向'],
    skills: ['摸鼻梁', '反转方向', '一招定格'],
  },
  {
    id: 'dabing',
    name: '大冰',
    title: '身份叠叠乐',
    stamp: '冰',
    color: '#147c95',
    accent: '#badc58',
    quote: '这个事，咱们连麦慢慢聊。',
    passive: '身份叠叠乐',
    passiveText: '集齐 4 个不同梗，额外获得 400 梗力。',
    memes: ['冰学简历', '西梅鉴赏家', '连麦解惑', '装修达人'],
    skills: ['西梅一颗', '再叠身份', '连麦破局'],
  },
]

const HAZARDS = ['标题党', '断网了', '过气警报', '0 赞评论']
const START_TIME = 45
const EVENT_TIMES = [10, 25, 40]

const WAVES = [
  { name: '接梗热身', note: '认准本命梗，先把连击热起来', hazardRate: 0.18, signatureRate: 0.5, speed: 1 },
  { name: '真假混战', note: '黑牌变多，漏接会打断连击', hazardRate: 0.3, signatureRate: 0.42, speed: 1.12 },
  { name: '梗王冲刺', note: '牌潮加速，本命梗大量出现', hazardRate: 0.24, signatureRate: 0.62, speed: 1.28 },
]

const UPGRADES = [
  { id: 'signature', name: '本命浓度', icon: '命', text: '本命梗得分提高 50%' },
  { id: 'combo', name: '连击上头', icon: '连', text: '连击倍率额外提高 25%' },
  { id: 'cooldown', name: '技能快充', icon: '技', text: '当前与后续技能冷却减少 3 秒' },
  { id: 'shield', name: '网感护体', icon: '盾', text: '立即恢复 1 点网感，并提高上限' },
  { id: 'slow', name: '慢放细品', icon: '慢', text: '后续梗牌下落速度降低 18%' },
  { id: 'event', name: '事件达人', icon: '验', text: '突发事件成功奖励提高 50%' },
]

function SoundIcon({ muted }) {
  return muted ? <VolumeX size={18} /> : <Volume2 size={18} />
}

function Logo() {
  return (
    <div className="logo" aria-label="梗力全开">
      <span className="logo-small">热梗街机</span>
      <span className="logo-main">梗力全开</span>
    </div>
  )
}

function Portrait({ hero, size = 'normal', active = false }) {
  return (
    <div
      className={`portrait portrait-${size} ${active ? 'is-active' : ''}`}
      style={{ '--hero': hero.color, '--hero-accent': hero.accent }}
      aria-hidden="true"
    >
      <div className="portrait-sun" />
      <div className="portrait-head">
        <span className="portrait-hair" />
        <span className="portrait-eye eye-left" />
        <span className="portrait-eye eye-right" />
        <span className="portrait-smile" />
      </div>
      <div className="portrait-body" />
      <span className="portrait-stamp">{hero.stamp}</span>
    </div>
  )
}

function HeroRail({ selected, onSelect, disabled }) {
  return (
    <aside className="hero-rail" aria-label="选择角色">
      <div className="rail-label">选择角色</div>
      <div className="hero-list">
        {HEROES.map((hero, index) => (
          <button
            className={`hero-button ${selected.id === hero.id ? 'is-selected' : ''}`}
            key={hero.id}
            onClick={() => onSelect(hero)}
            disabled={disabled}
            aria-label={`选择${hero.name}`}
          >
            <span className="hero-number">0{index + 1}</span>
            <Portrait hero={hero} size="small" active={selected.id === hero.id} />
            <span className="hero-name">{hero.name}</span>
          </button>
        ))}
      </div>
    </aside>
  )
}

function MissionRail({ stats, hero }) {
  const missions = [
    { label: `命中 8 个「${hero.memes[0]}」`, done: stats.signature >= 8, value: `${Math.min(stats.signature, 8)}/8` },
    { label: '达成 10 连击', done: stats.maxCombo >= 10, value: `${Math.min(stats.maxCombo, 10)}/10` },
    { label: '破解 2 次突发事件', done: stats.events >= 2, value: `${Math.min(stats.events, 2)}/2` },
  ]

  return (
    <aside className="mission-rail">
      <div className="mission-heading">
        <div>
          <span>本局任务</span>
          <h2>热梗图鉴</h2>
        </div>
        <Trophy size={23} />
      </div>
      <div className="mission-list">
        {missions.map((mission, index) => (
          <div className={`mission ${mission.done ? 'is-done' : ''}`} key={mission.label}>
            <span className="mission-index">{mission.done ? <Check size={16} /> : index + 1}</span>
            <div>
              <p>{mission.label}</p>
              <span>{mission.done ? '已收录' : mission.value}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="passive-card">
        <span>角色被动</span>
        <strong>{hero.passive}</strong>
        <p>{hero.passiveText}</p>
      </div>
      <div className="event-card">
        <span className="event-cut">突发事件</span>
        <strong>随机整活</strong>
        <p>验牌、找本命、忍住不点，随机出现！</p>
        <div className="mini-card-stack"><i /><i /><i /></div>
      </div>
      <div className="culture-note">轻松二创 · 不代表人物本人</div>
    </aside>
  )
}

function FallingToken({ token, onHit, onMiss, paused, frozen }) {
  return (
    <button
      className={`falling-token ${token.kind === 'hazard' ? 'is-hazard' : ''} ${paused ? 'is-paused' : ''} ${frozen ? 'is-frozen' : ''}`}
      style={{ '--x': `${token.x}%`, '--duration': `${token.duration}s`, '--delay': `${token.delay}s`, '--rotation': `${token.rotation}deg` }}
      onClick={() => onHit(token)}
      onAnimationEnd={() => onMiss(token)}
      aria-label={token.kind === 'hazard' ? `避开${token.label}，编号${token.id}` : `点击热梗${token.label}，编号${token.id}`}
    >
      <span className="token-icon">{token.kind === 'hazard' ? '!' : '梗'}</span>
      <strong>{token.label}</strong>
      <small>{token.kind === 'hazard' ? '别点' : `+${token.points}`}</small>
    </button>
  )
}

function SkillButton({ name, index, cooldown, onUse, disabled }) {
  const icons = [<Zap key="z" size={18} />, <Sparkles key="s" size={18} />, <ShieldCheck key="h" size={18} />]
  return (
    <button className="skill-button" onClick={onUse} disabled={disabled || cooldown > 0}>
      <span className="skill-key">{index + 1}</span>
      <span className="skill-icon">{icons[index]}</span>
      <span className="skill-copy"><small>{['清屏收梗', '冻结但可接梗', '双倍梗力'][index]}</small><strong>{name}</strong></span>
      {cooldown > 0 && <span className="cooldown"><b>{cooldown}</b><small>冷却</small></span>}
    </button>
  )
}

function StartModal({ hero, onStart, onCloseHelp, showHelp }) {
  if (showHelp) {
    return (
      <div className="modal-card help-card">
        <button className="modal-close" onClick={onCloseHelp} aria-label="关闭玩法说明"><X size={19} /></button>
        <span className="modal-kicker">三步上手</span>
        <h1>别让网感掉线</h1>
        <ol>
          <li><b>点热梗牌</b><span>接住角色对应的梗，分数更高。</span></li>
          <li><b>躲避黑牌</b><span>标题党、断网和过气警报会扣网感。</span></li>
          <li><b>用技能</b><span>键盘 1 / 2 / 3 或直接点按钮。</span></li>
        </ol>
        <button className="primary-button" onClick={onCloseHelp}>明白了 <ChevronRight size={18} /></button>
      </div>
    )
  }

  return (
    <div className="modal-card start-card">
      <div className="start-portrait"><Portrait hero={hero} size="large" active /></div>
      <div className="start-content">
        <span className="modal-kicker">当前出战</span>
        <h1>{hero.name}</h1>
        <p className="hero-title">{hero.title}</p>
        <blockquote>“{hero.quote}”</blockquote>
        <div className="start-passive"><b>{hero.passive}</b><span>{hero.passiveText}</span></div>
        <button className="primary-button" onClick={onStart}><Play fill="currentColor" size={17} /> 开始接梗</button>
        <p className="keyboard-tip">桌面端可按 <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> 发动技能</p>
      </div>
    </div>
  )
}

function ResultModal({ score, stats, hero, bestScore, onRestart, onClose }) {
  const rank = score >= 5000 ? ['夯', '你就是移动梗库'] : score >= 3200 ? ['顶级', '网感全天候在线'] : score >= 1800 ? ['人上人', '可以照顾手机了'] : score >= 800 ? ['NPC', '再刷十分钟吧'] : ['拉', '建议连接互联网']
  return (
    <div className="modal-card result-card">
      <button className="modal-close" onClick={onClose} aria-label="关闭结算"><X size={19} /></button>
      <span className="modal-kicker">本局评级</span>
      <div className="rank-seal">{rank[0]}</div>
      <h1>{rank[1]}</h1>
      <div className="result-score"><small>最终梗力</small><strong>{score.toString().padStart(4, '0')}</strong></div>
      <div className="result-stats">
        <span><b>{stats.maxCombo}</b>最高连击</span>
        <span><b>{stats.events}</b>事件破解</span>
        <span><b>{stats.passiveScore}</b>被动贡献</span>
      </div>
      <p className="best-score">个人最佳 · {Math.max(bestScore, score).toString().padStart(4, '0')}</p>
      <div className="result-hero"><Portrait hero={hero} size="small" /><span>{hero.name}：下把更带派。</span></div>
      <button className="primary-button" onClick={onRestart}><RotateCcw size={17} /> 再来一局</button>
    </div>
  )
}

function UpgradeModal({ choices, onChoose }) {
  return (
    <div className="arena-overlay upgrade-overlay">
      <div className="modal-card upgrade-card">
        <span className="modal-kicker">波间强化</span>
        <h1>这波怎么整？</h1>
        <p>选择一项，本局永久生效</p>
        <div className="upgrade-list">
          {choices.map((choice) => (
            <button key={choice.id} onClick={() => onChoose(choice)}>
              <i>{choice.icon}</i>
              <strong>{choice.name}</strong>
              <span>{choice.text}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function SurpriseEvent({ event, hero, onResolve }) {
  if (event.type === 'pick') {
    return (
      <div className="verify-event surprise-pick" role="dialog" aria-label="找出本命梗突发事件">
        <span>突发事件</span>
        <h2>谁是本命？</h2>
        <p>三秒内找出 {hero.name} 的梗</p>
        <div className="event-options">
          {event.options.map((option, index) => (
            <button key={`${option.label}-${index}`} onClick={() => onResolve(option.correct, option.correct ? '本命命中' : '认错梗了')}>{option.label}</button>
          ))}
        </div>
        <div className="verify-timer"><span /></div>
      </div>
    )
  }

  if (event.type === 'patience') {
    return (
      <div className="verify-event patience-event" role="dialog" aria-label="忍住不点突发事件">
        <span>突发事件</span>
        <h2>忍住别点！</h2>
        <p>三秒内无视这张超诱人的牌</p>
        <button className="bait-button" onClick={() => onResolve(false, '没忍住！')}>+9999</button>
        <div className="verify-timer"><span /></div>
      </div>
    )
  }

  return (
    <div className="verify-event" role="dialog" aria-label="我要验牌突发事件">
      <div className="verify-cards"><i /><i /><i /></div>
      <span>突发事件</span>
      <h2>我要验牌！</h2>
      <p>这张梗牌到底开不开门？</p>
      <button onClick={() => onResolve(true, '验牌成功')}>验</button>
      <div className="verify-timer"><span /></div>
    </div>
  )
}

function createSurpriseEvent(hero, id) {
  const type = ['verify', 'pick', 'patience'][Math.floor(Math.random() * 3)]
  if (type !== 'pick') return { id, type }

  const correct = hero.memes[Math.floor(Math.random() * hero.memes.length)]
  const decoys = HEROES
    .filter((item) => item.id !== hero.id)
    .flatMap((item) => item.memes)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
  return {
    id,
    type,
    options: [correct, ...decoys]
      .sort(() => Math.random() - 0.5)
      .map((label) => ({ label, correct: label === correct })),
  }
}

function chooseUpgrades(owned) {
  const available = UPGRADES.filter((upgrade) => (owned[upgrade.id] || 0) < 2)
  return available.sort(() => Math.random() - 0.5).slice(0, 3)
}

function App() {
  const [hero, setHero] = useState(HEROES[0])
  const [phase, setPhase] = useState('ready')
  const [showHelp, setShowHelp] = useState(false)
  const [muted, setMuted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(START_TIME)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [health, setHealth] = useState(3)
  const [tokens, setTokens] = useState([])
  const [cooldowns, setCooldowns] = useState([0, 0, 0])
  const [freeze, setFreeze] = useState(false)
  const [doubleScore, setDoubleScore] = useState(false)
  const [flash, setFlash] = useState(null)
  const [activeEvent, setActiveEvent] = useState(null)
  const [upgradeOffer, setUpgradeOffer] = useState(null)
  const [upgrades, setUpgrades] = useState({})
  const [stats, setStats] = useState({ signature: 0, maxCombo: 0, skills: 0, events: 0, passiveScore: 0 })
  const [bestScores, setBestScores] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem('geng-power-records-v2') || '{}')
    } catch {
      return {}
    }
  })

  const audioRef = useRef(null)
  const tokenId = useRef(0)
  const eventId = useRef(0)
  const comboRef = useRef(0)
  const signatureRef = useRef(0)
  const identityRef = useRef(new Set())
  const lastSideRef = useRef(null)
  const resolvedTokensRef = useRef(new Set())
  const resolvedEventsRef = useRef(new Set())
  const triggeredEventsRef = useRef(new Set())
  const offeredWavesRef = useRef(new Set())
  const effectTimersRef = useRef({ freeze: null, double: null })

  const wave = Math.min(3, Math.floor((START_TIME - timeLeft) / 15) + 1)
  const currentWave = WAVES[wave - 1]
  const maxHealth = 3 + (upgrades.shield || 0)
  const progress = ((START_TIME - timeLeft) / START_TIME) * 100
  const healthArray = useMemo(() => Array.from({ length: maxHealth }), [maxHealth])
  const isInterrupted = Boolean(activeEvent || upgradeOffer || showHelp)

  const beep = useCallback((type = 'good') => {
    if (muted) return
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      audioRef.current ||= new AudioContext()
      const ctx = audioRef.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type === 'bad' ? 'sawtooth' : 'square'
      osc.frequency.setValueAtTime(type === 'bad' ? 130 : type === 'skill' ? 520 : 320, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(type === 'bad' ? 70 : 760, ctx.currentTime + 0.11)
      gain.gain.setValueAtTime(0.045, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.15)
    } catch {
      // Audio is progressive enhancement.
    }
  }, [muted])

  const clearEffectTimers = useCallback(() => {
    window.clearTimeout(effectTimersRef.current.freeze)
    window.clearTimeout(effectTimersRef.current.double)
    effectTimersRef.current = { freeze: null, double: null }
  }, [])

  const resetGame = useCallback(() => {
    clearEffectTimers()
    setTimeLeft(START_TIME)
    setScore(0)
    setCombo(0)
    comboRef.current = 0
    signatureRef.current = 0
    setHealth(3)
    setTokens([])
    setCooldowns([0, 0, 0])
    setFreeze(false)
    setDoubleScore(false)
    setFlash(null)
    setActiveEvent(null)
    setUpgradeOffer(null)
    setUpgrades({})
    setShowHelp(false)
    setStats({ signature: 0, maxCombo: 0, skills: 0, events: 0, passiveScore: 0 })
    tokenId.current = 0
    identityRef.current = new Set()
    lastSideRef.current = null
    resolvedTokensRef.current = new Set()
    resolvedEventsRef.current = new Set()
    triggeredEventsRef.current = new Set()
    offeredWavesRef.current = new Set()
  }, [clearEffectTimers])

  const startGame = useCallback(() => {
    resetGame()
    setPhase('playing')
    beep('skill')
  }, [beep, resetGame])

  const closeResult = useCallback(() => {
    resetGame()
    setPhase('ready')
  }, [resetGame])

  const resolveEvent = useCallback((success, label) => {
    if (!activeEvent || resolvedEventsRef.current.has(activeEvent.id)) return
    resolvedEventsRef.current.add(activeEvent.id)
    setActiveEvent(null)

    if (!success) {
      comboRef.current = 0
      setCombo(0)
      setFlash({ text: label || '事件失败！', bad: true })
      beep('bad')
      return
    }

    const upgradeMultiplier = 1 + (upgrades.event || 0) * 0.5
    const heroMultiplier = hero.id === 'tingquan' ? 2 : 1
    const reward = Math.round(600 * upgradeMultiplier * heroMultiplier)
    const passiveContribution = hero.id === 'tingquan' ? Math.round(600 * upgradeMultiplier) : 0
    comboRef.current += 3
    setCombo(comboRef.current)
    setScore((value) => value + reward)
    setStats((current) => ({
      ...current,
      events: current.events + 1,
      maxCombo: Math.max(current.maxCombo, comboRef.current),
      passiveScore: current.passiveScore + passiveContribution,
    }))
    setFlash({ text: `${label || '事件成功'} +${reward}`, bad: false })
    beep('skill')
  }, [activeEvent, beep, hero.id, upgrades.event])

  useEffect(() => () => clearEffectTimers(), [clearEffectTimers])

  useEffect(() => {
    if (phase !== 'playing' || freeze || isInterrupted) return
    const timer = window.setInterval(() => {
      setTimeLeft((time) => {
        if (time <= 1) {
          setPhase('result')
          return 0
        }
        return time - 1
      })
      setCooldowns((items) => items.map((item) => Math.max(0, item - 1)))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [freeze, isInterrupted, phase])

  useEffect(() => {
    if (phase !== 'playing' || freeze || isInterrupted) return
    const spawn = window.setInterval(() => {
      const isHazard = Math.random() < currentWave.hazardRate
      const isSignature = !isHazard && Math.random() < currentWave.signatureRate
      const otherHeroes = HEROES.filter((item) => item.id !== hero.id)
      const otherHero = otherHeroes[Math.floor(Math.random() * otherHeroes.length)]
      const label = isHazard
        ? HAZARDS[Math.floor(Math.random() * HAZARDS.length)]
        : isSignature
          ? hero.memes[Math.floor(Math.random() * hero.memes.length)]
          : otherHero.memes[Math.floor(Math.random() * otherHero.memes.length)]
      const slowFactor = 1 + (upgrades.slow || 0) * 0.18
      const token = {
        id: ++tokenId.current,
        kind: isHazard ? 'hazard' : 'meme',
        signature: isSignature,
        label,
        points: isSignature ? 180 : 90,
        x: 7 + Math.random() * 78,
        duration: ((4.4 + Math.random() * 2.4) / currentWave.speed) * slowFactor,
        delay: Math.random() * -0.3,
        rotation: -8 + Math.random() * 16,
      }
      setTokens((current) => [...current, token])
    }, Math.max(390, 900 / currentWave.speed))
    return () => window.clearInterval(spawn)
  }, [currentWave, freeze, hero, isInterrupted, phase, upgrades.slow])

  useEffect(() => {
    if (phase !== 'playing' || isInterrupted || freeze) return
    const elapsed = START_TIME - timeLeft
    const nextEventTime = EVENT_TIMES.find((eventTime) => elapsed >= eventTime && !triggeredEventsRef.current.has(eventTime))
    if (nextEventTime === undefined) return
    triggeredEventsRef.current.add(nextEventTime)
    const nextEvent = createSurpriseEvent(hero, ++eventId.current)
    setTokens([])
    setActiveEvent(nextEvent)
  }, [freeze, hero, isInterrupted, phase, timeLeft])

  useEffect(() => {
    if (phase !== 'playing' || activeEvent || upgradeOffer || freeze || showHelp) return
    const nextWave = timeLeft <= 15 ? 3 : timeLeft <= 30 ? 2 : null
    if (!nextWave || offeredWavesRef.current.has(nextWave)) return
    offeredWavesRef.current.add(nextWave)
    setUpgradeOffer({ wave: nextWave, choices: chooseUpgrades(upgrades) })
  }, [activeEvent, freeze, phase, showHelp, timeLeft, upgradeOffer, upgrades])

  useEffect(() => {
    if (!activeEvent || phase !== 'playing') return
    const event = activeEvent
    const timeout = window.setTimeout(() => {
      resolveEvent(event.type === 'patience', event.type === 'patience' ? '网感稳住了' : '反应慢了！')
    }, 3200)
    return () => window.clearTimeout(timeout)
  }, [activeEvent, phase, resolveEvent])

  useEffect(() => {
    if (!flash) return
    const timeout = window.setTimeout(() => setFlash(null), 800)
    return () => window.clearTimeout(timeout)
  }, [flash])

  useEffect(() => {
    if (health <= 0 && phase === 'playing') setPhase('result')
  }, [health, phase])

  useEffect(() => {
    if (phase !== 'result') return
    setTokens([])
    setActiveEvent(null)
    setUpgradeOffer(null)
    setBestScores((current) => {
      if ((current[hero.id] || 0) >= score) return current
      const next = { ...current, [hero.id]: score }
      try {
        window.localStorage.setItem('geng-power-records-v2', JSON.stringify(next))
      } catch {
        // Records are optional when storage is unavailable.
      }
      return next
    })
  }, [hero.id, phase, score])

  const missToken = useCallback((token) => {
    if (resolvedTokensRef.current.has(token.id)) return
    resolvedTokensRef.current.add(token.id)
    setTokens((items) => items.filter((item) => item.id !== token.id))
    if (token.kind === 'hazard') return
    comboRef.current = 0
    setCombo(0)
    setFlash({ text: `漏梗了 · ${token.label}`, bad: true })
    beep('bad')
  }, [beep])

  const hitToken = useCallback((token) => {
    if (resolvedTokensRef.current.has(token.id) || phase !== 'playing' || isInterrupted) return
    resolvedTokensRef.current.add(token.id)
    setTokens((items) => items.filter((item) => item.id !== token.id))

    if (token.kind === 'hazard') {
      setHealth((value) => Math.max(0, value - 1))
      comboRef.current = 0
      setCombo(0)
      setFlash({ text: `网感 -1 · ${token.label}`, bad: true })
      beep('bad')
      return
    }

    const comboStep = hero.id === 'yujie' && token.signature ? 2 : 1
    const nextCombo = comboRef.current + comboStep
    comboRef.current = nextCombo
    const comboMultiplier = 1 + Math.min(2, Math.floor(nextCombo / 5) * 0.25) + (upgrades.combo || 0) * 0.25
    const signatureMultiplier = token.signature ? 1 + (upgrades.signature || 0) * 0.5 : 1
    const scoreWithoutPassive = Math.round(token.points * comboMultiplier * signatureMultiplier * (doubleScore ? 2 : 1))
    let heroMultiplier = 1

    if (hero.id === 'speed' && (START_TIME - timeLeft) % 15 < 5) heroMultiplier = 1.5
    if (hero.id === 'xiangzuo') {
      const side = token.x < 46 ? 'left' : 'right'
      if (lastSideRef.current && lastSideRef.current !== side) heroMultiplier = 1.5
      lastSideRef.current = side
    }

    const gain = Math.round(scoreWithoutPassive * heroMultiplier)
    const multiplierContribution = gain - scoreWithoutPassive
    signatureRef.current += token.signature ? 1 : 0
    let fixedPassiveBonus = 0

    if (hero.id === 'liangzi' && token.signature && signatureRef.current % 5 === 0) fixedPassiveBonus = 500
    if (hero.id === 'dabing') {
      identityRef.current.add(token.label)
      if (identityRef.current.size >= 4) {
        identityRef.current = new Set()
        fixedPassiveBonus = 400
      }
    }

    setCombo(nextCombo)
    setScore((value) => value + gain + fixedPassiveBonus)
    setStats((current) => ({
      ...current,
      signature: current.signature + (token.signature ? 1 : 0),
      maxCombo: Math.max(current.maxCombo, nextCombo),
      passiveScore: current.passiveScore + multiplierContribution + fixedPassiveBonus,
    }))

    if (hero.id === 'jipai' && nextCombo % 8 === 0) {
      setHealth((value) => Math.min(maxHealth, value + 1))
      setFlash({ text: '满格服务 · 网感 +1', bad: false })
    } else if (fixedPassiveBonus > 0) {
      setFlash({ text: `${hero.passive} +${fixedPassiveBonus}`, bad: false })
    } else {
      setFlash({ text: token.signature ? `本命梗 +${gain}` : `接住了 +${gain}`, bad: false })
    }
    beep('good')
  }, [beep, doubleScore, hero, isInterrupted, maxHealth, phase, timeLeft, upgrades.combo, upgrades.signature])

  const chooseUpgrade = useCallback((upgrade) => {
    if (!upgradeOffer) return
    if (upgrade.id === 'shield') setHealth((value) => value + 1)
    if (upgrade.id === 'cooldown') setCooldowns((items) => items.map((item) => Math.max(0, item - 3)))
    setUpgrades((current) => ({ ...current, [upgrade.id]: (current[upgrade.id] || 0) + 1 }))
    setUpgradeOffer(null)
    setFlash({ text: `强化获得 · ${upgrade.name}`, bad: false })
    beep('skill')
  }, [beep, upgradeOffer])

  const useSkill = useCallback((index) => {
    if (phase !== 'playing' || isInterrupted || cooldowns[index] > 0) return
    const passiveReduction = hero.id === 'dengchao' ? 3 : 0
    const upgradeReduction = (upgrades.cooldown || 0) * 3
    const nextCooldown = Math.max(4, [10, 14, 16][index] - passiveReduction - upgradeReduction)
    setCooldowns((items) => items.map((item, itemIndex) => itemIndex === index ? nextCooldown : item))
    setStats((current) => ({ ...current, skills: current.skills + 1 }))
    beep('skill')

    if (index === 0) {
      const memeTokens = tokens.filter((token) => token.kind === 'meme')
      tokens.forEach((token) => resolvedTokensRef.current.add(token.id))
      const collected = memeTokens.length
      setScore((value) => value + collected * 120)
      setTokens([])
      setFlash({ text: `一口清屏 +${collected * 120}`, bad: false })
    }
    if (index === 1) {
      window.clearTimeout(effectTimersRef.current.freeze)
      setFreeze(true)
      setFlash({ text: '定格 3 秒 · 仍可接梗', bad: false })
      effectTimersRef.current.freeze = window.setTimeout(() => setFreeze(false), 3000)
    }
    if (index === 2) {
      window.clearTimeout(effectTimersRef.current.double)
      setDoubleScore(true)
      setFlash({ text: '双倍梗力 6 秒', bad: false })
      effectTimersRef.current.double = window.setTimeout(() => setDoubleScore(false), 6000)
    }
  }, [beep, cooldowns, hero.id, isInterrupted, phase, tokens, upgrades.cooldown])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (['1', '2', '3'].includes(event.key)) useSkill(Number(event.key) - 1)
      if (event.key === ' ' && phase === 'playing' && !isInterrupted) setPhase('paused')
      else if (event.key === ' ' && phase === 'paused') setPhase('playing')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isInterrupted, phase, useSkill])

  return (
    <main className="game-shell" style={{ '--hero': hero.color, '--hero-accent': hero.accent }}>
      <header className="topbar">
        <Logo />
        <div className="top-stats">
          <div className="stat-block"><span>第 {wave} 波 · {currentWave.name}</span><strong>{timeLeft}<small>秒</small></strong></div>
          <div className="score-block"><span>梗力</span><strong>{score.toString().padStart(4, '0')}</strong></div>
          <div className={`combo-block ${combo >= 5 ? 'is-hot' : ''}`}><span>连击</span><strong>×{combo}</strong></div>
        </div>
        <div className="top-actions">
          <div className="health" aria-label={`剩余${health}点网感`}>
            {healthArray.map((_, index) => <Heart key={index} size={19} fill={index < health ? 'currentColor' : 'none'} className={index < health ? '' : 'is-empty'} />)}
          </div>
          <button className="icon-button" onClick={() => setShowHelp(true)} disabled={Boolean(activeEvent || upgradeOffer)} aria-label="玩法说明"><HelpCircle size={19} /></button>
          <button className="icon-button" onClick={() => setMuted((value) => !value)} aria-label={muted ? '打开声音' : '关闭声音'}><SoundIcon muted={muted} /></button>
          <button
            className="icon-button"
            onClick={() => setPhase((value) => value === 'playing' ? 'paused' : value === 'paused' ? 'playing' : value)}
            disabled={!['playing', 'paused'].includes(phase) || Boolean(activeEvent || upgradeOffer)}
            aria-label={phase === 'paused' ? '继续' : '暂停'}
          >{phase === 'paused' ? <Play size={18} /> : <Pause size={18} />}</button>
        </div>
        <div className="wave-track"><span style={{ width: `${progress}%` }} /></div>
      </header>

      <div className="game-layout">
        <HeroRail selected={hero} onSelect={setHero} disabled={phase !== 'ready'} />

        <section className="arena-wrap">
          <div className={`arena ${freeze ? 'is-frozen' : ''}`}>
            <div className="arena-paper" />
            <div className="arena-title"><span>第 {wave} 波 · {currentWave.name}</span><strong>{currentWave.note}</strong></div>
            <div className="arena-portrait"><Portrait hero={hero} size="giant" active /><div className="quote-bubble">{hero.quote}</div></div>
            <div className="lane-lines"><i /><i /><i /><i /></div>
            {tokens.map((token) => (
              <FallingToken key={token.id} token={token} onHit={hitToken} onMiss={missToken} paused={phase !== 'playing' || isInterrupted} frozen={freeze} />
            ))}
            {flash && <div className={`score-flash ${flash.bad ? 'is-bad' : ''}`}>{flash.text}</div>}
            {doubleScore && <div className="power-banner">×2 双倍梗力</div>}
            {freeze && <div className="power-banner freeze-banner">定格中 · 继续点牌</div>}

            {activeEvent && <SurpriseEvent event={activeEvent} hero={hero} onResolve={resolveEvent} />}
            {upgradeOffer && <UpgradeModal choices={upgradeOffer.choices} onChoose={chooseUpgrade} />}
            {phase === 'ready' && <div className="arena-overlay"><StartModal hero={hero} onStart={startGame} onCloseHelp={() => setShowHelp(false)} showHelp={showHelp} /></div>}
            {showHelp && phase !== 'ready' && <div className="arena-overlay"><StartModal hero={hero} onStart={startGame} onCloseHelp={() => setShowHelp(false)} showHelp /></div>}
            {phase === 'paused' && (
              <div className="arena-overlay">
                <div className="modal-card pause-card"><Pause size={38} /><span className="modal-kicker">休息一下</span><h1>梗先暂停</h1><p>你的网感已经原地保存。</p><button className="primary-button" onClick={() => setPhase('playing')}><Play size={17} /> 继续接梗</button></div>
              </div>
            )}
            {phase === 'result' && <div className="arena-overlay"><ResultModal score={score} stats={stats} hero={hero} bestScore={bestScores[hero.id] || 0} onRestart={startGame} onClose={closeResult} /></div>}
          </div>

          <div className="skill-bar">
            <div className="active-hero-mini"><Portrait hero={hero} size="small" /><div><small>{hero.passive}</small><strong>{hero.name}</strong></div></div>
            <div className="skill-list">
              {hero.skills.map((skill, index) => (
                <SkillButton key={skill} name={skill} index={index} cooldown={cooldowns[index]} onUse={() => useSkill(index)} disabled={phase !== 'playing' || isInterrupted} />
              ))}
            </div>
          </div>
        </section>

        <MissionRail stats={stats} hero={hero} />
      </div>

      <footer className="statusbar">
        <span><i className="status-dot" /> 2026 热梗频道已连接</span>
        <span>45 秒三波 · 局内构筑 · 随机事件</span>
        <span>VOL. 02</span>
      </footer>
    </main>
  )
}

export default App
