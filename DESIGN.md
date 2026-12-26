---
version: alpha
name: Vedcraft Agentic AI Advisor
description: A calm, decision-oriented advisory workspace for enterprise agentic AI, with cool grey surfaces, one signal blue and editorial hierarchy.
colors:
  primary: "#2454ff"
  primary-hover: "#173bb8"
  primary-light: "#6d92ff"
  primary-container: "#e7edff"
  on-primary: "#f7f8fa"
  success: "#0e9384"
  success-container: "#dff3ef"
  warning: "#a56a00"
  warning-container: "#fff2d8"
  chart-indigo: "#4338ca"
  surface: "#e8e9ec"
  card: "#f7f8fa"
  outline: "#cbcdd4"
  outline-subtle: "#dfe1e6"
  on-surface: "#12151c"
  on-surface-secondary: "#565a66"
  on-surface-muted: "#7b808d"
  dark:
    primary: "#6d92ff"
    primary-hover: "#9db4ff"
    primary-container: "#1b2b5f"
    on-primary: "#0d1016"
    success: "#35b5a4"
    success-container: "#123e3a"
    warning: "#f0bd61"
    warning-container: "#3b2d16"
    surface: "#0d1016"
    card: "#141922"
    outline: "#262b36"
    outline-subtle: "#303744"
    on-surface: "#eceef2"
    on-surface-secondary: "#c3c8d3"
    on-surface-muted: "#98a0b0"
typography:
  display:
    fontFamily: Space Grotesk
    fontSize: 50px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: -0.04em
  display-mobile:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: -0.04em
  headline:
    fontFamily: Space Grotesk
    fontSize: 23px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.025em
  title:
    fontFamily: Space Grotesk
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.55
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.7
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.65
  eyebrow:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0.14em
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 9px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0.1em
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 40px
  page-gutter: 24px
  page-gutter-wide: 40px
components:
  app-header:
    backgroundColor: "{colors.card}"
    textColor: "{colors.on-surface}"
    height: 56px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 12px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 8px
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: 28px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 10px
  badge:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: 4px
  status-success:
    backgroundColor: "{colors.success-container}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
  status-warning:
    backgroundColor: "{colors.warning-container}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
  copilot-launcher:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    padding: 12px
  copilot-panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    width: 430px
    height: 650px
  chat-message-user:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 12px
  chat-message-assistant:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 12px
---

# Vedcraft Agentic AI Advisor

## Overview

An advisory workspace for enterprise architects, technology leaders and sponsors deciding where to apply agentic AI. It should read like a well-edited consulting report that happens to be interactive: calm, precise and evidence-first. Every screen leads to a decision, a plan or an artifact.

The product has four journeys, always in this order: **use cases and business case**, **maturity assessment**, **agent platform design**, and **software AI factory**.

Screens to design:

- **Dashboard:** eyebrow, large headline, one-line lead, optional setup banner, a two-column grid of four numbered journey cards, then a collapsible list of saved workspaces.
- **Workspace:** header with the organization name and a key figure on the right, underline tabs, a left list of items and a right detail pane.
- **Guided journey:** a step-by-step flow under a dark header bar.
- **VC Advisor:** a floating pill button at bottom right that opens a chat panel, with a full-screen mode and conversation history.
- **Settings:** a panel for AI provider, keys and integrations.

## Colors

Cool greys carry the interface. One signal blue marks what can be acted on.

- **Primary (#2454ff):** buttons, links, active tabs, progress bars and focus rings. Do not use it as decoration.
- **Surface (#e8e9ec) and Card (#f7f8fa):** the page is darker than its cards, so cards lift by tone. Do not use pure white.
- **On-surface (#12151c, #565a66, #7b808d):** primary text, supporting text, then metadata. Muted grey is for short labels only, never for paragraphs.
- **Success (#0e9384) and Warning (#a56a00):** maturity, availability and risk status. Always pair the color with a text label.
- **Dark theme:** use the `dark` group. Blue becomes lighter (#6d92ff) and takes dark text.

## Typography

Three roles, three families, shared with vedcraft.com.

- **Space Grotesk** for headings and figures: semibold with tight tracking on large sizes.
- **Inter** for body text and controls.
- **JetBrains Mono** for eyebrows, step numbers and small uppercase labels. This is the product's signature detail; use it for wayfinding, not for sentences.

Product screens are dense: 14px for card copy and 12px in chat and forms. Reserve the display size for the dashboard headline.

## Layout

- Centered column: 1180px for the dashboard, 1240px for workspaces, 1440px for the app header.
- Gutters of 24px on mobile and 40px on wider screens.
- Spacing follows a 4px base. Cards sit 16px apart; page sections 40px apart.
- Journey cards go from one column to two at 768px. Workspace panes stack on mobile, and tabs scroll horizontally.
- Keep long text within about 780px.

## Elevation & Depth

Depth comes from tone and a 1px outline first, shadow second.

- Resting cards: outline and a very soft shadow.
- Hovered journey cards: lift 2px, blue outline, medium shadow.
- Floating VC Advisor panel and dialogs: large shadow. Only floating layers get one.
- No gradients, glows or glass effects.

## Shapes

Rounded but restrained: 8px for buttons and inputs, 12px for chat bubbles, 16px for cards and panels. Full pills are for badges, step numbers, filter chips and the VC Advisor launcher.

## Motion & Micro-interaction

Short and functional: about 150ms color, border and shadow transitions, a 300ms fill on progress bars, and the 2px card lift. No entrance animations or looping effects. Respect reduced-motion settings.

## Voice & Content Strategy

- Plain, direct sentences written to the reader: "Find the opportunities worth pursuing and turn them into a business case."
- Buttons start with a verb: "Build use cases", "Measure maturity", "Open Settings".
- Say what the reader leaves with: "You will leave with · Capability baseline and priority gaps".
- Label financial figures as scenario estimates, and separate facts from assumptions.
- Cite sources as a list at the end of a VC Advisor answer.
- When something is missing, say what to do next, not which variable is unset.

## Components

- **App header:** sticky, 56px, bottom outline. Vedcraft logo, `vedcraft` wordmark and product name on the left, using `VedcraftBrand`; Workspaces, Settings, Privacy and Log out on the right.
- **Journey card:** round numbered marker, optional "Start here" badge, headline, purpose, divider, outcome label and a text action with an arrow. The recommended card has a blue outline.
- **Setup banner:** shown when no AI key is set. A 2px blue outline on the blue container color, a title, one sentence, an "Open Settings" button and a short note on how the key is handled.
- **Tabs:** text in Space Grotesk with a 3px blue underline on the active tab.
- **Master-detail list:** number, name, short description, a status dot and a value badge. The selected row is highlighted.
- **VC Advisor panel:** title and controls on top, scrolling messages, then an "AI settings" link, the "Search Agentic Knowledge Base" checkbox (on by default, home page only) and an input with a Send button. User messages are blue-tinted and inset from the left; answers are neutral and inset from the right. Empty state offers three starter questions.
- **Inputs:** outlined; focus shows a blue border with a soft 3px blue ring.

## Do's and Don'ts

**Do**

- Keep one primary action per view.
- Use numbering to show the order of journeys and steps.
- Design light and dark themes together.
- Keep visible keyboard focus and 4.5:1 text contrast.
- Show loading, empty and error states.

**Don't**

- Add a second accent hue for emphasis; green and amber mean status only.
- Use consulting-firm or vendor branding in the product chrome.
- Use stock photos, robot imagery or decorative gradients.
- Put long text in uppercase mono or muted grey.
