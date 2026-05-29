const BASE = "https://samplesongs.netlify.app";
const ART = `${BASE}/album-arts`;

const playlist = [
    { title: "Death Bed", artist: "Powfu", url: `${BASE}/Death%20Bed.mp3`, artwork: `${ART}/death-bed.jpg` },
    { title: "Bad Liar", artist: "Imagine Dragons", url: `${BASE}/Bad%20Liar.mp3`, artwork: `${ART}/bad-liar.jpg` },
    { title: "Faded", artist: "Alan Walker", url: `${BASE}/Faded.mp3`, artwork: `${ART}/faded.jpg` },
    { title: "Hate Me", artist: "Ellie Goulding", url: `${BASE}/Hate%20Me.mp3`, artwork: `${ART}/hate-me.jpg` },
    { title: "Solo", artist: "Clean Bandit", url: `${BASE}/Solo.mp3`, artwork: `${ART}/solo.jpg` },
    { title: "Without Me", artist: "Halsey", url: `${BASE}/Without%20Me.mp3`, artwork: `${ART}/without-me.jpg` }
];

let currentSongIndex = 0;
let isPlaying = false;

const audio = document.getElementById('audio');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progressBar = document.getElementById('progressBar');
const progress = document.getElementById('progress');
const currentTimeSpan = document.getElementById('currentTime');
const durationSpan = document.getElementById('duration');
const volumeSlider = document.getElementById('volumeSlider');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const playlistElement = document.getElementById('playlist');
const musicPlayer = document.querySelector('.music-player');
const visualizer = document.getElementById('visualizer');
const albumArt = document.getElementById('albumArt');

function loadSong(index) {
    const song = playlist[index];
    audio.src = song.url;
    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;

    albumArt.innerHTML = song.artwork
        ? `<img src="${song.artwork}" alt="${song.title} cover">`
        : '<i class="fas fa-music"></i>';

    document.querySelectorAll('#playlist li').forEach((li, i) => {
        li.classList.toggle('active', i === index);
    });
}

function playSong() {
    audio.play().then(() => {
        isPlaying = true;
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        musicPlayer.classList.add('playing');
        visualizer.classList.remove('paused');
    }).catch(() => {
        isPlaying = false;
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    });
}

function pauseSong() {
    audio.pause();
    isPlaying = false;
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    musicPlayer.classList.remove('playing');
    visualizer.classList.add('paused');
}

function togglePlayPause() {
    if (isPlaying) pauseSong();
    else playSong();
}

function nextSong() {
    currentSongIndex = (currentSongIndex + 1) % playlist.length;
    loadSong(currentSongIndex);
    if (isPlaying) playSong();
}

function prevSong() {
    currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
    loadSong(currentSongIndex);
    if (isPlaying) playSong();
}

function updateProgress() {
    if (!audio.duration || isNaN(audio.duration)) return;
    progress.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
    currentTimeSpan.textContent = formatTime(audio.currentTime);
}

function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

function setProgress(e) {
    const width = progressBar.clientWidth;
    const duration = audio.duration;
    if (width && duration && !isNaN(duration)) {
        audio.currentTime = (e.offsetX / width) * duration;
    }
}

function setVolume() {
    audio.volume = volumeSlider.value;
}

function createPlaylist() {
    playlistElement.innerHTML = playlist.map((song, index) => `
        <li data-index="${index}">
            <span class="playlist-title">${song.title}</span>
            <span class="playlist-artist">${song.artist}</span>
        </li>
    `).join('');

    playlistElement.querySelectorAll('li').forEach(item => {
        item.addEventListener('click', () => {
            currentSongIndex = parseInt(item.dataset.index, 10);
            loadSong(currentSongIndex);
            playSong();
        });
    });
}

playPauseBtn.addEventListener('click', togglePlayPause);
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', nextSong);
audio.addEventListener('loadedmetadata', () => {
    durationSpan.textContent = formatTime(audio.duration);
});

audio.addEventListener('error', () => {
    songArtist.textContent = 'Track unavailable — try another song';
    pauseSong();
});
progressBar.addEventListener('click', setProgress);
volumeSlider.addEventListener('input', setVolume);

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); togglePlayPause(); }
    if (e.code === 'ArrowLeft') prevSong();
    if (e.code === 'ArrowRight') nextSong();
});

const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark');
    document.body.classList.toggle('light');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.replace('light', 'dark');
    themeToggle.checked = true;
}

createPlaylist();
loadSong(0);
audio.volume = 0.7;
visualizer.classList.add('paused');
