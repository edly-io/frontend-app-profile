import React, { useEffect, useState } from 'react';
import { ensureConfig, getConfig } from '@edx/frontend-platform';
import { getAuthenticatedHttpClient } from '@edx/frontend-platform/auth';
import { useIntl } from '@edx/frontend-platform/i18n';
import { Alert, Card, DataTable } from '@openedx/paragon';

import messages from './TrainingsPanel.messages';

ensureConfig(['LMS_BASE_URL'], 'Trainings panel');

const MY_TRAININGS_PATH = '/fbr/api/integrations/v1/trainings/me/';

export const getMyTrainingsUrl = () => `${getConfig().LMS_BASE_URL}${MY_TRAININGS_PATH}`;

// PayPeople sends dates without a time zone and the backend stores them as UTC
// midnight; formatting in UTC keeps the calendar date PayPeople sent.
const DATE_FORMAT = { timeZone: 'UTC' };

const TrainingsPanel = () => {
  const intl = useIntl();
  const [trainings, setTrainings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadTrainings = async () => {
      try {
        const { data } = await getAuthenticatedHttpClient().get(getMyTrainingsUrl());
        if (isMounted) { setTrainings(Array.isArray(data) ? data : []); }
      } catch (error) {
        if (isMounted) { setHasLoadError(true); }
      } finally {
        if (isMounted) { setIsLoading(false); }
      }
    };
    loadTrainings();
    return () => { isMounted = false; };
  }, []);

  const formatDate = ({ value }) => (value ? intl.formatDate(value, DATE_FORMAT) : null);

  const columns = [
    { Header: intl.formatMessage(messages.columnTraining), accessor: 'training_name' },
    { Header: intl.formatMessage(messages.columnProgramType), accessor: 'program_type' },
    { Header: intl.formatMessage(messages.columnInstitute), accessor: 'institute' },
    { Header: intl.formatMessage(messages.columnCity), accessor: 'city' },
    { Header: intl.formatMessage(messages.columnCountry), accessor: 'country' },
    { Header: intl.formatMessage(messages.columnFrom), accessor: 'from_date', Cell: formatDate },
    { Header: intl.formatMessage(messages.columnTo), accessor: 'to_date', Cell: formatDate },
    { Header: intl.formatMessage(messages.columnBatch), accessor: 'batch' },
    { Header: intl.formatMessage(messages.columnStatus), accessor: 'status' },
    { Header: intl.formatMessage(messages.columnMarks), accessor: 'marks' },
  ];

  const renderBody = () => {
    if (isLoading) {
      return (
        <>
          <div role="status" className="sr-only">{intl.formatMessage(messages.loading)}</div>
          <div className="text-muted" aria-hidden="true">{intl.formatMessage(messages.loading)}</div>
        </>
      );
    }
    if (hasLoadError) {
      return (
        <Alert variant="danger" dismissible={false} show>
          {intl.formatMessage(messages.loadError)}
        </Alert>
      );
    }
    return (
      <DataTable columns={columns} data={trainings} itemCount={trainings.length}>
        <DataTable.Table />
        <DataTable.EmptyTable content={intl.formatMessage(messages.empty)} />
      </DataTable>
    );
  };

  return (
    <Card className="shadow-sm">
      <Card.Section>
        <h2 className="h3 mb-4">{intl.formatMessage(messages.title)}</h2>
        {renderBody()}
      </Card.Section>
    </Card>
  );
};

export default TrainingsPanel;
