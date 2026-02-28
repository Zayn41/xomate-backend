export const graceTimers = new Map();

export const startGraceTimer = (clientId, callback, delay = 10000) => {
    console.log("⏳ Grace timer started for", clientId);
    clearGraceTimer(clientId);

    const timer = setTimeout(() => {
        console.log("💥 Grace timer expired for", clientId);
        callback();
        graceTimers.delete(clientId);
    }, delay);

    graceTimers.set(clientId, timer);
};

export const clearGraceTimer = (clientId) => {
    const timer = graceTimers.get(clientId);
    if(timer) {
        clearTimeout(timer);
        graceTimers.delete(clientId);
        console.log("✅ Grace timer cleared for", clientId);
    }
};

export const hasGraceTimer = (clientId) => {
    return graceTimers.has(clientId);
};

