// SPDX-License-Identifier: Apache-2.0
// Route "/terms": Terms and Conditions text. Bump TERMS_VERSION in src/lib/legal.ts after a material change.
import Link from 'next/link';
import { Contact, LegalPage, Providers } from '@/components/legal/LegalPage';

export const metadata = { title: 'Terms and Conditions · Vedcraft' };

export default function TermsPage() {
  return <LegalPage title="Terms and Conditions">
    <p>These terms govern your use of the hosted Agentic AI Advisor operated by Vedcraft LLC (“Vedcraft”, “we”). By accepting them you agree to them. If you do not agree, do not use the service.</p>
    <h2>1. Demo and experimentation only</h2>
    <p>The service is offered free of charge for demonstration, learning and experimentation. It is not intended for production use or as a system of record. We may change, suspend or end it, and delete stored data, at any time without notice. Keep your own copy of anything you need.</p>
    <h2>2. Open-source software</h2>
    <p>The source code is licensed separately under the Apache License 2.0. These terms apply to the hosted service and do not limit your rights under that license. If someone else runs a copy of the software, they are responsible for it, not Vedcraft.</p>
    <h2>3. Not professional advice</h2>
    <p>Business cases, ROI figures, maturity assessments, architecture suggestions and AI-generated text are estimates and may be wrong or incomplete. They are not financial, legal, security or other professional advice. You are responsible for verifying them before relying on them.</p>
    <h2>4. Your data and your responsibility</h2>
    <ul>
      <li>You decide what to enter, and you are solely responsible for it and for having the right to provide it.</li>
      <li>Do not enter trade secrets, confidential employer or client information, passwords, health, financial-account, government-ID or other sensitive personal information, or personal information about other people.</li>
      <li>API keys or databases that you connect are yours; you are responsible for their security, cost and contents. Saving a key to your account is optional and at your own risk.</li>
      <li>Do not use the service unlawfully, attack it, or try to access another person’s data.</li>
    </ul>
    <h2>5. Third-party providers</h2>
    <p>The service relies on third-party providers that process and may store your data under their own terms and privacy policies. Which ones are used depends on configuration:</p>
    <Providers />
    <p>We do not control these providers. To the fullest extent permitted by law, Vedcraft is not responsible for their acts, omissions, security, availability, retention or use of data.</p>
    <h2>6. No warranty</h2>
    <p>THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE”, WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, ACCURACY, SECURITY AND NON-INFRINGEMENT.</p>
    <h2>7. Limitation of liability</h2>
    <p>TO THE FULLEST EXTENT PERMITTED BY LAW, VEDCRAFT AND ITS MEMBERS, EMPLOYEES AND CONTRIBUTORS ARE NOT LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES, OR FOR LOSS OF DATA, PROFITS OR BUSINESS. OUR TOTAL LIABILITY FOR ALL CLAIMS RELATING TO THE SERVICE WILL NOT EXCEED US $100.</p>
    <h2>8. Indemnity</h2>
    <p>You agree to defend and indemnify Vedcraft against claims, losses and reasonable expenses arising from the data you provide, your use of the service or your breach of these terms.</p>
    <h2>9. Governing law</h2>
    <p>These terms are governed by the laws of the State of California, without regard to conflict-of-law rules, and disputes are heard in the state or federal courts located in California. Nothing here limits rights that cannot be waived under applicable law.</p>
    <h2>10. Changes and contact</h2>
    <p>If these terms change materially you will be asked to accept the new version. See also the <Link href="/privacy">Privacy Policy</Link>. Questions: <Contact />.</p>
  </LegalPage>;
}
