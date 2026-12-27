// SPDX-License-Identifier: Apache-2.0
// Route "/": redirects to the dashboard.
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/dashboard');
}
