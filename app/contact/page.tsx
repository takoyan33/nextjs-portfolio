import type { Metadata } from "next"

import { ContactForm } from "@/app/contact/_containers/contact-form"
import { Breadcrumb, LowerTitle } from "@/components/ui"
import "@/styles/page/_contact.scss"
import { PATH } from "@/utils/path"

export const metadata: Metadata = {
  title: "To You Design - Contact",
}

const Contact = () => {
  return (
    <main>
      <div className="max_width">
        <Breadcrumb items={[{ name: "Contact", link: PATH.CONTACT }]} />
      </div>
      <LowerTitle title="お問い合わせ" enTitle="contact" />
      <div className="max_width">
        <ContactForm />
      </div>
    </main>
  )
}

export default Contact
