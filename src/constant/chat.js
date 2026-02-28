export const QUICK_MESSAGES = new Map([
    [1, { emoji: '👋', text: 'Hello!' }],
    [2, { emoji: '😊', text: 'Hi there!' }],
    [3, { emoji: '🎯', text: 'Good move!' }],
    [4, { emoji: '🔥', text: "You're on fire!" }],
    [5, { emoji: '👏', text: 'Well played!' }],
    [6, { emoji: '😮', text: 'Wow!' }],
    [7,  { emoji: '🤔', text: 'Interesting...' }],
    [8, { emoji: '😅', text: 'Oops!' }],
    [9, { emoji: '😬', text: 'Close one!' }],
    [10, { emoji: '💪', text: "Let's go!" }],
    [11, { emoji: '😎', text: 'Easy game' }],
    [12, { emoji: '😏', text: 'Too easy!' }],
    [13, { emoji: '🥱', text: 'Is that all?' }],
    [14,  { emoji: '👀', text: 'Watch this!' }],
    [15, { emoji: '⏰', text: 'Hurry up!' }],
    [16, { emoji: '💤', text: "I'm waiting..." }],
    [17, { emoji: '🤝', text: 'Good game!' }],
    [18, { emoji: '😤', text: 'Rematch?' }],
    [19, { emoji: '🎉', text: 'GG WP!' }],
    [20, { emoji: '👍', text: 'Nice!' }]
]);

export const getMessageById = (id) => {
    return QUICK_MESSAGES.get(id);
};

export const hasMessageId = (id) => {
    return QUICK_MESSAGES.has(id);
};


