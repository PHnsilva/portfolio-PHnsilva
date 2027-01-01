// Captures are matched by repository, so a renamed display title cannot select another project.
export const catalogPreviews: Record<string, { src: string; kind: 'deployed' | 'local' }> = {
  'phnsilva/calendarmate': { src: '/images/projects/calendar-mate.jpg', kind: 'deployed' },
  'phnsilva/slothsignal': { src: '/images/projects/sloth-signal.jpg', kind: 'deployed' },
  'phnsilva/meritum': { src: '/images/projects/meritum-login.png', kind: 'local' },
  'phnsilva/slothbridge': { src: '/images/projects/sloth-bridge.png', kind: 'local' },
};
