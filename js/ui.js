// DOM Elements
export const pokemonContainer = document.getElementById('pokemon-container');
export const searchInput = document.getElementById('searchInput');
export const typeFilter = document.getElementById('typeFilter');
export const sortSelect = document.getElementById('sortSelect');
export const loader = document.querySelector('.loader-container');
const modal = document.getElementById('pokemon-modal');
const modalBody = document.getElementById('modal-body');
const closeButton = document.querySelector('.close-button');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const firstBtn = document.getElementById('firstBtn');
const lastBtn = document.getElementById('lastBtn');
const pageNumbers = document.querySelector('.page-numbers');

// State (kept in UI module for simplicity as it's tightly coupled to UI updates)
let cardObserver;

const typeColors = {
    fire: '#FDDFDF',
    grass: '#DEFDE0',
    electric: '#FCF7DE',
    water: '#DEF3FD',
    ground: '#f4e7da',
    rock: '#d5d5d4',
    fairy: '#fceaff',
    poison: '#98d7a5',
    bug: '#f8d5a3',
    dragon: '#97b3e6',
    psychic: '#eaeda1',
    flying: '#F5F5F5',
    fighting: '#E6E0D4',
    normal: '#F5F5F5'
};

// Functions
export const setupIntersectionObserver = (lazyLoadCallback) => {
    cardObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                lazyLoadCallback(card, card.dataset.url);
                observer.unobserve(card);
            }
        });
    }, { rootMargin: '0px 0px 200px 0px' });
};

export const updatePokemonCard = (card, pokemon) => {
    card.dataset.pokemon = JSON.stringify(pokemon);
    card.classList.remove('placeholder');

    const spriteUrl = getPokemonSprite(pokemon);
    const type = pokemon.types[0].type.name;
    const color = typeColors[type] || '#F5F5F5';

    card.style.backgroundColor = color;
    card.innerHTML = `
        <img src="${spriteUrl}" alt="${pokemon.name}">
        <h3>${pokemon.name}</h3>
    `;
};

export const displayPokemonCards = (pokemonList) => {
    pokemonList.forEach(pokemon => {
        if (!pokemon) return;
        const pokemonCard = document.createElement('div');
        pokemonCard.classList.add('pokemon-card', 'placeholder');
        pokemonCard.dataset.url = pokemon.url;
        pokemonCard.innerHTML = `
            <div class="placeholder-content"></div>
            <h3>${pokemon.name}</h3>
        `;
        pokemonContainer.appendChild(pokemonCard);
        cardObserver.observe(pokemonCard);
    });
};

export const clearPokemonContainer = () => {
    pokemonContainer.innerHTML = '';
    if (cardObserver) cardObserver.disconnect();
};

export const populateTypeFilter = (pokemonTypes) => {
    pokemonTypes.sort((a, b) => a.name.localeCompare(b.name));
    pokemonTypes.forEach(type => {
        if (type.name !== 'unknown' && type.name !== 'shadow') {
            const option = document.createElement('option');
            option.value = type.name;
            option.textContent = type.name.charAt(0).toUpperCase() + type.name.slice(1);
            typeFilter.appendChild(option);
        }
    });
};

const getPokemonSprite = (pokemon) => {
    const placeholderSprite = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjY2NjIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSI0Ii8+PGxpbmUgeDE9IjIiIHkxPSIxMiIgeDI9IjIyIiB5Mj0iMTIiLz48L3N2Zz4=';
    return pokemon.sprites.front_default ||
           (pokemon.sprites.other && pokemon.sprites.other['official-artwork'] && pokemon.sprites.other['official-artwork'].front_default) ||
           placeholderSprite;
};

export const updatePagination = (currentPage, totalPages) => {
    prevBtn.disabled = currentPage === 1;
    firstBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage >= totalPages;
    lastBtn.disabled = currentPage >= totalPages;
    pageNumbers.innerHTML = `<span id="currentPageDisplay">Page ${currentPage} of ${totalPages}</span>`;
};

export const openModal = (card) => {
    const pokemonString = card.dataset.pokemon;
    if (!pokemonString) return;
    const pokemon = JSON.parse(pokemonString);

    const type = pokemon.types[0].type.name;
    const color = typeColors[type] || '#F5F5F5';
    const modalContent = modal.querySelector('.modal-content');
    modalContent.style.backgroundColor = color;

    modalBody.innerHTML = `
        <div class="modal-header">
            <h2>${pokemon.name}</h2>
        </div>
        <div class="modal-body">
            <div>
                <img src="${getPokemonSprite(pokemon)}" alt="${pokemon.name}">
                <p><strong>Height:</strong> ${pokemon.height / 10} m</p>
                <p><strong>Weight:</strong> ${pokemon.weight / 10} kg</p>
                <p><strong>Types:</strong> ${pokemon.types.map(t => t.type.name).join(', ')}</p>
                <p><strong>Abilities:</strong> ${pokemon.abilities.map(a => a.ability.name).join(', ')}</p>
            </div>
            <div class="stats-container">
                ${pokemon.stats.map(s => `
                    <div class="stat-row">
                        <div class="stat-name">${s.stat.name}</div>
                        <div class="stat-bar">
                            <div class="stat-bar-inner" style="width: ${s.base_stat / 255 * 100}%;"></div>
                        </div>
                        <div class="stat-value">${s.base_stat}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    modal.style.display = 'block';

    const statBars = modal.querySelectorAll('.stat-bar-inner');
    statBars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0';
        setTimeout(() => { bar.style.width = width; }, 100);
    });
};

export const closeModal = () => {
    modal.style.display = 'none';
};

// Initial setup for modal closing
closeButton.addEventListener('click', closeModal);
window.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
});