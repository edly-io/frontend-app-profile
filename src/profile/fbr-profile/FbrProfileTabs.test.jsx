import React from 'react';
import {
  fireEvent, render, screen, waitFor,
} from '@testing-library/react';
import { getAuthenticatedHttpClient } from '@edx/frontend-platform/auth';
import { IntlProvider } from '@edx/frontend-platform/i18n';
import FbrProfileTabs from './FbrProfileTabs';
import { getMyTrainingsUrl } from './TrainingsPanel';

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

const MY_TRAININGS_URL = getMyTrainingsUrl();

const TRAINING = {
  paypeople_id: 17,
  training_name: 'Quasi Judicial Function',
  program_type: null,
  institute: 'Directorate of Training & Research',
  city: 'Lahore',
  country: 'Pakistan',
  from_date: '2003-09-15T00:00:00Z',
  to_date: '2003-09-20T00:00:00Z',
  batch: null,
  status: 'Completed',
  marks: 'NULL',
};

const renderTabs = () => render(
  <IntlProvider locale="en">
    <FbrProfileTabs profile={PROFILE} onProfileUpdated={jest.fn()} />
  </IntlProvider>,
);

const httpError = status => Object.assign(new Error(`HTTP ${status}`), { response: { status } });

const mockTrainings = (response) => {
  http.get.mockImplementation(url => (
    url === MY_TRAININGS_URL ? response : Promise.reject(httpError(404))
  ));
};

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

it('lists the user\'s own trainings on the Trainings tab', async () => {
  mockTrainings(Promise.resolve({ data: [TRAINING] }));
  renderTabs();
  fireEvent.click(screen.getByRole('tab', { name: 'Trainings' }));

  const row = await screen.findByRole('row', { name: /Quasi Judicial Function/ });
  expect(row).toHaveTextContent('Directorate of Training & Research');
  expect(row).toHaveTextContent('Completed');
  expect(row).toHaveTextContent('NULL');
  expect(http.get).toHaveBeenCalledWith(MY_TRAININGS_URL);
});

it('says so when the user has no trainings on record', async () => {
  mockTrainings(Promise.resolve({ data: [] }));
  renderTabs();
  fireEvent.click(screen.getByRole('tab', { name: 'Trainings' }));

  expect(await screen.findByText('No trainings on record.')).toBeInTheDocument();
});

it('does not claim there are no trainings while they are still loading', async () => {
  mockTrainings(new Promise(() => {}));
  renderTabs();
  fireEvent.click(screen.getByRole('tab', { name: 'Trainings' }));

  expect(await screen.findByRole('status')).toHaveTextContent('Loading trainings...');
  expect(screen.queryByText('No trainings on record.')).not.toBeInTheDocument();
});

it('shows an error instead of an empty list when trainings fail to load', async () => {
  mockTrainings(Promise.reject(httpError(500)));
  renderTabs();
  fireEvent.click(screen.getByRole('tab', { name: 'Trainings' }));

  expect(await screen.findByText('Unable to load your trainings. Please try again later.')).toBeInTheDocument();
  expect(screen.queryByText('No trainings on record.')).not.toBeInTheDocument();
});

it('shows training dates as calendar dates', async () => {
  const undated = {
    ...TRAINING, paypeople_id: 18, from_date: null, to_date: null,
  };
  mockTrainings(Promise.resolve({ data: [TRAINING, undated] }));
  renderTabs();
  fireEvent.click(screen.getByRole('tab', { name: 'Trainings' }));

  const [, datedRow, undatedRow] = await screen.findAllByRole('row');
  expect(datedRow).toHaveTextContent('9/15/2003');
  expect(datedRow).toHaveTextContent('9/20/2003');
  expect(datedRow).not.toHaveTextContent('T00:00');
  expect(undatedRow).toHaveTextContent('Quasi Judicial Function');
});
