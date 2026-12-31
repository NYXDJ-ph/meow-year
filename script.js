
const welcomePage = document.getElementById("welcomePage");
const musicPage = document.getElementById("musicPage");
const enterButton = document.getElementById("enterButton");

const carouselContainer = document.getElementById("carouselContainer");
const carouselRing = document.getElementById("carouselRing");

const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");

const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");

const playerArtwork = document.getElementById("playerArtwork");
const playerArtworkContainer = document.querySelector(
    ".player-artwork-container"
);

const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");

const audioPlayer = document.getElementById("audioPlayer");
const playButton = document.getElementById("playButton");
const pauseButton = document.getElementById("pauseButton");

const progressBar = document.getElementById("progressBar");
const currentTime = document.getElementById("currentTime");
const volumeControl = document.getElementById("volumeControl");

// GIFT ELEMENTS

const giftButton = document.getElementById("giftButton");
const giftModal = document.getElementById("giftModal");
const closeGiftButton = document.getElementById("closeGiftButton");
const giftGifCards = document.querySelectorAll(".gift-gif-card");

let giftGifIndex = 0;
let giftGifRotation = null;


// SONG LIST - 25 SONGS

const requestedSongs = [
    {
        title: "Panaginip",
        artist: "Nicole",
        intro: true
    },
    {
        title: "Dear",
        artist: "Ben&Ben"
    },
    {
        title: "Sayo",
        artist: "Silent Sanctuary"
    },
    {
        title: "Iris",
        artist: "Goo Goo Dolls"
    },
    {
        title: "8 Letters",
        artist: "Why Don't We"
    },
    {
        title: "Ikot",
        artist: "Over October"
    },
    {
        title: "Ikaw Lang Patutunguhan",
        artist: "Amiel Sol"
    },
    {
        title: "Balisong",
        artist: "Rico Blanco"
    },
    {
        title: "Perfect",
        artist: "Ed Sheeran"
    },
    {
        title: "Daylight",
        artist: "Taylor Swift"
    },
    {
        title: "Perfect",
        artist: "One Direction"
    },
    {
        title: "Anyone",
        artist: "Justin Bieber"
    },
    {
        title: "So High School",
        artist: "Taylor Swift"
    },
    {
        title: "You and Me",
        artist: "Lifehouse"
    },
    {
        title: "When Love and Hate Collide",
        artist: "Def Leppard"
    },
    {
        title: "Passenger Seat",
        artist: "Stephen Speaks"
    },
    {
        title: "I'll Be",
        artist: "Edwin McCain"
    },
    {
        title: "All I Ever Need",
        artist: "Austin Mahone"
    },
    {
        title: "Yakap",
        artist: "F igvres"
    },
    {
        title: "Magnolia",
        artist: "Magnolia Celebration"
    },
    {
        title: "Puso",
        artist: "Rob Deniel"
    },
    {
        title: "You",
        artist: "LANY"
    },
    {
        title: "Aphrodite",
        artist: "The Ridleys"
    },
    {
        title: "Start",
        artist: "Rob Deniel"
    },
    {
        title: "It's Not Living (If It's Not With You)",
        artist: "The 1975"
    }
];

let songs = [];
let selectedIndex = 0;

let isPlaying = false;
let isDragging = false;

let autoRotate = null;
let stopPlaybackTimer = null;

let dragStartX = 0;
let dragCurrentX = 0;

let currentRotation = 0;


// OPEN MUSIC PAGE

enterButton.addEventListener("click", () => {
    welcomePage.classList.add("hidden");
    musicPage.classList.remove("hidden");

    loadSongs();
});


// NORMALIZE TEXT

function normalizeText(value) {
    return String(value)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}


// GET SONGS FROM ITUNES

async function searchSong(song) {
    const searchTerm = `${song.title} ${song.artist}`;

    const url =
        `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&entity=song&limit=15`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to contact iTunes.");
        }

        const data = await response.json();
        const results = data.results || [];

        const wantedArtist = normalizeText(song.artist);
        const wantedTitle = normalizeText(song.title);

        let result = results.find(track => {
            const foundArtist = normalizeText(track.artistName);
            const foundTitle = normalizeText(track.trackName);

            return (
                foundArtist.includes(wantedArtist) &&
                foundTitle.includes(wantedTitle)
            );
        });

        if (!result) {
            result = results.find(track => {
                return normalizeText(track.trackName).includes(wantedTitle);
            });
        }

        if (!result) {
            result = results.find(track => {
                return normalizeText(track.artistName).includes(wantedArtist);
            });
        }

        if (!result) {
            result = results[0];
        }

        if (!result) {
            console.warn(`Song not found: ${song.title} - ${song.artist}`);
            return null;
        }

        return {
            title: result.trackName || song.title,
            artist: result.artistName || song.artist,
            album: result.collectionName || "",
            artwork: result.artworkUrl100
                ? result.artworkUrl100.replace("100x100bb", "600x600bb")
                : "",
            previewUrl: result.previewUrl || "",
            intro: song.intro === true
        };

    } catch (error) {
        console.error(`Could not load ${song.title}:`, error);
        return null;
    }
}


// LOAD ALL SONGS

async function loadSongs() {
    songTitle.textContent = "Loading songs...";
    songArtist.textContent = "Please wait";

    const results = await Promise.all(
        requestedSongs.map(song => searchSong(song))
    );

    songs = results.filter(song => song !== null);

    if (songs.length === 0) {
        songTitle.textContent = "Songs could not be loaded";
        songArtist.textContent = "Please check your internet connection.";
        return;
    }

    createCarousel();
    selectSong(0);
    startRotation();
}


// CREATE 3D ALBUM CAROUSEL

function createCarousel() {
    carouselRing.innerHTML = "";

    const totalSongs = songs.length;
    const angle = 360 / totalSongs;

    const cardWidth = window.innerWidth <= 600 ? 145 : 190;

    // Increase the carousel radius to space out the album cards.
    const radius = Math.max(
        window.innerWidth <= 600 ? 290 : 390,
        Math.ceil((cardWidth * totalSongs) / (2 * Math.PI))
    );

    songs.forEach((song, index) => {
        const card = document.createElement("div");

        card.className = "album-card";

        card.style.transform =
            `rotateY(${index * angle}deg) translateZ(${radius}px)`;

        const image = document.createElement("img");

        image.src = song.artwork || createFallbackArtwork(song.title);
        image.alt = `${song.title} album artwork`;
        image.loading = "lazy";

        const title = document.createElement("div");

        title.className = "album-card-title";
        title.textContent = song.title;

        card.appendChild(image);
        card.appendChild(title);

        card.addEventListener("click", () => {
            selectSong(index);
        });

        carouselRing.appendChild(card);
    });

    updateCarousel();
}


// FALLBACK ARTWORK

function createFallbackArtwork(title) {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">
            <rect width="100%" height="100%" fill="#302432"/>
            <text
                x="50%"
                y="50%"
                fill="#ffffff"
                font-size="35"
                text-anchor="middle"
                dominant-baseline="middle"
            >${title}</text>
        </svg>
    `;

    return "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(svg);
}


// UPDATE CAROUSEL POSITION

function updateCarousel() {
    if (songs.length === 0) return;

    const angle = 360 / songs.length;

    currentRotation = -selectedIndex * angle;

    carouselRing.style.transform =
        `rotateY(${currentRotation}deg)`;

    const cards = document.querySelectorAll(".album-card");

    cards.forEach((card, index) => {
        card.classList.toggle("selected", index === selectedIndex);

        card.style.opacity = index === selectedIndex ? "1" : "0.78";

        card.style.filter =
            index === selectedIndex ? "brightness(1)" : "brightness(0.7)";
    });
}


// SELECT SONG

function selectSong(index) {
    if (songs.length === 0) return;

    selectedIndex = (index + songs.length) % songs.length;

    const song = songs[selectedIndex];

    stopPlayback();

    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;

    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;

    playerArtwork.src =
        song.artwork || createFallbackArtwork(song.title);

    progressBar.value = 0;
    currentTime.textContent = "0:00";

    audioPlayer.src = song.previewUrl || "";

    updateCarousel();
}


// NEXT SONG

function nextSong() {
    selectSong(selectedIndex + 1);
}


// PREVIOUS SONG

function previousSong() {
    selectSong(selectedIndex - 1);
}

nextButton.addEventListener("click", nextSong);
previousButton.addEventListener("click", previousSong);


// AUTOMATIC SONG ROTATION

function startRotation() {
    stopRotation();

    autoRotate = setInterval(() => {
        if (!isDragging && !isPlaying && songs.length > 1) {
            selectSong((selectedIndex + 1) % songs.length);
        }
    }, 4500);
}


function stopRotation() {
    if (autoRotate) {
        clearInterval(autoRotate);
        autoRotate = null;
    }
}


// PLAY SONG

async function playSong() {
    if (songs.length === 0) return;

    const song = songs[selectedIndex];

    if (!song.previewUrl) {
        alert("A preview is not available for this song.");
        return;
    }

    clearTimeout(stopPlaybackTimer);

    try {
        audioPlayer.currentTime = 0;
        audioPlayer.volume = Number(volumeControl.value);

        await audioPlayer.play();

        isPlaying = true;

        playerArtworkContainer.classList.add("playing");

        stopRotation();

        stopPlaybackTimer = setTimeout(() => {
            stopPlayback();
        }, 30000);

    } catch (error) {
        console.error("Playback error:", error);
        alert("Unable to play this preview. Please try again.");
    }
}


// PAUSE SONG

function pauseSong() {
    audioPlayer.pause();

    isPlaying = false;

    clearTimeout(stopPlaybackTimer);

    playerArtworkContainer.classList.remove("playing");

    startRotation();
}


// STOP PLAYBACK

function stopPlayback() {
    audioPlayer.pause();

    audioPlayer.currentTime = 0;

    isPlaying = false;

    clearTimeout(stopPlaybackTimer);

    playerArtworkContainer.classList.remove("playing");

    progressBar.value = 0;
    currentTime.textContent = "0:00";
}


// PLAY AND PAUSE BUTTONS

playButton.addEventListener("click", playSong);
pauseButton.addEventListener("click", pauseSong);


// AUDIO PROGRESS

audioPlayer.addEventListener("timeupdate", () => {
    const time = Math.min(audioPlayer.currentTime, 30);

    progressBar.value = time;

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    currentTime.textContent =
        `${minutes}:${String(seconds).padStart(2, "0")}`;

    if (time >= 30) {
        stopPlayback();
    }
});


// IF PREVIEW ENDS

audioPlayer.addEventListener("ended", () => {
    stopPlayback();
});


// PROGRESS BAR

progressBar.addEventListener("input", () => {
    if (audioPlayer.duration) {
        audioPlayer.currentTime = Math.min(
            Number(progressBar.value),
            30
        );
    }
});


// VOLUME

volumeControl.addEventListener("input", () => {
    audioPlayer.volume = Number(volumeControl.value);
});


// MOUSE DRAG AND TOUCH SWIPE

carouselContainer.addEventListener("pointerdown", event => {
    isDragging = true;

    dragStartX = event.clientX;
    dragCurrentX = event.clientX;

    carouselContainer.classList.add("dragging");

    carouselContainer.setPointerCapture(event.pointerId);
});


carouselContainer.addEventListener("pointermove", event => {
    if (!isDragging) return;

    dragCurrentX = event.clientX;
});


carouselContainer.addEventListener("pointerup", () => {
    if (!isDragging) return;

    const difference = dragCurrentX - dragStartX;

    isDragging = false;

    carouselContainer.classList.remove("dragging");

    if (Math.abs(difference) > 35) {
        if (difference < 0) {
            nextSong();
        } else {
            previousSong();
        }
    }
});


carouselContainer.addEventListener("pointercancel", () => {
    isDragging = false;
    carouselContainer.classList.remove("dragging");
});


// RESPONSIVE CAROUSEL

window.addEventListener("resize", () => {
    if (songs.length > 0) {
        createCarousel();
    }
});


// INITIAL VOLUME

audioPlayer.volume = Number(volumeControl.value);


// GIFT GIF COVERFLOW

function updateGiftGifCoverflow() {
    const totalGifs = giftGifCards.length;

    if (totalGifs === 0) return;

    giftGifCards.forEach((card, index) => {
        card.classList.remove("left", "center", "right");

        const position =
            (index - giftGifIndex + totalGifs) % totalGifs;

        if (position === 0) {
            card.classList.add("center");
        } else if (position === 1) {
            card.classList.add("right");
        } else if (position === totalGifs - 1) {
            card.classList.add("left");
        }
    });
}


// START GIF ROTATION - EVERY 1 SECOND

function startGiftGifRotation() {
    stopGiftGifRotation();

    updateGiftGifCoverflow();

    giftGifRotation = setInterval(() => {
        if (giftGifCards.length === 0) return;

        giftGifIndex =
            (giftGifIndex + 1) % giftGifCards.length;

        updateGiftGifCoverflow();

    }, 1000);
}


// STOP GIF ROTATION

function stopGiftGifRotation() {
    if (giftGifRotation) {
        clearInterval(giftGifRotation);
        giftGifRotation = null;
    }
}


// OPEN GIFT MESSAGE

giftButton.addEventListener("click", () => {
    giftModal.classList.add("show");

    giftModal.setAttribute("aria-hidden", "false");

    startGiftGifRotation();
});


// CLOSE GIFT MESSAGE

function closeGiftMessage() {
    giftModal.classList.remove("show");

    giftModal.setAttribute("aria-hidden", "true");

    stopGiftGifRotation();
}

closeGiftButton.addEventListener("click", closeGiftMessage);


// CLOSE WHEN CLICKING OUTSIDE THE MESSAGE

giftModal.addEventListener("click", event => {
    if (event.target === giftModal) {
        closeGiftMessage();
    }
});


// CLOSE USING ESCAPE KEY

document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        giftModal.classList.contains("show")
    ) {
        closeGiftMessage();
    }
});
