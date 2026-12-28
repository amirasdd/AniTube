
document.addEventListener("DOMContentLoaded", () => {
    const showVideosButton = document.querySelector("#show-videos");
    const videoGallery = document.querySelector("#video-gallery");
    const videoGrid = document.querySelector("#video-grid");
    const signupToggle = document.querySelector("#signup-toggle");
    const signupForm = document.querySelector("#signup-form");
    const signupUsername = document.querySelector("#signup-username");
    const signupPassword = document.querySelector("#signup-password");
    const signupStatus = document.querySelector("#signup-status");
    const themeSelect = document.querySelector("#theme-select");

    const ANIMATOR_CHANNELS = [
        { name: "CircleToonsHD", id: "UCV6g95OBbVtFmN9uiJzkFqQ" },
        { name: "Haminations", id: "UC2hm5rD_IrfYRMfq5YQudgA" },
        { name: "Alan Becker", id: "UCbKWv2x9t6u8yZoB3KcPtnw" },
        { name: "Jaiden Animations", id: "UCGwu0nbY2wSkW8N-cghnLpA" },
        { name: "TheOdd1sOut", id: "UCo8bcnLyZH8tBIH9V1mLgqQ" },
        { name: "Domics", id: "UCn1XB-jvmd9fXMzhiA6IR0w" }
    ];

    const fallbackVideos = [
        {
            title: "Pokopia - The Best Pokémon Game Ever Made",
            description: "Sponsored by Opera GX!",
            youtubeId: "DZzvyFxLRNY",
            author: "CircleToonsHD"
        },
        {
            title: "Tazing My Friend",
            description: "What's life without a few shocks?",
            youtubeId: "751zn7hg1sA",
            author: "Haminations"
        },
        {
        title: "Being A YouTuber In School"
        description: "In this video I talk about my personal experiences with being a YouTube animator in school"
        youtubeId: "jVfKLd_-kzk"
        author: Toby Animates
    },
    {
        title: "I Regret Leaving YouTube to be a Doctor"
        description: "Thank you Opera One R2 for sponsoring this video!!"
        youtubeId: "fK0areQa7-Q"
        author: "TheAMaazing"
    ];

    const VIDEOS_PER_CHANNEL = 15;
    let allVideos = [];
    let isLoadingVideos = false;

    function shuffleVideos(videos) {
        const shuffled = [...videos];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    async function fetchAnimatorVideos(channel) {
        const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channel.id}`;
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error(`Failed to fetch ${channel.name}`);
        }

        const feed = await response.json();
        if (feed.status !== "ok") {
            throw new Error(`RSS error: ${channel.name}`);
        }

        return (feed.items || [])
            .slice(0, VIDEOS_PER_CHANNEL)
            .map(item => {
                const match = item.link.match(/(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/);
                const youtubeId = match ? match[1] : "";
                const description = new DOMParser()
                    .parseFromString(item.description || "", "text/html")
                    .body.textContent.trim();

                return {
                    title: item.title,
                    description: description || `Uploaded by ${channel.name}`,
                    youtubeId,
                    author: channel.name,
                    thumbnail: item.thumbnail ||
                        `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
                };
            })
            .filter(video => video.youtubeId);
    }

    async function fetchLiveAnimatorVideos() {
        const results = await Promise.allSettled(
            ANIMATOR_CHANNELS.map(channel => fetchAnimatorVideos(channel))
        );
        const videos = [];

        results.forEach((result, index) => {
            if (result.status === "fulfilled") {
                videos.push(...result.value);
            } else {
                console.warn(`${ANIMATOR_CHANNELS[index].name} failed:`, result.reason);
            }
        });

        return videos;
    }

    function removeDuplicateVideos(videos) {
        const seen = new Set();
        return videos.filter(video => {
            if (!video.youtubeId || seen.has(video.youtubeId)) return false;
            seen.add(video.youtubeId);
            return true;
        });
    }

    function createVideoCard(video) {
        const card = document.createElement("article");
        card.className = "video-card";

        const thumbnailButton = document.createElement("button");
        thumbnailButton.className = "video-thumbnail";
        thumbnailButton.type = "button";
        thumbnailButton.setAttribute("aria-label", `Play ${video.title}`);

        const thumbnail = document.createElement("img");
        thumbnail.src = video.thumbnail ||
            `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;
        thumbnail.alt = video.title;
        thumbnail.loading = "lazy";

        const playIcon = document.createElement("span");
        playIcon.className = "play-icon";
        playIcon.textContent = "▶";
        thumbnailButton.append(thumbnail, playIcon);

        thumbnailButton.addEventListener("click", () => {
            const player = document.createElement("iframe");
            player.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1`;
            player.title = video.title;
            player.loading = "lazy";
            player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
            player.allowFullscreen = true;
            thumbnailButton.replaceWith(player);
        });

        const title = document.createElement("h3");
        title.className = "video-title";
        title.textContent = video.title;

        const author = document.createElement("p");
        author.className = "video-author";
        author.textContent = video.author || "Animator";

        const description = document.createElement("p");
        description.className = "video-description";
        description.textContent = video.description || "";

        card.append(thumbnailButton, title, author, description);
        return card;
    }

    function renderVideos(videos) {
        videoGrid.replaceChildren();

        if (!videos.length) {
            const message = document.createElement("p");
            message.textContent = "No videos available. Try refreshing.";
            videoGrid.append(message);
            return;
        }

        const fragment = document.createDocumentFragment();
        videos.forEach(video => fragment.appendChild(createVideoCard(video)));
        videoGrid.appendChild(fragment);
    }

    async function showVideos(forceRefresh = false) {
        videoGallery.hidden = false;

        if (isLoadingVideos) return;
        if (!forceRefresh && allVideos.length > 0) {
            renderVideos(shuffleVideos(allVideos));
            videoGallery.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }

        isLoadingVideos = true;
        videoGrid.replaceChildren();
        const loading = document.createElement("p");
        loading.textContent = "Loading animator videos...";
        videoGrid.append(loading);

        try {
            const liveVideos = await fetchLiveAnimatorVideos();
            allVideos = removeDuplicateVideos([...liveVideos, ...fallbackVideos]);
            renderVideos(shuffleVideos(allVideos));
        } catch (error) {
            console.error("Video loading failed:", error);
            allVideos = [...fallbackVideos];
            renderVideos(shuffleVideos(allVideos));
        } finally {
            isLoadingVideos = false;
        }

        videoGallery.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    let refreshButton = document.querySelector("#refreshVideos");
    if (!refreshButton) {
        refreshButton = document.createElement("button");
        refreshButton.id = "refreshVideos";
        refreshButton.className = "signup-toggle";
        refreshButton.type = "button";
        refreshButton.textContent = "Refresh videos";
        videoGrid.parentElement.insertBefore(refreshButton, videoGrid);
    }
    refreshButton.addEventListener("click", () => showVideos(true));

    showVideosButton.addEventListener("click", () => showVideos());

    themeSelect.addEventListener("change", () => {
        document.documentElement.dataset.theme = themeSelect.value;
    });

    signupToggle.addEventListener("click", () => {
        const isExpanded = signupToggle.getAttribute("aria-expanded") === "true";
        signupToggle.setAttribute("aria-expanded", String(!isExpanded));
        signupForm.hidden = isExpanded;
        if (!isExpanded) signupUsername.focus();
    });

    signupForm.addEventListener("submit", event => {
        event.preventDefault();
        signupStatus.textContent =
            `Demo account created for ${signupUsername.value}. Your details were not saved.`;
        signupPassword.value = "";
    });
});
