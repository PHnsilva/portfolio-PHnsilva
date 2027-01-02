// Captures are matched by repository, so a renamed display title cannot select another project.
export const catalogPreviews: Record<
  string,
  { src: string; kind: 'deployed' | 'local' | 'example' }
> = {
  'phnsilva/calendarmate': { src: '/images/projects/calendar-mate.jpg', kind: 'deployed' },
  'phnsilva/slothsignal': { src: '/images/projects/sloth-signal.jpg', kind: 'deployed' },
  'phnsilva/meritum': { src: '/images/projects/meritum-login.png', kind: 'local' },
  'phnsilva/slothbridge': { src: '/images/projects/sloth-bridge.png', kind: 'local' },
  'phnsilva/vrummautomoveis': { src: '/images/projects/vrumm-landing.png', kind: 'local' },
  'phnsilva/nodiagramn': { src: '/images/projects/nodiagramn-deployment.png', kind: 'example' },
  'phnsilva/dodocx': { src: '/images/projects/dodocx-architecture.png', kind: 'example' },
};
