const API_KEY = '41ce9cfc5d9c6bd2104a2c707e1583f2';
const API_BASE = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

const resultsEl = document.getElementById('results');
const sectionTitle = document.getElementById('section-title');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pageInfo = document.getElementById('pageInfo');

let currentQuery = '';
let currentPage = 1;
let totalPages = 1;
let movies = [];



// popular movies 
async function fetchPopularMovies(page = 1) {
    const url = `${API_BASE}/movie/popular?api_key=${API_KEY}&language=en-US&page=${page}`;
    const response = await fetch(url);
    const data = await response.json();
    movies = data.results;
    displayMovies(movies);
    totalPages = data.total_pages;
    updatePaginationButtons();

    window.scrollTo({ 
    top: 0,
    behavior: 'smooth'
  });

}
fetchPopularMovies();


// display movies
function displayMovies(movies) {
    resultsEl.innerHTML = '';

    const moviesPerPage = 18; 
    const moviesToShow = movies.slice(0, moviesPerPage);

    moviesToShow.forEach((movie) => {
    const movieEl = document.createElement('div');
    movieEl.classList.add('movie-card');
    movieEl.innerHTML = `
        <div class="movie-image">
        <img src="${IMAGE_BASE + movie.poster_path}" alt="${movie.title}">
        <button class="details-btn" data-id="${movie.id}">Details</button>
        </div>
        <h2>${movie.title}</h2>
        <p>⭐ ${movie.vote_average}</p>
    `;
    resultsEl.appendChild(movieEl);
    });

    document.querySelectorAll('.details-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const movieId = e.target.dataset.id;
        openMovieModal(movieId);
    });
    });
}



// search movies
async function searchMovies(query, page = 1) {
    const url = `${API_BASE}/search/movie?api_key=${API_KEY}&language=en-US&query=${query}&page=${page}`;
    const response = await fetch(url);
    const data = await response.json();
    movies = data.results;
    displayMovies(movies);
    totalPages = data.total_pages;
    updatePaginationButtons();
}

// handle search 
searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();

    if (query) {
        currentQuery = query;
        currentPage = 1;
        searchMovies(query, currentPage);
    } else {
        fetchPopularMovies();
    }
});

searchInput.addEventListener('keyup', () => {
    const query = searchInput.value.trim();

    if (query) {
        currentQuery = query;
        currentPage = 1;
        searchMovies(query, currentPage);
    } else {
        currentQuery = '';
        currentPage = 1;
        fetchPopularMovies(currentPage);
    }
});


// handle pagination
function updatePaginationButtons() {
  pageInfo.textContent = `Page ${currentPage} / ${totalPages}`;
  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
}


nextBtn.addEventListener('click', async () => {
  if (currentPage < totalPages) {
    currentPage++;
    if (currentQuery) {
      await searchMovies(currentQuery, currentPage);
    } else {
      await fetchPopularMovies(currentPage);
    }
  }
});

prevBtn.addEventListener('click', async () => {
  if (currentPage > 1) {
    currentPage--;
    if (currentQuery) {
      await searchMovies(currentQuery, currentPage);
    } else {
      await fetchPopularMovies(currentPage);
    }
  }
});



// movie details
async function openMovieModal(movieId) {
    const modal = document.getElementById('movieModal');
    const modalBody = document.getElementById('modalBody');

    const url = `${API_BASE}/movie/${movieId}?api_key=${API_KEY}&language=en-US`;
    const response = await fetch(url);
    const movie = await response.json();

    // استخدم صورة افتراضية لو مفيش بوستر
    const poster = movie.poster_path
    ? IMAGE_BASE + movie.poster_path
    : 'https://via.placeholder.com/500x750?text=No+Image';

    modalBody.innerHTML = `
        <div class="modal-content-inner">
        <div class="modal-image">
        <img src="${IMAGE_BASE + movie.poster_path}" alt="${movie.title}">
        </div>
        <div class="modal-details">
        <h2>${movie.title}</h2>
        <p><strong>⭐ Rating:</strong> ${movie.vote_average}</p>
        <p><strong>📅 Release Date:</strong> ${movie.release_date}</p>
        <p><strong>⏳ Runtime:</strong> ${movie.runtime ? movie.runtime + ' min' : 'N/A'}</p>
        <p><strong>🎭 Genres:</strong> ${movie.genres ? movie.genres.map(g => g.name).join(', ') : 'N/A'}</p>
        <p><strong>📝 Overview:</strong> ${movie.overview}</p>
        </div>
        </div>
    `;


    modal.classList.remove('hidden');
}



// close movie details
document.getElementById('closeModal').addEventListener('click', () => {
    document.getElementById('movieModal').classList.add('hidden');
});

document.getElementById('movieModal').addEventListener('click', (e) => {
    if (e.target.id === 'movieModal') {
    e.target.classList.add('hidden');
    }
});




const genreSelect = document.getElementById("genreSelect");

// Fetch genres
async function fetchGenres() {
  const url = `${API_BASE}/genre/movie/list?api_key=${API_KEY}&language=en-US`;
  const response = await fetch(url);
  const data = await response.json();

  data.genres.forEach(genre => {
    const option = document.createElement("option");
    option.value = genre.id;
    option.textContent = genre.name;
    genreSelect.appendChild(option);
  });
}
fetchGenres();

// Fetch movies by genre
async function fetchMoviesByGenre(genreId, page = 1) {
  const url = `${API_BASE}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&language=en-US&page=${page}`;
  const response = await fetch(url);
  const data = await response.json();
  movies = data.results;
  displayMovies(movies);
  totalPages = data.total_pages;
  updatePaginationButtons();
}

// Listen for genre change
genreSelect.addEventListener("change", async () => {
  const selectedGenre = genreSelect.value;
  currentPage = 1;

  if (selectedGenre) {
    sectionTitle.textContent = `Movies - ${genreSelect.selectedOptions[0].text}`;
    await fetchMoviesByGenre(selectedGenre);
  } else {
    sectionTitle.textContent = "Popular Movies";
    await fetchPopularMovies();
  }
});











