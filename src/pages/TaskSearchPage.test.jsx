import { cleanup, render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import TaskSearchPage from './TaskSearchPage';
import { LanguageProvider } from '../i18n/LanguageProvider';
import { searchTasks, getLanguagePreference, saveLanguagePreference } from '../api/client';

vi.mock(import('../api/auth'), async (importOriginal) => ({
  ...(await importOriginal()),
  getToken: () => null,
}));

vi.mock('../api/client', () => ({
  searchTasks: vi.fn(),
  getLanguagePreference: vi.fn().mockResolvedValue({ language: 'en' }),
  saveLanguagePreference: vi.fn().mockResolvedValue({}),
  getCurrentUser: vi.fn(),
  checkHealth: vi.fn().mockResolvedValue({ mock: true }),
  USE_MOCK: true,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  document.documentElement.lang = 'en';
});

it('submits search filters and shows a translated empty result', async () => {
  getLanguagePreference.mockResolvedValue({ language: 'en' });
  saveLanguagePreference.mockResolvedValue({});
  searchTasks.mockResolvedValue({ total: 0, items: [] });
  render(<LanguageProvider><MemoryRouter><TaskSearchPage /></MemoryRouter></LanguageProvider>);
  const language = screen.getByLabelText('Language');
  await waitFor(() => expect(language).toBeEnabled());
  fireEvent.change(language, { target: { value: 'be' } });
  await screen.findByText('Задач не знойдзена');
  expect(saveLanguagePreference).toHaveBeenCalledWith('be');
  expect(document.documentElement.lang).toBe('be');
  fireEvent.change(screen.getByLabelText('Словы з задачы'), { target: { value: 'Масіў' } });
  fireEvent.change(screen.getByLabelText('Катэгорыя'), { target: { value: 'Arrays' } });
  fireEvent.click(screen.getByRole('button', { name: 'Пошук', exact: true }));
  await waitFor(() => expect(searchTasks).toHaveBeenLastCalledWith(
    expect.objectContaining({ q: 'Масіў', topic: 'Arrays', skip: 0 }), expect.anything()
  ));
});
