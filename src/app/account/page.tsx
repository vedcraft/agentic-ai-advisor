// SPDX-License-Identifier: Apache-2.0
// Route "/account": download or delete your data.
import { PrivacyControls } from '@/components/legal/PrivacyControls';

export const metadata = { title: 'Your data · Vedcraft' };

export default function AccountPage() {
  return <PrivacyControls />;
}
