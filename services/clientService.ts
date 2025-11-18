import { ClientRecord } from '../types';

const getStorageKey = (userEmail: string) => `clients_${userEmail}`;

export const getClients = (userEmail: string): ClientRecord[] => {
  try {
    const items = window.localStorage.getItem(getStorageKey(userEmail));
    return items ? JSON.parse(items) : [];
  } catch (error) {
    console.error("Failed to retrieve clients:", error);
    return [];
  }
};

export const saveAllClients = (userEmail: string, clients: ClientRecord[]): void => {
    try {
        window.localStorage.setItem(getStorageKey(userEmail), JSON.stringify(clients));
    } catch (error) {
        console.error("Failed to save all clients:", error);
    }
};

export const saveClient = (userEmail: string, clientToSave: ClientRecord): ClientRecord[] => {
  const clients = getClients(userEmail);
  const existingIndex = clients.findIndex(cli => cli.id === clientToSave.id);

  if (existingIndex > -1) {
    clients[existingIndex] = clientToSave;
  } else {
    clients.unshift(clientToSave);
  }

  saveAllClients(userEmail, clients);
  return clients;
};

export const deleteClient = (userEmail: string, clientId: string): ClientRecord[] => {
  let clients = getClients(userEmail);
  clients = clients.filter(cli => cli.id !== clientId);

  saveAllClients(userEmail, clients);
  return clients;
};