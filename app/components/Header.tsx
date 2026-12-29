import { Lang, UI_TEXT } from "../i18n"

interface HeaderProps {
  lang?: Lang
  onToggleLang?: () => void
}

function Header({ lang = "en", onToggleLang }: HeaderProps) {
  const t = UI_TEXT[lang]

  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <div className="text-2xl font-bold mb-2">PAYROLL RECEIPT</div>
        <div className="text-sm text-gray-600">{t.headerSubtitle}</div>
      </div>
      {onToggleLang && (
        <button
          type="button"
          onClick={onToggleLang}
          className="text-xs underline shrink-0 cursor-pointer"
        >
          {t.langToggle}
        </button>
      )}
    </div>
  )
}

export default Header
