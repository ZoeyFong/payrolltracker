import { Lang, UI_TEXT } from "../i18n"

function Footer({ lang }: { lang: Lang }) {
  const t = UI_TEXT[lang]

  return (
    <div className="receipt-footer">
      <div>{t.footerThanks}</div>
      <div className="mt-2 text-xs">{t.footerNote}</div>
    </div>
  )
}

export default Footer
