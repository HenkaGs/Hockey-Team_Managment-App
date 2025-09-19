import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const STORAGE_KEYS = {
  TEAMS: 'hockey-app-teams',
  PLAYERS: 'hockey-app-players',
  EVENTS: 'hockey-app-events',
  EVENT_REGISTRATIONS: 'hockey-app-event-registrations',
};

// Types
export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  startDate: number; // timestamp
  endDate: number; // timestamp
  imageUrl: string | null;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  maxTeams: number;
  registeredTeams: number;
  createdAt: number;
  updatedAt: number;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  teamId: string;
  registrationDate: number;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
}

export interface Team {
  id: string;
  name: string;
  division: string;
  logoUrl: string | null;
  coach: string;
  manager: string;
  contactEmail: string;
  contactPhone: string;
  players: number;
  wins: number;
  losses: number;
  createdAt: number;
  updatedAt: number;
}

export interface Player {
  id: string;
  teamId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  jerseyNumber: string;
  position: string;
  nationality: string;
  height: string;
  weight: string;
  email: string;
  phone: string;
  photoUrl: string | null;
  createdAt: number;
  updatedAt: number;
}

// Team operations
export const getTeams = async (): Promise<Team[]> => {
  try {
    const teamsJson = await AsyncStorage.getItem(STORAGE_KEYS.TEAMS);
    return teamsJson ? JSON.parse(teamsJson) : [];
  } catch (error) {
    console.error('Error getting teams:', error);
    return [];
  }
};

export const saveTeam = async (team: Omit<Team, 'id' | 'players' | 'wins' | 'losses' | 'createdAt' | 'updatedAt'>): Promise<Team> => {
  try {
    const teams = await getTeams();
    
    const newTeam: Team = {
      ...team,
      id: Date.now().toString(),
      players: 0,
      wins: 0,
      losses: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    const updatedTeams = [...teams, newTeam];
    await AsyncStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(updatedTeams));
    
    return newTeam;
  } catch (error) {
    console.error('Error saving team:', error);
    throw new Error('Failed to save team');
  }
};

export const updateTeam = async (updatedTeam: Partial<Team> & { id: string }): Promise<Team> => {
  try {
    const teams = await getTeams();
    const teamIndex = teams.findIndex(team => team.id === updatedTeam.id);
    
    if (teamIndex === -1) {
      throw new Error('Team not found');
    }
    
    const team = teams[teamIndex];
    const newTeam: Team = {
      ...team,
      ...updatedTeam,
      updatedAt: Date.now(),
    };
    
    teams[teamIndex] = newTeam;
    await AsyncStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(teams));
    
    return newTeam;
  } catch (error) {
    console.error('Error updating team:', error);
    throw new Error('Failed to update team');
  }
};

export const deleteTeam = async (teamId: string): Promise<void> => {
  try {
    const teams = await getTeams();
    const filteredTeams = teams.filter(team => team.id !== teamId);
    
    await AsyncStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(filteredTeams));
    
    // Also delete all players associated with this team
    const players = await getPlayers();
    const filteredPlayers = players.filter(player => player.teamId !== teamId);
    await AsyncStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(filteredPlayers));
  } catch (error) {
    console.error('Error deleting team:', error);
    throw new Error('Failed to delete team');
  }
};

export const getTeamById = async (teamId: string): Promise<Team | null> => {
  try {
    const teams = await getTeams();
    return teams.find(team => team.id === teamId) || null;
  } catch (error) {
    console.error('Error getting team by ID:', error);
    return null;
  }
};

// Player operations
export const getPlayers = async (): Promise<Player[]> => {
  try {
    const playersJson = await AsyncStorage.getItem(STORAGE_KEYS.PLAYERS);
    return playersJson ? JSON.parse(playersJson) : [];
  } catch (error) {
    console.error('Error getting players:', error);
    return [];
  }
};

export const getPlayersByTeamId = async (teamId: string): Promise<Player[]> => {
  try {
    const players = await getPlayers();
    return players.filter(player => player.teamId === teamId);
  } catch (error) {
    console.error('Error getting players by team ID:', error);
    return [];
  }
};

export const savePlayer = async (player: Omit<Player, 'id' | 'createdAt' | 'updatedAt'>): Promise<Player> => {
  try {
    const players = await getPlayers();
    
    const newPlayer: Player = {
      ...player,
      id: Date.now().toString(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    const updatedPlayers = [...players, newPlayer];
    await AsyncStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(updatedPlayers));
    
    // Update team player count
    const teams = await getTeams();
    const teamIndex = teams.findIndex(team => team.id === player.teamId);
    
    if (teamIndex !== -1) {
      teams[teamIndex].players += 1;
      teams[teamIndex].updatedAt = Date.now();
      await AsyncStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(teams));
    }
    
    return newPlayer;
  } catch (error) {
    console.error('Error saving player:', error);
    throw new Error('Failed to save player');
  }
};

export const updatePlayer = async (updatedPlayer: Partial<Player> & { id: string }): Promise<Player> => {
  try {
    const players = await getPlayers();
    const playerIndex = players.findIndex(player => player.id === updatedPlayer.id);
    
    if (playerIndex === -1) {
      throw new Error('Player not found');
    }
    
    const player = players[playerIndex];
    const newPlayer: Player = {
      ...player,
      ...updatedPlayer,
      updatedAt: Date.now(),
    };
    
    players[playerIndex] = newPlayer;
    await AsyncStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
    
    return newPlayer;
  } catch (error) {
    console.error('Error updating player:', error);
    throw new Error('Failed to update player');
  }
};

export const deletePlayer = async (playerId: string): Promise<void> => {
  try {
    const players = await getPlayers();
    const playerToDelete = players.find(player => player.id === playerId);
    
    if (!playerToDelete) {
      throw new Error('Player not found');
    }
    
    const teamId = playerToDelete.teamId;
    const filteredPlayers = players.filter(player => player.id !== playerId);
    
    await AsyncStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(filteredPlayers));
    
    // Update team player count
    const teams = await getTeams();
    const teamIndex = teams.findIndex(team => team.id === teamId);
    
    if (teamIndex !== -1) {
      teams[teamIndex].players = Math.max(0, teams[teamIndex].players - 1);
      teams[teamIndex].updatedAt = Date.now();
      await AsyncStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(teams));
    }
  } catch (error) {
    console.error('Error deleting player:', error);
    throw new Error('Failed to delete player');
  }
};

export const getPlayerById = async (playerId: string): Promise<Player | null> => {
  try {
    const players = await getPlayers();
    return players.find(player => player.id === playerId) || null;
  } catch (error) {
    console.error('Error getting player by ID:', error);
    return null;
  }
};

// Event operations
export const getEvents = async (): Promise<Event[]> => {
  try {
    const eventsJson = await AsyncStorage.getItem(STORAGE_KEYS.EVENTS);
    return eventsJson ? JSON.parse(eventsJson) : [];
  } catch (error) {
    console.error('Error getting events:', error);
    return [];
  }
};

export const getEventById = async (eventId: string): Promise<Event | null> => {
  try {
    const events = await getEvents();
    return events.find(event => event.id === eventId) || null;
  } catch (error) {
    console.error('Error getting event by ID:', error);
    return null;
  }
};

export const saveEvent = async (event: Omit<Event, 'id' | 'registeredTeams' | 'createdAt' | 'updatedAt'>): Promise<Event> => {
  try {
    const events = await getEvents();
    
    const newEvent: Event = {
      ...event,
      id: Date.now().toString(),
      registeredTeams: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    const updatedEvents = [...events, newEvent];
    await AsyncStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(updatedEvents));
    
    return newEvent;
  } catch (error) {
    console.error('Error saving event:', error);
    throw new Error('Failed to save event');
  }
};

export const updateEvent = async (updatedEvent: Partial<Event> & { id: string }): Promise<Event> => {
  try {
    const events = await getEvents();
    const eventIndex = events.findIndex(event => event.id === updatedEvent.id);
    
    if (eventIndex === -1) {
      throw new Error('Event not found');
    }
    
    const event = events[eventIndex];
    const newEvent: Event = {
      ...event,
      ...updatedEvent,
      updatedAt: Date.now(),
    };
    
    events[eventIndex] = newEvent;
    await AsyncStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
    
    return newEvent;
  } catch (error) {
    console.error('Error updating event:', error);
    throw new Error('Failed to update event');
  }
};

export const deleteEvent = async (eventId: string): Promise<void> => {
  try {
    const events = await getEvents();
    const filteredEvents = events.filter(event => event.id !== eventId);
    
    await AsyncStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(filteredEvents));
    
    // Also delete all registrations for this event
    const registrations = await getEventRegistrations();
    const filteredRegistrations = registrations.filter(reg => reg.eventId !== eventId);
    await AsyncStorage.setItem(STORAGE_KEYS.EVENT_REGISTRATIONS, JSON.stringify(filteredRegistrations));
  } catch (error) {
    console.error('Error deleting event:', error);
    throw new Error('Failed to delete event');
  }
};

// Event Registration operations
export const getEventRegistrations = async (): Promise<EventRegistration[]> => {
  try {
    const registrationsJson = await AsyncStorage.getItem(STORAGE_KEYS.EVENT_REGISTRATIONS);
    return registrationsJson ? JSON.parse(registrationsJson) : [];
  } catch (error) {
    console.error('Error getting event registrations:', error);
    return [];
  }
};

export const getEventRegistrationsByEventId = async (eventId: string): Promise<EventRegistration[]> => {
  try {
    const registrations = await getEventRegistrations();
    return registrations.filter(reg => reg.eventId === eventId);
  } catch (error) {
    console.error('Error getting registrations by event ID:', error);
    return [];
  }
};

export const getEventRegistrationsByTeamId = async (teamId: string): Promise<EventRegistration[]> => {
  try {
    const registrations = await getEventRegistrations();
    return registrations.filter(reg => reg.teamId === teamId);
  } catch (error) {
    console.error('Error getting registrations by team ID:', error);
    return [];
  }
};

export const getRegisteredTeamsForEvent = async (eventId: string): Promise<Team[]> => {
  try {
    const registrations = await getEventRegistrationsByEventId(eventId);
    const teams = await getTeams();
    
    return teams.filter(team => 
      registrations.some(reg => reg.teamId === team.id && reg.status === 'approved')
    );
  } catch (error) {
    console.error('Error getting registered teams for event:', error);
    return [];
  }
};

export const getEventsForTeam = async (teamId: string): Promise<Event[]> => {
  try {
    const registrations = await getEventRegistrationsByTeamId(teamId);
    const events = await getEvents();
    
    return events.filter(event => 
      registrations.some(reg => reg.eventId === event.id && reg.status === 'approved')
    );
  } catch (error) {
    console.error('Error getting events for team:', error);
    return [];
  }
};

export const registerTeamForEvent = async (eventId: string, teamId: string, notes?: string): Promise<EventRegistration> => {
  try {
    // Check if event exists
    const event = await getEventById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check if team exists
    const team = await getTeamById(teamId);
    if (!team) {
      throw new Error('Team not found');
    }
    
    // Check if already registered
    const registrations = await getEventRegistrations();
    const existingRegistration = registrations.find(
      reg => reg.eventId === eventId && reg.teamId === teamId
    );
    
    if (existingRegistration) {
      throw new Error('Team is already registered for this event');
    }
    
    // Create new registration
    const newRegistration: EventRegistration = {
      id: Date.now().toString(),
      eventId,
      teamId,
      registrationDate: Date.now(),
      status: 'pending',
      notes,
    };
    
    // Save registration
    const updatedRegistrations = [...registrations, newRegistration];
    await AsyncStorage.setItem(STORAGE_KEYS.EVENT_REGISTRATIONS, JSON.stringify(updatedRegistrations));
    
    // Update event registered teams count
    await updateEvent({
      id: eventId,
      registeredTeams: event.registeredTeams + 1,
    });
    
    return newRegistration;
  } catch (error) {
    console.error('Error registering team for event:', error);
    throw error;
  }
};

export const updateEventRegistration = async (registrationId: string, status: 'pending' | 'approved' | 'rejected', notes?: string): Promise<EventRegistration> => {
  try {
    const registrations = await getEventRegistrations();
    const registrationIndex = registrations.findIndex(reg => reg.id === registrationId);
    
    if (registrationIndex === -1) {
      throw new Error('Registration not found');
    }
    
    const registration = registrations[registrationIndex];
    const updatedRegistration: EventRegistration = {
      ...registration,
      status,
      notes: notes !== undefined ? notes : registration.notes,
    };
    
    registrations[registrationIndex] = updatedRegistration;
    await AsyncStorage.setItem(STORAGE_KEYS.EVENT_REGISTRATIONS, JSON.stringify(registrations));
    
    return updatedRegistration;
  } catch (error) {
    console.error('Error updating event registration:', error);
    throw error;
  }
};

export const cancelEventRegistration = async (registrationId: string): Promise<void> => {
  try {
    const registrations = await getEventRegistrations();
    const registration = registrations.find(reg => reg.id === registrationId);
    
    if (!registration) {
      throw new Error('Registration not found');
    }
    
    // Get the event to update its count
    const event = await getEventById(registration.eventId);
    if (event && registration.status === 'approved') {
      await updateEvent({
        id: event.id,
        registeredTeams: Math.max(0, event.registeredTeams - 1),
      });
    }
    
    // Remove the registration
    const filteredRegistrations = registrations.filter(reg => reg.id !== registrationId);
    await AsyncStorage.setItem(STORAGE_KEYS.EVENT_REGISTRATIONS, JSON.stringify(filteredRegistrations));
  } catch (error) {
    console.error('Error canceling event registration:', error);
    throw error;
  }
};

// Utility to initialize with sample data if needed
export const initializeSampleData = async (): Promise<void> => {
  try {
    const teams = await getTeams();
    const players = await getPlayers();
    const events = await getEvents();
    const registrations = await getEventRegistrations();
    
    // Only initialize if no data exists
    if (teams.length === 0 && players.length === 0 && events.length === 0 && registrations.length === 0) {
      // Sample teams
      const sampleTeams: Team[] = [
        {
          id: '1',
          name: 'Windhoek Warriors',
          division: 'Men\'s Premier',
          logoUrl: 'https://i.ibb.co/YQfgMVK/windhoek-warriors.png',
          coach: 'John Smith',
          manager: 'Michael Johnson',
          contactEmail: 'warriors@example.com',
          contactPhone: '+264 61 123 4567',
          players: 18,
          wins: 12,
          losses: 4,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          id: '2',
          name: 'Swakopmund Sharks',
          division: 'Women\'s Premier',
          logoUrl: 'https://i.ibb.co/7yCfLWH/swakopmund-sharks.png',
          coach: 'Sarah Williams',
          manager: 'Emma Brown',
          contactEmail: 'sharks@example.com',
          contactPhone: '+264 64 987 6543',
          players: 16,
          wins: 10,
          losses: 6,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ];
      
      await AsyncStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(sampleTeams));
      
      // Sample players
      const samplePlayers: Player[] = [
        {
          id: '1',
          teamId: '1',
          firstName: 'David',
          lastName: 'Nakamwe',
          dateOfBirth: '1995-05-15',
          jerseyNumber: '10',
          position: 'Forward',
          nationality: 'Namibian',
          height: '182',
          weight: '78',
          email: 'david@example.com',
          phone: '+264 81 123 4567',
          photoUrl: 'https://i.ibb.co/YQfgMVK/player1.png',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          id: '2',
          teamId: '1',
          firstName: 'Thomas',
          lastName: 'Shilongo',
          dateOfBirth: '1997-08-23',
          jerseyNumber: '7',
          position: 'Midfielder',
          nationality: 'Namibian',
          height: '175',
          weight: '70',
          email: 'thomas@example.com',
          phone: '+264 81 234 5678',
          photoUrl: 'https://i.ibb.co/7yCfLWH/player2.png',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ];
      
      await AsyncStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(samplePlayers));
      
      // Sample events
      const now = Date.now();
      const day = 24 * 60 * 60 * 1000; // 1 day in milliseconds
      
      const sampleEvents: Event[] = [
        {
          id: '1',
          title: 'National Championship',
          description: 'The premier hockey tournament in Namibia, featuring the top teams from across the country competing for the national title.',
          location: 'Windhoek Stadium',
          startDate: now + (14 * day), // 2 weeks from now
          endDate: now + (16 * day),   // 2 weeks + 2 days from now
          imageUrl: 'https://images.pexels.com/photos/6646175/pexels-photo-6646175.jpeg',
          status: 'upcoming',
          maxTeams: 16,
          registeredTeams: 0,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: '2',
          title: 'Regional Qualifiers',
          description: 'Regional qualifying matches that will determine which teams advance to the National Tournament later this year.',
          location: 'Oshakati Sports Complex',
          startDate: now + (7 * day),  // 1 week from now
          endDate: now + (8 * day),    // 1 week + 1 day from now
          imageUrl: 'https://images.pexels.com/photos/6646108/pexels-photo-6646108.jpeg',
          status: 'upcoming',
          maxTeams: 12,
          registeredTeams: 0,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: '3',
          title: 'Coastal Cup',
          description: 'Annual tournament held in coastal cities of Namibia. This year\'s event was hosted in Swakopmund with teams from across the country participating.',
          location: 'Swakopmund Stadium',
          startDate: now - (30 * day),  // 30 days ago
          endDate: now - (29 * day),    // 29 days ago
          imageUrl: 'https://images.pexels.com/photos/6668020/pexels-photo-6668020.jpeg',
          status: 'completed',
          maxTeams: 10,
          registeredTeams: 10,
          createdAt: now - (60 * day),
          updatedAt: now - (29 * day),
        },
      ];
      
      await AsyncStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(sampleEvents));
      
      // Sample registrations
      const sampleRegistrations: EventRegistration[] = [
        {
          id: '1',
          eventId: '3', // Coastal Cup (past event)
          teamId: '1',  // Windhoek Warriors
          registrationDate: now - (45 * day),
          status: 'approved',
        },
        {
          id: '2',
          eventId: '3', // Coastal Cup (past event)
          teamId: '2',  // Swakopmund Sharks
          registrationDate: now - (50 * day),
          status: 'approved',
        },
      ];
      
      await AsyncStorage.setItem(STORAGE_KEYS.EVENT_REGISTRATIONS, JSON.stringify(sampleRegistrations));
    }
  } catch (error) {
    console.error('Error initializing sample data:', error);
  }
};
