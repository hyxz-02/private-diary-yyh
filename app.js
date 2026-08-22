// Set this to the real password immediately before publishing.
// This is a convenience gate for the static preview; host-level protection is needed for real privacy.
const ACCESS_PASSWORD = "060122";
const SESSION_KEY = "private-diary-yyh-unlocked";

const photos = [
  "fd3c9805587d98ce6bb44b1d1cc880bd.jpg",
  "fcee4aa8f1b41b5765995ff446973b5a.jpg",
  "eefc613b9fbc3b9404f6b9a99a1758ff.jpg",
  "2fd7cba9ca2f6c7a97a040989cd406b8.jpg",
  "1b8b41a502639d6aa46f4691d29204b4.jpg",
];

const media = [
  { type: "image", src: photos[0], ratio: "3 / 4" },
  { type: "image", src: photos[1], ratio: "3 / 4" },
  { type: "image", src: photos[2], ratio: "3 / 4" },
  { type: "image", src: photos[3], ratio: "3 / 4" },
  { type: "image", src: photos[4], ratio: "3 / 4" },
  { type: "video", src: "06f8b2b5798b91b2a38110118bd9e4c0.mp4", poster: "assets/video-posters/06f8b2b5798b91b2a38110118bd9e4c0.jpg", ratio: "9 / 16" },
  { type: "video", src: "35bc3766f4292a11cc52f49b82334909.mp4", poster: "assets/video-posters/35bc3766f4292a11cc52f49b82334909.jpg", ratio: "9 / 16" },
  { type: "video", src: "52a3d889fa05c583b5be5ce5ba6418a8.mp4", poster: "assets/video-posters/52a3d889fa05c583b5be5ce5ba6418a8.jpg", ratio: "4 / 5" },
  { type: "video", src: "8f6aab18d0e34e258752a6957174da12.mp4", poster: "assets/video-posters/8f6aab18d0e34e258752a6957174da12.jpg", ratio: "9 / 16" },
  { type: "video", src: "b57a05d2754e6a360d1da730c3513362.mp4", poster: "assets/video-posters/b57a05d2754e6a360d1da730c3513362.jpg", ratio: "3 / 4" },
  { type: "video", src: "c54009d25c5cc41bd7aafeeaf4dcc70a.mp4", poster: "assets/video-posters/c54009d25c5cc41bd7aafeeaf4dcc70a.jpg", ratio: "9 / 16" },
  { type: "video", src: "d00b7919958ce1c1793a52f51567bd1e.mp4", poster: "assets/video-posters/d00b7919958ce1c1793a52f51567bd1e.jpg", ratio: "3 / 4" },
  { type: "video", src: "d685541b2f1be46d3465bf037c40b684.mp4", poster: "assets/video-posters/d685541b2f1be46d3465bf037c40b684.jpg", ratio: "9 / 16" },
  { type: "video", src: "e62d629035d5164cd90c8dcbd30f7844.mp4", poster: "assets/video-posters/e62d629035d5164cd90c8dcbd30f7844.jpg", ratio: "3 / 4" },
  { type: "video", src: "ecc3fa2f4b7f0a401cc0dc971f82751b.mp4", poster: "assets/video-posters/ecc3fa2f4b7f0a401cc0dc971f82751b.jpg", ratio: "9 / 16" },
  { type: "video", src: "f0e370def744245be1878c70cd518472.mp4", poster: "assets/video-posters/f0e370def744245be1878c70cd518472.jpg", ratio: "3 / 4" },
];

const photoWall = document.querySelector("#photo-wall");
const passwordGate = document.querySelector("#password-gate");
const passwordForm = document.querySelector("#password-form");
const passwordInput = document.querySelector("#password-input");
const passwordMessage = document.querySelector("#password-message");
const diary = document.querySelector("#diary");
const viewer = document.querySelector("#viewer");
const viewerStage = document.querySelector("#viewer-stage");
const viewerCount = document.querySelector("#viewer-count");
const closeViewerButton = document.querySelector("#viewer-close");
const previousButton = document.querySelector("#viewer-prev");
const nextButton = document.querySelector("#viewer-next");

let shuffledMedia = [];
let activeIndex = 0;
let lastFocusedCard = null;
let swipeStartX = 0;

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function setRandomGateBackground() {
  const gateImage = photos[Math.floor(Math.random() * photos.length)];
  document.documentElement.style.setProperty("--gate-photo", `url("${gateImage}")`);
}

function createCard(item, index) {
  const card = document.createElement("button");
  card.className = "media-card";
  card.type = "button";
  card.style.setProperty("--ratio", item.ratio);
  card.style.animationDelay = `${Math.min(index * 52, 860)}ms`;
  card.setAttribute("aria-label", item.type === "video" ? `Open video ${index + 1}` : `Open photo ${index + 1}`);
  card.dataset.index = index;

  const frame = document.createElement("span");
  frame.className = "media-card__frame";

  const image = document.createElement("img");
  image.loading = index < 5 ? "eager" : "lazy";
  image.decoding = "async";
  image.alt = "";
  image.src = item.type === "video" ? item.poster : item.src;
  frame.append(image);

  if (item.type === "video") {
    const preview = document.createElement("video");
    preview.src = item.src;
    preview.poster = item.poster;
    preview.muted = true;
    preview.loop = true;
    preview.playsInline = true;
    preview.preload = "metadata";
    preview.setAttribute("aria-hidden", "true");
    frame.append(preview);

    const mark = document.createElement("span");
    mark.className = "media-card__video-mark";
    mark.textContent = "▶";
    mark.setAttribute("aria-hidden", "true");
    frame.append(mark);

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      card.addEventListener("pointerenter", () => {
        preview.currentTime = 0;
        preview.play().catch(() => {});
      });
      card.addEventListener("pointerleave", () => {
        preview.pause();
        preview.currentTime = 0;
      });
    }
  }

  card.append(frame);
  card.addEventListener("click", () => openViewer(index, card));
  return card;
}

function renderWall() {
  shuffledMedia = shuffle(media);
  const fragment = document.createDocumentFragment();
  shuffledMedia.forEach((item, index) => fragment.append(createCard(item, index)));
  photoWall.replaceChildren(fragment);
}

function getViewerMedia(item) {
  if (item.type === "image") {
    const image = document.createElement("img");
    image.src = item.src;
    image.alt = "Private Diary photo";
    image.draggable = false;
    return image;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "viewer__video-wrap";
  const video = document.createElement("video");
  video.src = item.src;
  video.poster = item.poster;
  video.preload = "metadata";
  video.controls = true;
  video.playsInline = true;
  video.muted = false;
  video.setAttribute("aria-label", "Private Diary video");

  const playButton = document.createElement("button");
  playButton.className = "viewer__play";
  playButton.type = "button";
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Play video with sound");
  playButton.addEventListener("click", () => {
    video.muted = false;
    video.volume = 0.8;
    video.play().then(() => playButton.classList.add("is-hidden")).catch(() => {});
  });
  video.addEventListener("play", () => playButton.classList.add("is-hidden"));
  video.addEventListener("pause", () => {
    if (video.currentTime < video.duration) playButton.classList.remove("is-hidden");
  });

  wrapper.append(video, playButton);
  return wrapper;
}

function renderViewer() {
  const item = shuffledMedia[activeIndex];
  viewerStage.replaceChildren(getViewerMedia(item));
  viewerCount.textContent = `${activeIndex + 1} / ${shuffledMedia.length}`;
}

function openViewer(index, sourceCard) {
  activeIndex = index;
  lastFocusedCard = sourceCard;
  renderViewer();
  viewer.classList.add("is-open");
  viewer.setAttribute("aria-hidden", "false");
  document.body.classList.add("viewer-open");
  closeViewerButton.focus({ preventScroll: true });
}

function closeViewer() {
  const video = viewerStage.querySelector("video");
  if (video) video.pause();
  viewer.classList.remove("is-open");
  viewer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("viewer-open");
  if (lastFocusedCard) lastFocusedCard.focus({ preventScroll: true });
}

function moveViewer(direction) {
  const video = viewerStage.querySelector("video");
  if (video) video.pause();
  activeIndex = (activeIndex + direction + shuffledMedia.length) % shuffledMedia.length;
  renderViewer();
}

function unlockDiary() {
  sessionStorage.setItem(SESSION_KEY, "true");
  document.body.classList.remove("is-locked");
  passwordGate.classList.add("is-dismissed");
  diary.removeAttribute("aria-hidden");
  requestAnimationFrame(() => diary.classList.add("is-visible"));
}

passwordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (passwordInput.value === ACCESS_PASSWORD) {
    passwordMessage.textContent = "";
    unlockDiary();
    return;
  }
  passwordMessage.textContent = "That password is not quite right.";
  passwordForm.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-8px)" },
      { transform: "translateX(8px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 310, easing: "ease-out" },
  );
  passwordInput.select();
});

closeViewerButton.addEventListener("click", closeViewer);
previousButton.addEventListener("click", () => moveViewer(-1));
nextButton.addEventListener("click", () => moveViewer(1));

viewer.addEventListener("click", (event) => {
  if (event.target === viewer) closeViewer();
});

viewerStage.addEventListener("touchstart", (event) => {
  swipeStartX = event.changedTouches[0].clientX;
}, { passive: true });

viewerStage.addEventListener("touchend", (event) => {
  const delta = event.changedTouches[0].clientX - swipeStartX;
  if (Math.abs(delta) < 48) return;
  moveViewer(delta > 0 ? -1 : 1);
}, { passive: true });

document.addEventListener("keydown", (event) => {
  if (!viewer.classList.contains("is-open")) return;
  if (event.key === "Escape") closeViewer();
  if (event.key === "ArrowLeft") moveViewer(-1);
  if (event.key === "ArrowRight") moveViewer(1);
});

setRandomGateBackground();
renderWall();

if (sessionStorage.getItem(SESSION_KEY) === "true") {
  unlockDiary();
} else {
  passwordInput.focus({ preventScroll: true });
}
