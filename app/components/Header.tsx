import { CURRENCY_SYMBOLS } from "../constant"
import { Lang, UI_TEXT } from "../i18n"
import { Currency } from "../types"

interface HeaderProps {
  lang?: Lang
  currency?: Currency
  onToggleLang?: () => void
}

function Header({ lang = "en", currency = "USD", onToggleLang }: HeaderProps) {
  const t = UI_TEXT[lang]

  return (
    <>
      <div className="brand">
        <div className="brand-mark">{CURRENCY_SYMBOLS[currency]}</div>
        <div className="brand-main">
          <div className="brand-name">PAYROLL RECEIPT</div>
          <div className="brand-sub">{t.headerSubtitle}</div>
        </div>
        {onToggleLang && (
          <button type="button" onClick={onToggleLang} className="brand-toggle">
            {t.langToggle}
          </button>
        )}
      </div>
      <div className="brand-welcome">{t.welcome}</div>
    </>
  )
}

export default Header
