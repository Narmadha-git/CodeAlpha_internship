const natureCity = [
    { id: 1, url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4", title: "Mountain Lake", category: "nature" },
    { id: 2, url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05", title: "Misty Forest", category: "nature" },
    { id: 3, url: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d", title: "Sunset Forest", category: "nature" },
    { id: 4, url: "https://images.unsplash.com/photo-1519501025264-65ba15a82390", title: "New York Skyline", category: "city" },
    { id: 5, url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000", title: "Chicago Downtown", category: "city" },
    { id: 6, url: "https://images.unsplash.com/photo-1534430480872-3498386e7856", title: "Tokyo at Night", category: "city" }
];

// Stored in project folder — works offline and on phone (no external link needed)
const animals = [
    { id: 7, title: "Lion", category: "animals", local: "images/animals/lion.jpg" },
    { id: 9, title: "Tiger", category: "animals", local: "images/animals/tiger.jpg" },
    { id: 11, title: "Panda", category: "animals", local: "images/animals/panda.jpg" }
];

const images = [...natureCity, ...animals];

let currentCategory = "all";
let currentImageList = [];
let currentIndex = 0;

function isMobile() {
    return window.innerWidth <= 768;
}

function resolveImage(img) {
    if (img.local) {
        return img.local;
    }

    const w = isMobile() ? 400 : 800;
    const h = isMobile() ? 400 : 800;
    return `${img.url}?auto=format&fit=crop&w=${w}&h=${h}&q=75`;
}

function renderGallery() {
    const gallery = document.getElementById('galleryGrid');
    gallery.innerHTML = '<div class="loading">Loading images...</div>';

    setTimeout(() => {
        const filteredImages = currentCategory === "all"
            ? images
            : images.filter(img => img.category === currentCategory);

        currentImageList = filteredImages;

        if (filteredImages.length === 0) {
            gallery.innerHTML = '<div class="empty-state">No images in this category</div>';
            return;
        }

        gallery.innerHTML = filteredImages.map((img) => `
            <div class="gallery-item" data-id="${img.id}">
                <img
                    src="${resolveImage(img)}"
                    alt="${img.title}"
                    loading="lazy"
                    decoding="async"
                >
                <div class="overlay">
                    <h3>${img.title}</h3>
                    <p>${img.category}</p>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.gallery-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = parseInt(item.dataset.id, 10);
                const index = currentImageList.findIndex(i => i.id === id);
                if (index >= 0) openLightbox(index);
            });
        });
    }, 100);
}

function openLightbox(index) {
    currentIndex = index;
    const img = currentImageList[currentIndex];
    document.getElementById('lightbox').style.display = "block";
    document.getElementById('lightbox-img').src = resolveImage(img);
    document.getElementById('caption').textContent = img.title;
}

function prevImage() {
    currentIndex = (currentIndex - 1 + currentImageList.length) % currentImageList.length;
    const img = currentImageList[currentIndex];
    document.getElementById('lightbox-img').src = resolveImage(img);
    document.getElementById('caption').textContent = img.title;
}

function nextImage() {
    currentIndex = (currentIndex + 1) % currentImageList.length;
    const img = currentImageList[currentIndex];
    document.getElementById('lightbox-img').src = resolveImage(img);
    document.getElementById('caption').textContent = img.title;
}

document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.category;
        renderGallery();
    });
});

document.querySelector('.close').addEventListener('click', () => {
    document.getElementById('lightbox').style.display = "none";
});

document.querySelector('.prev').addEventListener('click', prevImage);
document.querySelector('.next').addEventListener('click', nextImage);

document.getElementById('lightbox').addEventListener('click', (e) => {
    if (e.target.id === 'lightbox') {
        document.getElementById('lightbox').style.display = 'none';
    }
});

document.addEventListener('keydown', (e) => {
    if (document.getElementById('lightbox').style.display !== 'block') return;
    if (e.key === 'ArrowLeft') prevImage();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'Escape') document.getElementById('lightbox').style.display = 'none';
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

renderGallery();
