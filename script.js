
document.addEventListener("DOMContentLoaded", () => {
    const showVideosButton = document.querySelector("#show-videos");
    const videoGallery = document.querySelector("#video-gallery");
    const videoGrid = document.querySelector("#video-grid");
    const videoStatsStatus = document.querySelector("#video-unstats-status");
    const signupToggle = document.querySelector("#signup-toggle");
    const signupForm = document.querySelector("#signup-form");
    const signupUsername = document.querySelector("#signup-username");
    const signupPassword = document.querySelector("#signup-password");
    const signupStatus = document.querySelector("#signup-status");
    const accountPanel = document.querySelector("#account-panel");
    const accountWelcome = document.querySelector("#account-welcome");
    const signoutButton = document.querySelector("#signout-button");
    const publishForm = document.querySelector("#publish-form");
    const videoTitle = document.querySelector("#video-title");
    const videoDescription = document.querySelector("#video-description");
    const videoFile = document.querySelector("#video-file");
    const publishStatus = document.querySelector("#publish-status");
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
            youtubeId: "751zn7hg1ssjdA",
            author: "Haminations"
        }
    ];

    const VIDEOS_PER_CHANNEL = 15;
    const DATABASE_NAME = "anitube-local-videos";
    const VIDEO_STORE = "videos";
    const VIDEO_STATS_KEY = "anitube.videoStats";
    let allVideos = [];
    let isLoadingVideos = false;
    let signedInUsername = "";
    let databasePromise;
    let videoStats = {};
    let videoStatsAvailable = true;
    const objectUrls = new Set();

    function loadVideoStats() {
        const savedStats = localStorage.getItem(VIDEO_STATS_KEY);
        if (!savedStats) return {};

        const parsedStats = JSON.parse(savedStats);
        if (!parsedStats || typeof parsedStats !== "object" || Array.isArray(parsedStats)) {
            throw new Error("Saved video stats have an invalid format.");
        }

        Object.entries(parsedStats).forEach(([key, stats]) => {
            if (!stats || !Number.isInteger(stats.views) || stats.views < 0 ||
                !Number.isInteger(stats.likes) || stats.likes < 0 ||
                typeof stats.liked !== "boolean" || (stats.liked && stats.likes === 0)) {
                throw new Error(`Saved stats for ${key} have an invalid format.`);
            }
        });

        return parsedStats;
    }

    function getVideoStats(videoKey) {
        return videoStats[videoKey] || { views: 0, likes: 0, liked: false };
    }

    function saveVideoStats(videoKey, nextStats) {
        const updatedStats = { ...videoStats, [videoKey]: nextStats };
        localStorage.setItem(VIDEO_STATS_KEY, JSON.stringify(updatedStats));
        videoStats = updatedStats;
    }

    function showVideoStatsError(error) {
        console.error("Video stats could not be saved or loaded:", error);
        videoStatsStatus.textContent = "AniTube stats are unavailable because this device could not read or save them.";
    }

    function createVideoStats(videoKey) {
        const stats = getVideoStats(videoKey);
        const actions = document.createElement("div");
        actions.className = "video-actions";

        const views = document.createElement("span");
        views.className = "video-view-count";
        views.textContent = videoStatsAvailable ? `Views: ${stats.views}` : "Views unavailable";
        views.setAttribute("aria-label", videoStatsAvailable
            ? `${stats.views} AniTube views`
            : "AniTube views unavailable");

        const likeButton = document.createElement("button");
        likeButton.type = "button";
        likeButton.textContent = videoStatsAvailable ? `Like · ${stats.likes}` : "Likes unavailable";
        likeButton.setAttribute("aria-label", videoStatsAvailable
            ? `${stats.liked ? "Unlike" : "Like"} this video. ${stats.likes} likes`
            : "AniTube likes unavailable");
        likeButton.setAttribute("aria-pressed", String(stats.liked));
        likeButton.disabled = !videoStatsAvailable;
        likeButton.addEventListener("click", () => {
            const currentStats = getVideoStats(videoKey);
            const liked = !currentStats.liked;
            const nextStats = {
                ...currentStats,
                liked,
                likes: currentStats.likes + (liked ? 1 : -1)
            };
            try {
                saveVideoStats(videoKey, nextStats);
            } catch (error) {
                showVideoStatsError(error);
                return;
            }

            likeButton.textContent = `${liked ? "Liked" : "Like"} · ${nextStats.likes}`;
            likeButton.setAttribute("aria-label", `${liked ? "Unlike" : "Like"} this video. ${nextStats.likes} likes`);
            likeButton.setAttribute("aria-pressed", String(liked));
        });

        actions.append(views, likeButton);
        return { actions, views };
    }

    function countVideoView(videoKey, viewCountElement) {
        const currentStats = getVideoStats(videoKey);
        const nextStats = { ...currentStats, views: currentStats.views + 1 };
        try {
            saveVideoStats(videoKey, nextStats);
            viewCountElement.textContent = `Views: ${nextStats.views}`;
            viewCountElement.setAttribute("aria-label", `${nextStats.views} AniTube views`);
        } catch (error) {
            showVideoStatsError(error);
        }
    }

    function openVideoDatabase() {
        if (!databasePromise) {
            databasePromise = new Promise((resolve, reject) => {
                const request = indexedDB.open(DATABASE_NAME, 1);
                request.onupgradeneeded = () => {
                    request.result.createObjectStore(VIDEO_STORE, { keyPath: "id" });
                };
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error || new Error("Could not open video storage."));
                request.onblocked = () => reject(new Error("Video storage is blocked by another AniTube window."));
            });
        }
        return databasePromise;
    }

    async function savePublishedVideo(video) {
        const database = await openVideoDatabase();
        await new Promise((resolve, reject) => {
            const transaction = database.transaction(VIDEO_STORE, "readwrite");
            transaction.objectStore(VIDEO_STORE).put(video);
            transaction.oncomplete = resolve;
            transaction.onerror = () => reject(transaction.error || new Error("Could not save this video."));
            transaction.onabort = () => reject(transaction.error || new Error("Saving this video was cancelled."));
        });
    }

    async function getPublishedVideos() {
        const database = await openVideoDatabase();
        return new Promise((resolve, reject) => {
            const request = database.transaction(VIDEO_STORE, "readonly")
                .objectStore(VIDEO_STORE)
                .getAll();
            request.onsuccess = () => resolve(request.result.sort((a, b) => b.createdAt - a.createdAt));
            request.onerror = () => reject(request.error || new Error("Could not load published videos."));
        });
    }

    function updateAccountView(username) {
        signedInUsername = username;
        const isSignedIn = Boolean(username);
        signupToggle.hidden = isSignedIn;
        signupForm.hidden = true;
        signupToggle.setAttribute("aria-expanded", "false");
        accountPanel.hidden = !isSignedIn;
        if (isSignedIn) {
            accountWelcome.textContent = `Signed in as ${username}`;
        }
    }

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
        const videoKey = video.isPublishedUpload
            ? `upload:${video.id}`
            : `youtube:${video.youtubeId}`;
        const stats = createVideoStats(videoKey);

        if (video.isPublishedUpload) {
            const player = document.createElement("video");
            player.className = "video-player";
            player.src = URL.createObjectURL(video.file);
            objectUrls.add(player.src);
            player.controls = true;
            player.preload = "metadata";
            player.setAttribute("aria-label", `Play ${video.title}`);
            let viewCounted = false;
            player.addEventListener("play", () => {
                if (viewCounted || !videoStatsAvailable) return;
                viewCounted = true;
                countVideoView(videoKey, stats.views);
            });

            const title = document.createElement("h3");
            title.className = "video-title";
            title.textContent = video.title;

            const author = document.createElement("p");
            author.className = "video-author";
            author.textContent = `Published by ${video.author}`;

            const description = document.createElement("p");
            description.className = "video-description";
            description.textContent = video.description || "";

            card.append(player, title, author, description, stats.actions);
            return card;
        }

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
            if (videoStatsAvailable) countVideoView(videoKey, stats.views);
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

        card.append(thumbnailButton, title, author, description, stats.actions);
        return card;
    }

    function renderVideos(videos) {
        objectUrls.forEach(url => URL.revokeObjectURL(url));
        objectUrls.clear();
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
            await renderAvailableVideos();
            videoGallery.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }

        isLoadingVideos = true;
        let publishedVideos = [];
        try {
            publishedVideos = await getPublishedVideos();
        } catch (error) {
            console.error("Published video loading failed:", error);
            publishStatus.textContent = "Could not load videos saved on this device. Try restarting AniTube.";
        }

        if (publishedVideos.length) {
            renderVideos(shuffleVideos([...publishedVideos, ...allVideos]));
        } else {
            videoGrid.replaceChildren();
            const loading = document.createElement("p");
            loading.textContent = "Loading animator videos...";
            videoGrid.append(loading);
        }

        try {
            const liveVideos = await fetchLiveAnimatorVideos();
            allVideos = removeDuplicateVideos([...liveVideos, ...fallbackVideos]);
        } catch (error) {
            console.error("Video loading failed:", error);
            allVideos = [...fallbackVideos];
        } finally {
            isLoadingVideos = false;
        }

        await renderAvailableVideos();
        videoGallery.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    async function renderAvailableVideos() {
        let publishedVideos = [];
        try {
            publishedVideos = await getPublishedVideos();
        } catch (error) {
            console.error("Published video loading failed:", error);
            publishStatus.textContent = "Could not load videos saved on this device. Try restarting AniTube.";
        }
        renderVideos(shuffleVideos([...publishedVideos, ...allVideos]));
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
        const username = signupUsername.value.trim();
        signupPassword.value = "";
        if (!username) return;
        try {
            localStorage.setItem("anitube.username", username);
        } catch (error) {
            console.error("Account could not be saved:", error);
            signupStatus.textContent = "Could not save this demo account on your device.";
            return;
        }
        updateAccountView(username);
        signupStatus.textContent = `Demo account created for ${username}.`;
    });

    signoutButton.addEventListener("click", () => {
        try {
            localStorage.removeItem("anitube.username");
        } catch (error) {
            console.error("Sign out failed:", error);
            publishStatus.textContent = "Could not sign out. Please try again.";
            return;
        }
        updateAccountView("");
        signupStatus.textContent = "You have signed out.";
    });

    publishForm.addEventListener("submit", async event => {
        event.preventDefault();
        if (!signedInUsername) {
            publishStatus.textContent = "Create a demo account before publishing.";
            return;
        }

        const file = videoFile.files[0];
        if (!file || !file.type.startsWith("video/")) {
            publishStatus.textContent = "Choose a valid video file to publish.";
            return;
        }
        const title = videoTitle.value.trim();
        if (!title) {
            publishStatus.textContent = "Add a title for your video.";
            videoTitle.focus();
            return;
        }

        const submitButton = publishForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        publishStatus.textContent = "Saving your video on this device...";
        try {
            await savePublishedVideo({
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                title,
                description: videoDescription.value.trim(),
                author: signedInUsername,
                file,
                createdAt: Date.now(),
                isPublishedUpload: true
            });
            publishForm.reset();
            publishStatus.textContent = "Video published on this device. It is now in the video library.";
            void showVideos();
        } catch (error) {
            console.error("Video publishing failed:", error);
            publishStatus.textContent = "Could not save this video. Check available device storage and try again.";
        } finally {
            submitButton.disabled = false;
        }
    });

    try {
        videoStats = loadVideoStats();
    } catch (error) {
        videoStatsAvailable = false;
        showVideoStatsError(error);
    }

    try {
        const savedUsername = localStorage.getItem("anitube.username");
        if (savedUsername) updateAccountView(savedUsername);
    } catch (error) {
        console.error("Saved account could not be loaded:", error);
        signupStatus.textContent = "Could not load the demo account saved on this device.";
    }
});
