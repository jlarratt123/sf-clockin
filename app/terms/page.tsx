export default function TermsPage() {
  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-8 max-w-[600px] mx-auto">
        <h1 className="text-[26px] font-bold tracking-tight mb-6">Terms of Service</h1>
        <p className="text-[12px] text-[var(--text-tertiary)] mb-6">Last updated: February 2026</p>

        <div className="space-y-5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">1. Acceptance of Terms</h2>
            <p>By downloading, installing, or using SF Clock-In, you agree to these Terms of Service. If you do not agree, do not use the app.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">2. Eligibility</h2>
            <p>You must be at least 21 years of age to use SF Clock-In. By using the app, you represent and warrant that you are of legal drinking age in your jurisdiction.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">3. User Accounts</h2>
            <p>You are responsible for maintaining the security of your account. You agree to provide accurate information and to not create accounts for others without permission.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">4. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Post offensive, harmful, or inappropriate content</li>
              <li>Impersonate other users</li>
              <li>Use the app for any unlawful purpose</li>
              <li>Attempt to access other users&apos; accounts</li>
              <li>Use automated means to access the service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">5. Content</h2>
            <p>You retain ownership of content you post (photos, captions). By posting, you grant SF Clock-In a license to display that content within the app. We may remove content that violates these terms.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">6. Responsible Drinking</h2>
            <p>SF Clock-In is a social app for sharing bar experiences. We do not encourage excessive drinking. Please drink responsibly and never drink and drive. If you or someone you know has a drinking problem, contact SAMHSA at 1-800-662-4357.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">7. Disclaimer</h2>
            <p>SF Clock-In is provided &ldquo;as is&rdquo; without warranties of any kind. Bar information (hours, location) may not be accurate. We are not responsible for the accuracy of venue data from OpenStreetMap.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">8. Limitation of Liability</h2>
            <p>SF Clock-In shall not be liable for any indirect, incidental, or consequential damages arising from your use of the app.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">9. Termination</h2>
            <p>We may suspend or terminate your account if you violate these terms. You may delete your account at any time.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">10. Contact</h2>
            <p>For questions about these terms, contact us at sfclockin@gmail.com.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
