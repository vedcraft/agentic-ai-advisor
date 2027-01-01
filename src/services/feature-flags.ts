// SPDX-License-Identifier: Apache-2.0
/** Client-visible build flag for the optional decision trace panel. */
export const TECHNICAL_DETAILS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_TECHNICAL_DETAILS === 'true';

/** Expose the assessment engine picker and local diagnostics only when opted in. */
export const ASSESSMENT_DEV_MODE = process.env.NEXT_PUBLIC_ASSESSMENT_DEV_MODE === 'true';
