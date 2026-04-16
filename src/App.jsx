import { useState } from 'react'
import './App.css'

const LANGUAGE_OPTIONS = [
  { value: 'none', label: 'Choose a language' },
  { value: 'anbn', label: 'Equal number of a and b' },
  { value: 'anbm', label: 'a^n b^m (constraint on n and m)' },
  { value: 'a*b*', label: 'a* b*' },
  { value: 'palindrome', label: 'Palindrome over a and b' },
]

const ANBM_RELATION_OPTIONS = [
  { value: 'eq', label: 'n = m' },
  { value: 'neq', label: 'n ≠ m' },
  { value: 'gt', label: 'n > m' },
  { value: 'none', label: 'No constraint (any n, m ≥ 0)' },
]

function parseAnBmString(input) {
  for (const letter of input) {
    if (letter !== 'a' && letter !== 'b') {
      return null
    }
  }

  let i = 0
  while (i < input.length && input[i] === 'a') {
    i += 1
  }
  const n = i

  while (i < input.length && input[i] === 'b') {
    i += 1
  }

  if (i !== input.length) {
    return null
  }

  return { n, m: input.length - n }
}

function satisfiesAnBmRelation(n, m, relation) {
  switch (relation) {
    case 'eq':
      return n === m
    case 'neq':
      return n !== m
    case 'gt':
      return n > m
    case 'none':
      return true
    default:
      return false
  }
}

function AnBmRelationSelect({ value, onChange }) {
  return (
    <div className="control-group">
      <label htmlFor="anbm-relation" className="control-label">
        Relationship between n and m
      </label>
      <p className="panel-text inline-hint">
        Strings are of the form a^n b^m (all a&apos;s, then all b&apos;s). Pick
        which (n, m) pairs count as being in the language.
      </p>
      <select
        id="anbm-relation"
        className="select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {ANBM_RELATION_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function LanguageSelect({ value, onChange }) {
  return (
    <div className="control-group">
      <label htmlFor="languages" className="control-label">
        Choose a language
      </label>
      <select
        name="languages"
        id="languages"
        value={value}
        onChange={onChange}
        className="select"
      >
        {LANGUAGE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function StringInput({ language, anbmRelation, value, onChange, onValidate, error }) {
  const disabled = !language || language === 'none'

  const anbmHint =
    language === 'anbm'
      ? anbmRelation === 'eq'
        ? ' (e.g. ab, aabb; n must equal m)'
        : anbmRelation === 'neq'
        ? ' (e.g. aab, abb; n must differ from m)'
        : anbmRelation === 'gt'
        ? ' (e.g. aab, aaab; n must exceed m)'
        : ' (e.g. aaabbb, bbb, a; any n, m with a^n b^m shape)'
      : ''

  return (
    <div className="control-group">
      <label className="control-label">
        Input string over a, b
        <span className="hint">
          {language === 'anbn' && ' (e.g. aabb, aaabbb)'}
          {language === 'anbm' && anbmHint}
          {language === 'a*b*' && ' (e.g. aaabbb, a, bbb)'}
          {language === 'palindrome' && ' (e.g. abba, aaa, bab)'}
        </span>
      </label>
      <div className="row">
        <input
          className="text-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Type your string here"
          disabled={disabled}
        />
        <button
          type="button"
          onClick={onValidate}
          disabled={disabled}
          className="primary-button"
        >
          Check & split
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

function SplitControls({
  inputLength,
  splitStart,
  splitEnd,
  onChangeSplitStart,
  onChangeSplitEnd,
}) {
  if (!inputLength) {
    return null
  }

  return (
    <div className="panel">
      <h2 className="panel-title">Choose x, y, z using sliders</h2>
      <p className="panel-text">
        Think of the string as positions from 0 to {inputLength}. The segment
        between the two handles is y, which must be non-empty.
      </p>

      <div className="slider-row">
        <label className="slider-label">
          x | y boundary (index): <strong>{splitStart}</strong>
        </label>
        <input
          type="range"
          min={0}
          max={Math.max(0, inputLength - 1)}
          value={splitStart}
          onChange={(event) =>
            onChangeSplitStart(Number(event.target.value))
          }
        />
      </div>

      <div className="slider-row">
        <label className="slider-label">
          y | z boundary (index): <strong>{splitEnd}</strong>
        </label>
        <input
          type="range"
          min={Math.min(splitStart + 1, inputLength)}
          max={inputLength}
          value={splitEnd}
          onChange={(event) => onChangeSplitEnd(Number(event.target.value))}
        />
      </div>
    </div>
  )
}

function SplitVisualizer({ input, isValid, x, y, z }) {
  if (!input || !isValid) {
    return null
  }

  const annotated = [
    { label: 'x', value: x, className: 'segment-x' },
    { label: 'y', value: y, className: 'segment-y' },
    { label: 'z', value: z, className: 'segment-z' },
  ]

  return (
    <div className="panel">
      <h2 className="panel-title">Current split: x · y · z</h2>
      <div className="segments-row">
        {annotated.map(
          (segment) =>
            segment.value && (
              <div key={segment.label} className="segment">
                <div className={`segment-bar ${segment.className}`}>
                  {segment.value}
                </div>
                <div className="segment-label">{segment.label}</div>
              </div>
            )
        )}
      </div>
    </div>
  )
}

function buildPumpedSegments(x, y, z, k) {
  const copies = Math.max(0, Math.floor(Number(k)) || 0)
  if (copies === 0) {
    return [x, z]
  }
  return [x, ...Array(copies).fill(y), z]
}

const PUMP_K_SLIDER_MAX = 20
const PUMP_K_INPUT_MAX = 99

function PumpKControls({ pumpK, onChangePumpK }) {
  const sliderValue = Math.min(pumpK, PUMP_K_SLIDER_MAX)

  return (
    <div className="pump-k-controls">
      <div className="pump-k-label-row">
        <label className="slider-label" htmlFor="pump-k-slider">
          Pump exponent <strong>k</strong> (number of copies of{' '}
          <strong>y</strong> in xy<sup>k</sup>z)
        </label>
        <span className="pump-k-value">{pumpK}</span>
      </div>
      <input
        id="pump-k-slider"
        type="range"
        min={0}
        max={PUMP_K_SLIDER_MAX}
        value={sliderValue}
        onChange={(event) => onChangePumpK(Number(event.target.value))}
      />
      <div className="pump-k-row2">
        <input
          type="number"
          className="pump-k-number"
          min={0}
          max={PUMP_K_INPUT_MAX}
          value={pumpK}
          onChange={(event) => {
            const raw = Number.parseInt(event.target.value, 10)
            if (Number.isNaN(raw)) {
              onChangePumpK(0)
              return
            }
            onChangePumpK(Math.max(0, Math.min(PUMP_K_INPUT_MAX, raw)))
          }}
        />
        <div className="pump-k-presets">
          {[0, 1, 2, 3, 5].map((preset) => (
            <button
              key={preset}
              type="button"
              className={`preset-chip${pumpK === preset ? ' active' : ''}`}
              onClick={() => onChangePumpK(preset)}
            >
              k = {preset}
            </button>
          ))}
        </div>
      </div>
      <p className="panel-text pump-k-hint">
        Use the slider, type k directly, or tap a preset. For k larger than{' '}
        {PUMP_K_SLIDER_MAX}, use the number field (up to {PUMP_K_INPUT_MAX}).
      </p>
    </div>
  )
}

function PumpResults({
  isValid,
  x,
  y,
  z,
  language,
  membershipOptions,
  pumpK,
  onChangePumpK,
}) {
  if (!isValid || !language || language === 'none' || !y) {
    return null
  }

  const segments = buildPumpedSegments(x, y, z, pumpK)
  const result = checkMembership(language, segments, membershipOptions)

  return (
    <div className="panel">
      <h2 className="panel-title">Pumping y</h2>
      <p className="panel-text">
        We fix x and z and repeat y k times (the word is xy<sup>k</sup>z). If
        the language were regular, every such pumped string would stay in the
        language.
      </p>
      <PumpKControls pumpK={pumpK} onChangePumpK={onChangePumpK} />
      <div className="pump-grid">
        <div className="pump-case pump-case-single">
          <div className="pump-header">
            k = {pumpK}{' '}
            <span className="pump-membership">
              {result === 'in'
                ? '∈ language'
                : result === 'out'
                ? '∉ language'
                : 'unknown'}
            </span>
          </div>
          <div className="pump-string">
            <span className="pump-part pump-x">{segments[0]}</span>
            {segments.slice(1, segments.length - 1).map((seg, index) => (
              <span key={index} className="pump-part pump-y">
                {seg}
              </span>
            ))}
            <span className="pump-part pump-z">
              {segments[segments.length - 1]}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function validateInput(language, input, options = {}) {
  const { anbmRelation = 'eq' } = options

  if (!input) {
    return { isValid: false, message: 'Please enter a string.' }
  }

  if (language === 'none') {
    return { isValid: false, message: 'Please choose a language.' }
  }

  if (language === 'anbm') {
    const parsed = parseAnBmString(input)
    if (!parsed) {
      return {
        isValid: false,
        message:
          "Use only a and b, with all a's before all b's (a^n b^m form).",
      }
    }

    const { n, m } = parsed
    if (!satisfiesAnBmRelation(n, m, anbmRelation)) {
      const relationLabel =
        anbmRelation === 'eq'
          ? 'n must equal m'
          : anbmRelation === 'neq'
          ? 'n must not equal m'
          : anbmRelation === 'gt'
          ? 'n must be greater than m'
          : 'your chosen constraint'
      return {
        isValid: false,
        message: `This string has n = ${n} and m = ${m}, which does not satisfy ${relationLabel}.`,
      }
    }

    return { isValid: true, message: '' }
  }

  if (language === 'anbn') {
    let countA = 0
    let countB = 0

    for (const letter of input) {
      if (letter !== 'a' && letter !== 'b') {
        return { isValid: false, message: 'Use only letters a and b.' }
      }
      if (letter === 'a') {
        countA += 1
      } else if (letter === 'b') {
        countB += 1
      }
    }

    if (countA !== countB) {
      return {
        isValid: false,
        message: 'For this language the counts of a and b must match.',
      }
    }

    return { isValid: true, message: '' }
  }

  if (language === 'a*b*') {
    for (const letter of input) {
      if (letter !== 'a' && letter !== 'b') {
        return { isValid: false, message: 'Use only letters a and b.' }
      }
    }
    return { isValid: true, message: '' }
  }

  if (language === 'palindrome') {
    let start = 0
    let end = input.length - 1

    while (start < end) {
      if (input[start] !== input[end]) {
        return {
          isValid: false,
          message: 'The string must be a palindrome over a and b.',
        }
      }
      start += 1
      end -= 1
    }

    return { isValid: true, message: '' }
  }

  return { isValid: false, message: 'Unsupported language.' }
}

function checkMembership(language, segments, options = {}) {
  const { anbmRelation = 'eq' } = options

  let stringToCheck = ''

  segments.forEach((segment) => {
    stringToCheck += segment
  })

  if (language === 'anbm') {
    const parsed = parseAnBmString(stringToCheck)
    if (!parsed) {
      return 'out'
    }
    return satisfiesAnBmRelation(parsed.n, parsed.m, anbmRelation) ? 'in' : 'out'
  }

  if (language === 'anbn') {
    let countA = 0
    let countB = 0

    for (const letter of stringToCheck) {
      if (letter === 'a') {
        countA += 1
      } else if (letter === 'b') {
        countB += 1
      }
    }

    if (countA === countB) {
      return 'in'
    }
    return 'out'
  }

  if (language === 'a*b*') {
    let seenB = false
    for (const letter of stringToCheck) {
      if (letter !== 'a' && letter !== 'b') {
        return 'out'
      }
      if (letter === 'b') {
        seenB = true
      }
      if (seenB && letter === 'a') {
        return 'out'
      }
    }
    return 'in'
  }

  if (language === 'palindrome') {
    let start = 0
    let end = stringToCheck.length - 1

    while (start < end) {
      if (stringToCheck[start] !== stringToCheck[end]) {
        return 'out'
      }
      start += 1
      end -= 1
    }

    return 'in'
  }

  return 'unknown'
}

function App() {
  const [language, setLanguage] = useState('anbm')
  const [anbmRelation, setAnbmRelation] = useState('eq')
  const [pumpK, setPumpK] = useState(1)
  const [input, setInput] = useState('')
  const [isValid, setIsValid] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [splitErrorMessage, setSplitErrorMessage] = useState('')
  const [x, setX] = useState('')
  const [y, setY] = useState('')
  const [z, setZ] = useState('')
  const [splitStart, setSplitStart] = useState(0)
  const [splitEnd, setSplitEnd] = useState(1)

  const handleLanguageChange = (event) => {
    const next = event.target.value
    setLanguage(next)
    if (next === 'anbm') {
      setAnbmRelation('eq')
    }
    setIsValid(false)
    setErrorMessage('')
    setSplitErrorMessage('')
    setX('')
    setY('')
    setZ('')
    setSplitStart(0)
    setSplitEnd(1)
    setPumpK(1)
  }

  const handleInputChange = (newValue) => {
    setInput(newValue)
    setIsValid(false)
    setErrorMessage('')
    setSplitErrorMessage('')
    setX('')
    setY('')
    setZ('')
    setSplitStart(0)
    setSplitEnd(Math.min(1, newValue.length))
  }

  const membershipOptions =
    language === 'anbm' ? { anbmRelation } : {}

  const handleValidate = () => {
    const { isValid: valid, message } = validateInput(language, input, {
      anbmRelation,
    })
    setIsValid(valid)
    setErrorMessage(message)
    setSplitErrorMessage('')

    if (!valid) {
      setX('')
      setY('')
      setZ('')
      return
    }

    if (input.length === 0) {
      setX('')
      setY('')
      setZ('')
      return
    }

    let start = splitStart
    let end = splitEnd

    if (start < 0) {
      start = 0
    }
    if (start >= input.length) {
      start = input.length - 1
    }

    if (end <= start) {
      end = start + 1
    }
    if (end > input.length) {
      end = input.length
    }

    if (end - start <= 0) {
      setSplitErrorMessage('Segment y must be non-empty.')
      setX('')
      setY('')
      setZ('')
      return
    }

    const xPart = input.slice(0, start)
    const yPart = input.slice(start, end)
    const zPart = input.slice(end)

    setSplitStart(start)
    setSplitEnd(end)
    setX(xPart)
    setY(yPart)
    setZ(zPart)
  }

  return (
    <div className="app-root">
      <header className="app-header">
        <h1>Pumping lemma visualizer</h1>
        <p className="subtitle">
          Split a string into x · y · z and see how pumping y changes membership.
        </p>
      </header>

      <main className="layout">
        <section className="column">
          <LanguageSelect value={language} onChange={handleLanguageChange} />
          {language === 'anbm' && (
            <AnBmRelationSelect
              value={anbmRelation}
              onChange={(value) => {
                setAnbmRelation(value)
                setIsValid(false)
                setErrorMessage('')
                setSplitErrorMessage('')
                setX('')
                setY('')
                setZ('')
              }}
            />
          )}
          <StringInput
            language={language}
            anbmRelation={anbmRelation}
            value={input}
            onChange={handleInputChange}
            onValidate={handleValidate}
            error={errorMessage}
          />
          <SplitControls
            inputLength={input.length}
            splitStart={splitStart}
            splitEnd={splitEnd}
            onChangeSplitStart={setSplitStart}
            onChangeSplitEnd={setSplitEnd}
          />
          {splitErrorMessage && (
            <p className="error below-panel">{splitErrorMessage}</p>
          )}
        </section>

        <section className="column">
          <SplitVisualizer
            input={input}
            isValid={isValid}
            x={x}
            y={y}
            z={z}
          />
          <PumpResults
            isValid={isValid}
            x={x}
            y={y}
            z={z}
            language={language}
            membershipOptions={membershipOptions}
            pumpK={pumpK}
            onChangePumpK={setPumpK}
          />
        </section>
      </main>
    </div>
  )
}

export default App
