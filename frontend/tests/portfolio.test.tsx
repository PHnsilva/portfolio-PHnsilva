import { describe, it, expect } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { I18nProvider } from '../src/i18n/I18nProvider';
import { publicCollections } from '../src/data/collections.generated';

function mount(path = '/') {
  window.history.replaceState(null, '', path);
  return render(
    <I18nProvider>
      <App />
    </I18nProvider>,
  );
}
describe('Portfolio visitor journeys', () => {
  it('keeps collection cards above the filters and shows only the selected collection', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    const filters = screen.getByRole('group', { name: 'Filtrar coleções' });
    const cards = screen.getByRole('group', { name: 'Selecionar coleção' });
    const collections = within(cards).getAllByRole('button');
    expect(collections).toHaveLength(5);
    expect(container.querySelectorAll('.catalog-collection')).toHaveLength(1);
    for (const collection of collections) {
      expect(
        collection.compareDocumentPosition(filters) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    expect(
      within(cards).getByRole('button', { name: 'Aplicações' }).getAttribute('aria-pressed'),
    ).toBe('true');
    const team = within(filters).getByRole('button', { name: 'Filtrar coleções: Em equipe' });
    await user.click(team);
    await user.click(screen.getByRole('button', { name: /Serviços e Integrações/ }));
    expect(screen.getByRole('group', { name: 'Filtrar coleções' })).toBe(filters);
    expect(team.getAttribute('aria-pressed')).toBe('true');
    expect(
      within(cards).getByRole('button', { name: 'Aplicações' }).getAttribute('aria-pressed'),
    ).toBe('false');
    expect(
      within(cards)
        .getByRole('button', { name: /Serviços e Integrações/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(container.querySelectorAll('.catalog-collection')).toHaveLength(1);
  });

  it('separates public app links, technologies and team contributions in the selected project', async () => {
    const user = userEvent.setup();
    mount();
    const link = document.querySelector('a[href="https://calendar-mate.vercel.app"]');
    const entry = link?.closest('li');
    expect(entry?.textContent).toContain('Tecnologias do projeto');
    expect(entry?.textContent).toContain('Google Calendar');
    expect(entry?.textContent).not.toContain('Minha contribuição');
    expect(entry?.querySelector('a[href="https://github.com/PHnsilva/CalendarMate"]')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Meritum/ }));
    const teamEntry = document
      .querySelector('a[href="https://github.com/PHnsilva/Meritum"]')
      ?.closest('li');
    expect(teamEntry?.textContent).toContain('Minha contribuição');
  });
  it('opens applications first and replaces the expanded collection and project on selection', async () => {
    const user = userEvent.setup();
    mount();
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen
        .getByRole('img', { name: 'Retrato de Pedro Henrique Silva Vargas' })
        .getAttribute('src'),
    ).toBe('/images/pedro-hero.jpeg');
    expect(document.querySelectorAll('.catalog-collection')).toHaveLength(1);
    expect(document.querySelector('.catalog-subsection')).toBeNull();
    expect(screen.getByRole('button', { name: /Aplicações/ }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(
      screen.getByRole('button', { name: /Serviços e Integrações/ }).getAttribute('aria-pressed'),
    ).toBe('false');
    expect(document.querySelectorAll('.catalog-projects > li')).toHaveLength(
      publicCollections[0].subcategories.reduce((n, section) => n + section.projects.length, 0),
    );
    expect(document.querySelectorAll('.catalog-project-body')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: /Meritum/ }));
    expect(document.querySelectorAll('.catalog-project-body')).toHaveLength(1);
    expect(screen.getByRole('button', { name: /CalendarMate/ }).getAttribute('aria-expanded')).toBe(
      'false',
    );
    await user.click(screen.getByRole('button', { name: /Serviços e Integrações/ }));
    expect(screen.getByRole('button', { name: /Aplicações/ }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    expect(screen.getByRole('button', { name: /SlothBridge/ }).getAttribute('aria-expanded')).toBe(
      'true',
    );
    expect(document.querySelectorAll('.catalog-project-body')).toHaveLength(1);
    expect(document.querySelector('.project-card')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('opens a case study and returns to the correct home section from its header', async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: /Meritum/ }));
    await user.click(screen.getByRole('link', { name: 'Ver detalhes de Meritum' }));
    expect(screen.getByRole('heading', { name: 'Minha participação' })).toBeTruthy();
    expect(window.location.pathname).toBe('/projetos/meritum');
    expect(screen.getByRole('link', { name: /Ver código/ })).toBeTruthy();
    await user.click(screen.getByRole('link', { name: 'Contato' }));
    expect(window.location.pathname).toBe('/');
    expect(window.location.hash).toBe('#contato');
    expect(screen.getByRole('heading', { name: 'Onde me encontrar' })).toBeTruthy();
  });
  it('supports direct project URLs and unknown routes without blank pages', () => {
    const view = mount('/projetos/calendar-mate');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('CalendarMate.');
    expect(screen.getByRole('link', { name: /Ver código/ }).getAttribute('href')).toBe(
      'https://github.com/PHnsilva/CalendarMate',
    );
    view.unmount();
    mount('/projetos/unknown');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Um caminho');
    expect(screen.getByRole('link', { name: /Voltar ao início/ })).toBeTruthy();
  });
  it('translates home and case studies, persists the selection and updates the document language', async () => {
    const user = userEvent.setup();
    const view = mount();
    await user.click(screen.getByRole('button', { name: 'Switch to English' }));
    expect(screen.getByText('Software development')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'View projects' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('portfolio.lang')).toBe('en');
    await user.click(screen.getByRole('button', { name: /Services & Integrations/ }));
    await user.click(screen.getByRole('link', { name: 'Explore SlothBridge' }));
    expect(screen.getByRole('heading', { name: 'The approach' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'My contribution' })).toBeNull();
    view.unmount();
    mount('/projetos/meritum');
    expect(screen.getByRole('heading', { name: 'The problem' })).toBeTruthy();
  });
  it('ignores invalid stored language preferences', () => {
    localStorage.setItem('portfolio.lang', 'invalid');
    mount();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Pedro Silva.');
    expect(screen.getByText('Desenvolvimento de software')).toBeTruthy();
    expect(document.documentElement.lang).toBe('pt-BR');
  });
  it('closes the mobile menu with Escape, restores focus and closes after navigation', async () => {
    const user = userEvent.setup();
    mount();
    const menu = screen.getByRole('button', { name: /Menu/ });
    await user.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    await user.keyboard('{Escape}');
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);
    await user.click(menu);
    await user.click(screen.getByRole('link', { name: 'Projetos' }));
    expect(menu.getAttribute('aria-expanded')).toBe('false');
  });
  it('keeps the game optional, allows closing and can reopen cleanly', async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: 'Pixel break' }));
    await waitFor(() => expect(screen.getByRole('dialog').hasAttribute('open')).toBe(true));
    expect(screen.getByRole('heading', { name: 'Pixel racer' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Começar' }));
    expect(screen.getByRole('button', { name: 'Virar à esquerda' }).hasAttribute('disabled')).toBe(
      false,
    );
    await user.click(screen.getByRole('button', { name: 'Pausar' }));
    expect(screen.getByText('Em pausa')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByText('Na pista')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Fechar jogo' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Jogar um pouco' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
  it('filters individual and team work within the collections', async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: 'Filtrar coleções: Individual' }));
    expect(screen.getByRole('link', { name: 'Ver detalhes de CalendarMate' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Ver detalhes de Meritum' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Filtrar coleções: Em equipe' }));
    expect(
      screen
        .getByRole('button', { name: 'Filtrar coleções: Em equipe' })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByRole('link', { name: 'Ver detalhes de Meritum' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Ver detalhes de CalendarMate' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Filtrar coleções: Todos' }));
    expect(screen.getByRole('link', { name: 'Ver detalhes de CalendarMate' })).toBeTruthy();
  });
  it('filters collections by participation and academic context together', async () => {
    const user = userEvent.setup();
    const { container } = mount();
    const filters = screen.getByRole('group', { name: 'Filtrar coleções' });
    await user.click(within(filters).getByRole('button', { name: 'Filtrar coleções: Em equipe' }));
    await user.click(within(filters).getByRole('button', { name: 'Acadêmicos' }));
    const entries = [...container.querySelectorAll('.catalog-project-heading')];
    expect(entries.some((entry) => entry.textContent?.includes('Meritum'))).toBe(true);
    expect(
      entries.every((entry) => {
        const project = publicCollections[0].subcategories
          .flatMap((section) => section.projects)
          .find((item) => entry.textContent?.includes(item.name));
        return project?.teamProject === true && project.academic === true;
      }),
    ).toBe(true);
    expect(container.querySelector('.catalog-project-body')?.textContent).toContain('Acadêmico');
  });
  it('provides real contact links and protects external browsing', () => {
    mount();
    expect(screen.getByRole('link', { name: 'phnsilva1@gmail.com' }).getAttribute('href')).toBe(
      'mailto:phnsilva1@gmail.com',
    );
    for (const anchor of document.querySelectorAll('a[target="_blank"]')) {
      expect(anchor.getAttribute('rel')).toContain('noopener');
      expect(anchor.getAttribute('href')).toMatch(/^https:\/\//);
    }
  });
});
