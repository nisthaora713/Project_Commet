export interface Quote {
    text: string;
    author: string;
}

const quotes: Quote[] = [
    { text: "Consistency is the key to achieving any goal.", author: "Unknown" },
    { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "Do not wait to strike till the iron is hot; but make it hot by striking.", author: "William Butler Yeats" },
    { text: "Great things are not done by impulse, but by a series of small things brought together.", author: "Vincent Van Gogh" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Space is for everybody. It's not just for a few people in science or math, or for a select group of astronauts. That's our new frontier out there.", author: "Christa McAuliffe" },
    { text: "To confine our attention to terrestrial matters would be to limit the human spirit.", author: "Stephen Hawking" },
    { text: "Across the sea of space, the stars are other suns.", author: "Carl Sagan" }
];

export const getDailyQuote = (): Quote => {
    // Use the current date to select a quote so it changes daily but stays same for the day
    const today = new Date();
    const index = (today.getFullYear() + today.getMonth() + today.getDate()) % quotes.length;
    return quotes[index];
};

export const getRandomQuote = (): Quote => {
    const index = Math.floor(Math.random() * quotes.length);
    return quotes[index];
};
