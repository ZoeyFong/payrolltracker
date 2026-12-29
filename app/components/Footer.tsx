import { Lang, UI_TEXT } from "../i18n"

interface FooterProps {
  lang: Lang
  note: string
}

function Footer({ lang, note }: FooterProps) {
  const t = UI_TEXT[lang]

  return (
    <div className="receipt-notes">
      <div>{note}</div>
      <div>{t.footerThanks}</div>
      <div>{t.footerNote}</div>
    </div>
  )
}

export default Footer
