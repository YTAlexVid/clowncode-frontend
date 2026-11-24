import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import FormField from './FormField';
import MessageBubble from './chat/MessageBubble';
import LoginPage from '../pages/LoginPage';
import CatalogPage from '../pages/CatalogPage';
import { checkHealth, getCurrentUser, getTasks } from '../api/client';

vi.mock('../api/client', () => ({
  MOCK_AUTH: true, API_URL: '/api', login: vi.fn(), getCurrentUser: vi.fn().mockResolvedValue({ username: 'demo' }),
  checkHealth: vi.fn().mockResolvedValue({ mock: true }),
  getTasks: vi.fn().mockResolvedValue([{ id: 1, title: 'Arrays task', difficulty: 'Easy', topic: 'Arrays' }, { id: 2, title: 'Hard task', difficulty: 'Hard', topic: 'Trees' }]),
}));
afterEach(cleanup);
beforeEach(() => {
  checkHealth.mockResolvedValue({ mock: true });
  getCurrentUser.mockResolvedValue({ username: 'demo' });
  getTasks.mockResolvedValue([{ id: 1, title: 'Arrays task', difficulty: 'Easy', topic: 'Arrays' }, { id: 2, title: 'Hard task', difficulty: 'Hard', topic: 'Trees' }]);
});

it('associates field errors with the input', () => {
  render(<FormField id="email" label="Email" error="Invalid email" />);
  expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Invalid email');
});

it('shows the sender and text for incoming messages', () => {
  render(<MessageBubble message={{ username: 'Ann', text: 'Hello', created_at: '2026-11-23T12:00:00Z' }} own={false} />);
  expect(screen.getByText('Ann')).toBeInTheDocument();
  expect(screen.getByText('Hello')).toBeInTheDocument();
});

it('validates an invalid login before submitting', async () => {
  render(<MemoryRouter><LoginPage /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
  expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
});

it('filters the loaded task catalog by difficulty', async () => {
  render(<MemoryRouter><CatalogPage /></MemoryRouter>);
  expect(await screen.findByText('Arrays task')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Hard' }));
  await waitFor(() => expect(screen.queryByText('Arrays task')).not.toBeInTheDocument());
  expect(screen.getByText('Hard task')).toBeInTheDocument();
});
