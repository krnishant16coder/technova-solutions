import { Link } from "react-router-dom";
import { Seo } from "../../components/Seo";
import { PageHero } from "../../components/public/PageHero";
import { useSettings } from "../../context/SettingsContext";
import { formatDate } from "../../lib/utils";

const sections = [
  {
    title: "1. Agreement to these terms",
    body: [
      "By accessing this website you agree to these terms of use. If you do not agree, please do not use the site.",
      "These terms govern use of the website only. Professional services are provided under a separate written agreement that will define scope, fees, timelines, intellectual property and liability.",
    ],
  },
  {
    title: "2. Website content",
    body: [
      "The content on this site is provided for general information. Service descriptions, technical capabilities and delivery approaches are indicative and do not constitute a binding offer.",
      "Case studies, articles and testimonials are published only when they accurately reflect work performed. We do not guarantee that any particular outcome described will be achievable for another project.",
    ],
  },
  {
    title: "3. Inquiries and communications",
    body: [
      "When you submit an inquiry, you confirm that the information provided is accurate and that you are authorised to share it. You agree not to submit confidential material that you are not permitted to disclose.",
      "Submitting an inquiry does not create a client relationship, a contract or an obligation for either party to proceed.",
    ],
  },
  {
    title: "4. Acceptable use",
    body: [
      "You agree not to misuse the site, attempt to gain unauthorised access to any system or account, interfere with availability, submit malicious code, scrape data at a disruptive rate, or use the site to send unlawful, deceptive or harmful content.",
      "We may restrict or block access where we reasonably believe these rules have been breached.",
    ],
  },
  {
    title: "5. Intellectual property",
    body: [
      "The site design, text, graphics, code and branding are owned by us or our licensors and are protected by applicable intellectual property laws. You may view and print pages for your own reference.",
      "You may not reproduce, republish, sell or create derivative works from site content without prior written permission, except where a separate licence applies.",
    ],
  },
  {
    title: "6. Third-party links",
    body: [
      "The site may link to third-party websites or services. We do not control those sites and are not responsible for their content, availability or privacy practices. Links do not imply endorsement.",
    ],
  },
  {
    title: "7. Disclaimers",
    body: [
      "The website is provided on an “as is” and “as available” basis. To the maximum extent permitted by law, we disclaim warranties of merchantability, fitness for a particular purpose, accuracy and non-infringement.",
      "We do not warrant that the site will be uninterrupted, error-free or free of harmful components.",
    ],
  },
  {
    title: "8. Limitation of liability",
    body: [
      "To the maximum extent permitted by law, we are not liable for indirect, incidental, special, consequential or punitive damages, or for loss of profits, revenue, data or goodwill arising from use of the site.",
      "Where liability cannot be excluded, our aggregate liability relating to the website is limited to the amount you paid us for website access, which is zero for public use.",
    ],
  },
  {
    title: "9. Indemnity",
    body: [
      "You agree to indemnify us against claims, losses and costs arising from your breach of these terms or your misuse of the site, to the extent permitted by law.",
    ],
  },
  {
    title: "10. Governing law",
    body: [
      "These terms are governed by the laws applicable in the jurisdiction where the operating company is established, without regard to conflict-of-law rules. Courts in that jurisdiction have exclusive jurisdiction, subject to any mandatory consumer protections.",
    ],
  },
  {
    title: "11. Changes and contact",
    body: [
      "We may update these terms from time to time. The effective date at the top of the page indicates the latest revision. Continued use after changes means you accept the updated terms.",
      "Questions about these terms can be sent using the contact details published on the contact page.",
    ],
  },
];

export function TermsPage() {
  const { settings } = useSettings();

  return (
    <>
      <Seo
        title={`Terms of Service | ${settings.companyName}`}
        description={`Terms of use for the ${settings.companyName} website, including acceptable use, intellectual property and liability.`}
        path="/terms"
      />
      <PageHero
        eyebrow="Legal"
        title="Terms of service"
        description="The rules that apply when you use this website."
      >
        <p className="text-xs text-muted">
          Last updated: {settings.legalLastUpdated ? formatDate(settings.legalLastUpdated) : "December 2026"}
        </p>
      </PageHero>

      <section className="container-page py-14 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm leading-relaxed text-accent">
            This is a general terms template provided with the platform. Before publishing, the business owner should
            have it reviewed by a qualified professional and tailored to the operating entity and jurisdiction.
          </div>

          <div className="mt-10 space-y-10">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="font-display text-xl font-semibold text-white">{section.title}</h2>
                <div className="mt-3 space-y-3 text-sm leading-7 text-white/75">
                  {section.body.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-line bg-surface/60 p-6">
            <h2 className="font-display text-lg font-semibold text-white">Need to get in touch?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Use the{" "}
              <Link to="/contact" className="text-accent underline underline-offset-4">
                contact form
              </Link>
              {settings.email ? (
                <>
                  {" "}
                  or email{" "}
                  <a href={`mailto:${settings.email}`} className="text-accent underline underline-offset-4">
                    {settings.email}
                  </a>
                </>
              ) : null}
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
