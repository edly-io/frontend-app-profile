import React from 'react';
import {
  fireEvent, render, screen, waitFor,
} from '@testing-library/react';
import { getAuthenticatedHttpClient } from '@edx/frontend-platform/auth';
import FbrProfileTabs from './FbrProfileTabs';

jest.mock('@edx/frontend-platform/auth', () => ({ getAuthenticatedHttpClient: jest.fn() }));
jest.mock('../biodata/apiConfig', () => ({ getBiodataEndpointUrl: path => `/api/${path}` }));
jest.mock('../biodata/BiodataProfileSections', () => () => null);

const PROFILE = {
  id: 7,
  name: 'Ayesha Khan',
  email: 'ayesha@example.com',
  mobile: '+923001234567',
  roles: ['trainee'],
};

const http = { get: jest.fn(), patch: jest.fn(), post: jest.fn() };

const renderTabs = () => render(<FbrProfileTabs profile={PROFILE} onProfileUpdated={jest.fn()} />);

beforeEach(() => {
  jest.clearAllMocks();
  getAuthenticatedHttpClient.mockReturnValue(http);
  http.get.mockRejectedValue({ response: { status: 404 } });
});

it('renders the sections as tabs with one selected and arrow-key movement', () => {
  renderTabs();
  const profileTab = screen.getByRole('tab', { name: 'Your Profile' });
  const editTab = screen.getByRole('tab', { name: 'Edit Request' });
  expect(screen.getByRole('tablist', { name: 'Profile sections' })).toBeInTheDocument();
  expect(profileTab).toHaveAttribute('aria-selected', 'true');
  expect(editTab).toHaveAttribute('aria-selected', 'false');
  expect(profileTab.tagName).toBe('BUTTON');
  expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', profileTab.id);

  profileTab.focus();
  fireEvent.keyDown(profileTab, { key: 'ArrowRight' });
  expect(editTab).toHaveAttribute('aria-selected', 'true');
  expect(editTab).toHaveFocus();
});

it('announces the Edit Request result, not only that it is loading', async () => {
  renderTabs();
  fireEvent.click(screen.getByRole('tab', { name: 'Edit Request' }));
  await waitFor(() => expect(screen.getAllByRole('status')[0]).toHaveTextContent('You have not submitted an edit request yet.'));
});

it('rejects an invalid mobile number without saving or clearing it', async () => {
  renderTabs();
  fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
  const mobile = screen.getByRole('textbox', { name: 'Mobile' });
  fireEvent.change(mobile, { target: { value: '12ab' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(http.patch).not.toHaveBeenCalled();
  expect(mobile).toHaveValue('12ab');
  expect(mobile).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByText('Enter a mobile number in the format +923001234567.')).toBeInTheDocument();
  await waitFor(() => expect(mobile).toHaveFocus());
});
