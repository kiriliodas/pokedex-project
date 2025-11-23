import {
    fetchPokemonList,
    fetchPokemonDetails,
    fetchPokemonTypes,
    fetchPokemonListByType
} from './api.js';

import {
    pokemonContainer,
    searchInput,
    typeFilter,
    sortSelect,
    loader,
    setupIntersectionObserver,
    updatePokemonCard,
    displayPokemonCards,
    clearPokemonContainer,
    populateTypeFilter,
    updatePagination,
    openModal
} from './ui.js';

// --- State Management ---
let allPokemon = [];
let filteredPokemon = [];
let currentPage = 1;
const pokemonPerPage = 50;
let totalPages = 0;
let isLoading = false;

// --- Main Application Flow ---

const initializeApp = async () => {
    loader.style.display = 'flex';
    
    setupIntersectionObserver(lazyLoadPokemon);
    
    const [pokemonList, types] = await Promise.all([
        fetchPokemonList(),
        fetchPokemonTypes()
    ]);

    allPokemon = pokemonList;
    filteredPokemon = allPokemon;
    totalPages = Math.ceil(filteredPokemon.length / pokemonPerPage);
    
    populateTypeFilter(types);
    displayPage(1, true);

    loader.style.display = 'none';
    
    addEventListeners();
};

const lazyLoadPokemon = async (card, url) => {
    const pokemon = await fetchPokemonDetails(url);
    if (pokemon) {
        updatePokemonCard(card, pokemon);
    } else {
        card.innerHTML += '<p class="error-message-small">Error</p>';
    }
};

const displayPage = (page, clearContainer = false) => {
    if (isLoading) return;
    isLoading = true;
    currentPage = page;

    if (clearContainer) {
        clearPokemonContainer();
        setupIntersectionObserver(lazyLoadPokemon);
    }
    
    const offset = (page - 1) * pokemonPerPage;
    const pokemonToDisplay = filteredPokemon.slice(offset, offset + pokemonPerPage);

    displayPokemonCards(pokemonToDisplay);
    updatePagination(currentPage, totalPages);
    
    isLoading = false;
};

// --- Event Handling ---

const handleSearchFilterSort = async () => {
    loader.style.display = 'flex';
    const searchTerm = searchInput.value.toLowerCase();
    const selectedType = typeFilter.value;
    const sortBy = sortSelect.value;
    
    let pokemonList = allPokemon;
    if (selectedType !== 'all') {
        pokemonList = await fetchPokemonListByType(selectedType);
    }
    
    applySearchAndSort(pokemonList, searchTerm, sortBy);
    loader.style.display = 'none';
};

const applySearchAndSort = (pokemonList, searchTerm, sortBy) => {
    let tempFiltered = pokemonList.filter(p => p.name.toLowerCase().includes(searchTerm));

    switch (sortBy) {
        case 'name-asc':
            tempFiltered.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            tempFiltered.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case 'id-asc':
            tempFiltered.sort((a, b) => a.id - b.id);
            break;
        case 'id-desc':
            tempFiltered.sort((a, b) => b.id - a.id);
            break;
    }
    
    filteredPokemon = tempFiltered;
    totalPages = Math.ceil(filteredPokemon.length / pokemonPerPage);
    displayPage(1, true);
};

const addEventListeners = () => {
    searchInput.addEventListener('input', handleSearchFilterSort);
    typeFilter.addEventListener('change', handleSearchFilterSort);
    sortSelect.addEventListener('change', handleSearchFilterSort);

    pokemonContainer.addEventListener('click', (event) => {
        const card = event.target.closest('.pokemon-card');
        if (card && card.dataset.pokemon) {
            openModal(card);
        }
    });

    document.getElementById('prevBtn').addEventListener('click', () => {
        if (currentPage > 1) displayPage(currentPage - 1, true);
    });
    document.getElementById('nextBtn').addEventListener('click', () => {
        if (currentPage < totalPages) displayPage(currentPage + 1, true);
    });
    document.getElementById('firstBtn').addEventListener('click', () => {
        if (currentPage !== 1) displayPage(1, true);
    });
    document.getElementById('lastBtn').addEventListener('click', () => {
        if (currentPage !== totalPages) displayPage(totalPages, true);
    });
    
    const pageNumbersSpan = document.querySelector('.page-numbers');
    pageNumbersSpan.addEventListener('click', () => {
        if (document.getElementById('pageInput')) return; // Already in input mode

        const originalContent = pageNumbersSpan.innerHTML;
        pageNumbersSpan.innerHTML = `
            <div class="page-input-container">
                <input type="number" id="pageInput" value="${currentPage}" min="1" max="${totalPages}">
                <button id="goBtn">Go</button>
            </div>
        `;

        const pageInput = document.getElementById('pageInput');
        const goBtn = document.getElementById('goBtn');
        pageInput.focus();
        pageInput.select();

        const confirm = () => {
            let newPage = parseInt(pageInput.value);
            if (isNaN(newPage) || newPage < 1) newPage = 1;
            if (newPage > totalPages) newPage = totalPages;
            displayPage(newPage, true);
            // No need to restore content, updatePagination will do it
        };

        const cancel = () => {
            pageNumbersSpan.innerHTML = originalContent;
            document.removeEventListener('click', outsideClickListener);
        };

        const outsideClickListener = (event) => {
            if (!pageNumbersSpan.contains(event.target)) {
                cancel();
            }
        };

        goBtn.addEventListener('click', confirm);
        pageInput.addEventListener('keydown', e => {
            if (e.key === 'Enter') confirm();
            if (e.key === 'Escape') cancel();
        });

        // Add a slight delay to avoid the initial click from being caught
        setTimeout(() => {
            document.addEventListener('click', outsideClickListener);
        }, 0);
    });
};

// --- Initial Load ---
initializeApp();
