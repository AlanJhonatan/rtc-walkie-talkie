export interface Participant {
  id: string;
  name: string;
  role: 'Host' | 'Listening';
  online: boolean;
}

export interface Channel {
  id: string;
  code: string;
  name: string;
  description: string;
  activity: string;
  locked: boolean;
  participants: Participant[];
}

export const MOCK_CHANNELS: Channel[] = [
  {
    id: 'ch-1',
    code: 'CH-104',
    name: 'Dispatch Alpha',
    description: 'Main coordination channel for local field teams.',
    activity: 'Active now',
    locked: false,
    participants: [
      { id: 'p-1', name: 'Maya', role: 'Host', online: true },
      { id: 'p-2', name: 'Liam', role: 'Listening', online: true },
      { id: 'p-3', name: 'Noah', role: 'Listening', online: true },
    ],
  },
  {
    id: 'ch-2',
    code: 'CH-208',
    name: 'Night Watch',
    description: 'Private perimeter check-in and overnight updates.',
    activity: '2m ago',
    locked: true,
    participants: [
      { id: 'p-4', name: 'Elena', role: 'Host', online: true },
      { id: 'p-5', name: 'Marcus', role: 'Listening', online: true },
    ],
  },
  {
    id: 'ch-3',
    code: 'CH-312',
    name: 'Trail Crew',
    description: 'Open frequency for trail runners and hikers.',
    activity: 'Active now',
    locked: false,
    participants: [
      { id: 'p-6', name: 'Sam', role: 'Host', online: true },
      { id: 'p-7', name: 'Chloe', role: 'Listening', online: true },
      { id: 'p-8', name: 'Owen', role: 'Listening', online: true },
      { id: 'p-9', name: 'Zoe', role: 'Listening', online: true },
    ],
  },
  {
    id: 'ch-4',
    code: 'CH-419',
    name: 'Basecamp Ops',
    description: 'Restricted logistics and supply coordination.',
    activity: '5m ago',
    locked: true,
    participants: [
      { id: 'p-10', name: 'Devon', role: 'Host', online: true },
    ],
  },
  {
    id: 'ch-5',
    code: 'CH-501',
    name: 'City Cyclists',
    description: 'Casual traffic and route alerts across downtown.',
    activity: 'Active now',
    locked: false,
    participants: [
      { id: 'p-11', name: 'Nora', role: 'Host', online: true },
      { id: 'p-12', name: 'Eli', role: 'Listening', online: true },
    ],
  },
  {
    id: 'ch-6',
    code: 'CH-609',
    name: 'Studio Backstage',
    description: 'Stage cues and lighting crew comms.',
    activity: '1m ago',
    locked: true,
    participants: [
      { id: 'p-13', name: 'Kai', role: 'Host', online: true },
      { id: 'p-14', name: 'Tess', role: 'Listening', online: true },
      { id: 'p-15', name: 'Jude', role: 'Listening', online: true },
    ],
  },
];
