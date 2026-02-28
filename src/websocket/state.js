export const clients = new Map();

export const createClientId = (client) => {
    clients.set(client.id, client);
};

export const getClientId = (clientId) => {
    return clients.get(clientId);
};

export const deleteClientId = (clientId) => {
    clients.delete(clientId);
};