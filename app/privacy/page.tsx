export default function PrivacyPage() {
  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-8 max-w-[600px] mx-auto">
        <h1 className="text-[26px] font-bold tracking-tight mb-6">Privacy Policy</h1>
        <p className="text-[12px] text-[var(--text-tertiary)] mb-6">Last updated: February 2026</p>

        <div className="space-y-5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">1. Information We Collect</h2>
            <p>When you create an account, we collect your name, email address, and profile photo from your Google or Apple account. When you use the app, we collect:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Clock-in data: which bars you visit, when, and with whom</li>
              <li>Photos you choose to upload</li>
              <li>Captions and drink counts you enter</li>
              <li>Friend connections you make</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">2. How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Provide the SF Clock-In service and features</li>
              <li>Display your activity to friends in the social feed</li>
              <li>Show bar statistics and visit history</li>
              <li>Send notifications about friend requests and activity</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">3. Data Sharing</h2>
            <p>We do not sell your personal information. Your clock-in activity is visible to other users of the app. Your email address is not shared publicly.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">4. Data Storage</h2>
            <p>Your data is stored securely on Supabase servers in the United States. Photos are stored in encrypted cloud storage. We use industry-standard security measures to protect your data.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">5. Data Deletion</h2>
            <p>You can delete your account at any time from the Profile page. This permanently removes all your data including clock-ins, photos, friend connections, and profile information. This action cannot be undone.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">6. Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Google Sign-In and Apple Sign-In for authentication</li>
              <li>Supabase for database and file storage</li>
              <li>OpenStreetMap for map data</li>
              <li>Vercel for hosting</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">7. Age Requirement</h2>
            <p>SF Clock-In is intended for users who are 21 years of age or older. By using this app, you confirm that you are of legal drinking age.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">8. Changes to This Policy</h2>
            <p>We may update this policy from time to time. We will notify users of significant changes through the app.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">9. Contact</h2>
            <p>For questions about this privacy policy, contact us at sfclockin@gmail.com.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
