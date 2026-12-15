import { defineMessages } from '@edx/frontend-platform/i18n';

const messages = defineMessages({
  tabLabel: {
    id: 'profile.fbr.trainings.tab',
    defaultMessage: 'Trainings',
    description: 'Label of the profile tab listing the user\'s PayPeople training records',
  },
  title: {
    id: 'profile.fbr.trainings.title',
    defaultMessage: 'Trainings',
    description: 'Heading of the panel listing the user\'s PayPeople training records',
  },
  loading: {
    id: 'profile.fbr.trainings.loading',
    defaultMessage: 'Loading trainings...',
    description: 'Shown while the user\'s training records are loading',
  },
  loadError: {
    id: 'profile.fbr.trainings.loadError',
    defaultMessage: 'Unable to load your trainings. Please try again later.',
    description: 'Shown when the user\'s training records could not be loaded',
  },
  empty: {
    id: 'profile.fbr.trainings.empty',
    defaultMessage: 'No trainings on record.',
    description: 'Shown when the user has no PayPeople training records',
  },
  columnTraining: {
    id: 'profile.fbr.trainings.column.training',
    defaultMessage: 'Training',
    description: 'Column header: training name',
  },
  columnProgramType: {
    id: 'profile.fbr.trainings.column.programType',
    defaultMessage: 'Program type',
    description: 'Column header: training program type',
  },
  columnInstitute: {
    id: 'profile.fbr.trainings.column.institute',
    defaultMessage: 'Institute',
    description: 'Column header: institute that ran the training',
  },
  columnCity: {
    id: 'profile.fbr.trainings.column.city',
    defaultMessage: 'City',
    description: 'Column header: city where the training took place',
  },
  columnCountry: {
    id: 'profile.fbr.trainings.column.country',
    defaultMessage: 'Country',
    description: 'Column header: country where the training took place',
  },
  columnFrom: {
    id: 'profile.fbr.trainings.column.from',
    defaultMessage: 'From',
    description: 'Column header: training start date',
  },
  columnTo: {
    id: 'profile.fbr.trainings.column.to',
    defaultMessage: 'To',
    description: 'Column header: training end date',
  },
  columnBatch: {
    id: 'profile.fbr.trainings.column.batch',
    defaultMessage: 'Batch',
    description: 'Column header: training batch',
  },
  columnStatus: {
    id: 'profile.fbr.trainings.column.status',
    defaultMessage: 'Status',
    description: 'Column header: training status',
  },
  columnMarks: {
    id: 'profile.fbr.trainings.column.marks',
    defaultMessage: 'Marks',
    description: 'Column header: marks obtained in the training',
  },
});

export default messages;
