export const fetchPokemonList = async () => {
    try {
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=2000');
        const data = await response.json();
        return data.results.map((p, index) => {
            const urlParts = p.url.split('/');
            const id = urlParts[urlParts.length - 2];
            return { ...p, id: parseInt(id) };
        });
    } catch (error) {
        console.error('Error fetching Pokemon list:', error);
        return [];
    }
};

export const fetchPokemonDetails = async (url) => {
    try {
        const response = await fetch(url);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching details for ${url}:`, error);
        return null;
    }
};

export const fetchPokemonTypes = async () => {
    try {
        const response = await fetch('https://pokeapi.co/api/v2/type');
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error('Error fetching Pokemon types:', error);
        return [];
    }
};

export const fetchPokemonListByType = async (type) => {
    try {
        const response = await fetch(`https://pokeapi.co/api/v2/type/${type}`);
        const data = await response.json();
        return data.pokemon.map(p => {
            const urlParts = p.pokemon.url.split('/');
            const id = urlParts[urlParts.length - 2];
            return { name: p.pokemon.name, url: p.pokemon.url, id: parseInt(id) };
        });
    } catch (error) {
        console.error(`Error fetching by type ${type}:`, error);
        return [];
    }
}