// SPDX-License-Identifier: Apache-2.0
// Route "/privacy": Privacy Policy text. Bump TERMS_VERSION in src/lib/legal.ts after a material change.
import Link from 'next/link';
import { Contact, LegalPage, Providers } from '@/components/legal/LegalPage';
import { AnalyticsChoiceButton } from '@/components/analytics/AnalyticsChoiceButton';
import { gaMeasurementId } from '@/lib/analytics';

export const metadata = { title: 'Privacy Policy · Vedcraft' };

export default function PrivacyPage() {
  const analytics = Boolean(gaMeasurementId());
  return <LegalPage title="Privacy Policy and Notice at Collection">
    <p>This policy explains how Vedcraft LLC handles personal information in the hosted Agentic AI Advisor, including your rights under the California Consumer Privacy Act as amended by the California Privacy Rights Act (CCPA).</p>
    <h2>What we collect</h2>
    <ul>
      <li><strong>Identifiers:</strong> name, email address and account ID from your Google or other sign-in.</li>
      <li><strong>Content you provide:</strong> organization name and context, business use cases, assessments, decisions, chat messages and saved memory.</li>
      <li><strong>API keys you connect:</strong> by default these stay in your browser session and pass through our server only to make your requests. If you choose to save them to your account, we store them encrypted, with the connection settings that go with them.</li>
      <li><strong>Prompts you change:</strong> your edits to the app’s prompts in Settings, saved to your account.</li>
      <li><strong>Activity and technical data:</strong> journey progress, acceptance of terms, deletion requests, and server logs and traces.</li>
      <li><strong>Browser storage and cookies:</strong> copies of your workspaces in local storage, and cookies needed for sign-in and to remember acceptance. No advertising cookies.</li>
      {analytics && <li><strong>Usage analytics, only if you allow it:</strong> Google Analytics cookies, pages viewed, interactions such as scrolls and outbound link clicks, referrer, device and browser details, and approximate location. We do not send it your name, email address, account ID or what you enter. <AnalyticsChoiceButton /></li>}
    </ul>
    <p>We do not ask for other sensitive personal information; please do not enter it.</p>
    <h2>How we use it</h2>
    <p>Only to sign you in, run the features you use, keep the service secure, record your agreement and meet legal obligations{analytics && ', and, if you allow analytics, to understand which pages are used'}. We do not use your data for marketing or to train models, and we do not review it except as needed to operate, secure or debug the service or to comply with law.</p>
    <h2>No sale or sharing</h2>
    <p>We do not sell your personal information, or share it for cross-context behavioral advertising, and have not done so in the past 12 months.</p>
    <h2>Third-party providers</h2>
    <p>We disclose data to these providers only as needed to run the service. Which ones are used depends on configuration. Each handles data under its own terms and privacy policy, which we do not control:</p>
    <Providers />
    <h2>Retention</h2>
    <p>Workspace data, edited prompts and saved API keys are kept until you delete them or we retire the demo. You can remove saved keys at any time in Settings. After deletion we keep a record of the acceptance and of the deletion request under a pseudonymous ID, without your email, as evidence of compliance. Provider logs, traces and backups expire under each provider’s own schedule.</p>
    <h2>Your rights</h2>
    <ul>
      <li><strong>Know and get a copy</strong> of your personal information.</li>
      <li><strong>Delete</strong> it.</li>
      <li><strong>Correct</strong> it, by editing your workspace or contacting us.</li>
      <li><strong>Opt out of sale or sharing and limit use of sensitive information</strong>: not applicable, as we do neither.</li>
      <li><strong>No discrimination</strong> for exercising any right.</li>
    </ul>
    <p>Use the <Link href="/account">Privacy page</Link> to download or delete your data yourself. Deletion there covers the application database, including edited prompts, saved API keys, workspace memory and this browser. Memory saved before self-service deletion was introduced, from a browser other than the one you delete from, cannot be matched automatically. To have it removed, to delete your sign-in account, to remove data held in logs or traces, or for any other request, contact <Contact />. We will verify that you control the account and respond within 45 days, or tell you why we need more time. An authorized agent may make a request with your written permission.</p>
    <h2>Children</h2>
    <p>The service is for adults aged 18 and over.</p>
    <h2>Security and changes</h2>
    <p>Saved API keys are encrypted before they are stored, but our server can decrypt them to make your requests. Use keys with limited permissions and spending caps, and revoke a key with its provider if you suspect misuse. No system is completely secure, and this is a demo: enter only data you can afford to have exposed or lost. If this policy changes materially you will be asked to accept the new version.</p>
  </LegalPage>;
}
