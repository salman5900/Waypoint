# Bento Cockpit Visual Architecture and Perspective Schedule Deck

## Context & Decision
The desktop Bento Cockpit previously used flat SaaS-style widgets with fluorescent green badges and a cramped horizontal schedule scroller. To create a tactile, luxury travel feel, we introduced a tertiary **Golden Hour Amber** (`#F59E0B`) accent for ratings and culinary highlights, aligned flight tickets to an **Origin-to-Destination bookend** layout, and adopted a **Perspective Schedule Deck** where upcoming daily stops stack in 3D depth to the right of the active card.

## Consequences & Boundaries
- Primary call-to-actions strictly retain the signature **Waypoint Blue Gradient** (`#2563eb` → `#0284c7`); amber is never used for primary action buttons.
- Fluorescent green is deprecated and purged from the design system across light and dark modes.
- The 3D perspective deck uses hardware-accelerated CSS transforms (`perspective`, `rotateY`, `translate3d`) with spring transitions, allowing interactive navigation either via the front card's advance trigger or by tapping directly on peeking background cards.
