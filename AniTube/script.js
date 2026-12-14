document.addEventListener('DOMContentLoaded', () => {
    const showVideosButton = document.querySelector('#show-videos');
    const videoGallery = document.querySelector('#video-gallery');
    const videoGrid = document.querySelector('#video-grid');
    const signupToggle = document.querySelector('#signup-toggle');
    const signupForm = document.querySelector('#signup-form');
    const signupUsername = document.querySelector('#signup-username');
    const signupPassword = document.querySelector('#signup-password');
    const signupStatus = document.querySelector('#signup-status');
    const themeSelect = document.querySelector('#theme-select');
    const videos = [
        {
            title: 'Pokopia - The Best Pokémon Game Ever Made',
            description: 'The browser that belongs in your setup: https://operagx.gg/CircleToonsHD2  Sponsored by Opera GX!!! :DD',
            youtubeId: 'DZzvyFxLRNY'
        },
        {
            title: 'Tazing My Friend',
            description: 'What’s life without a few SHOCKS here and there?\nCheck out the merch! https://www.haminations.com/',
            youtubeId: '751zn7hg1sA'
        },
        {
            title: 'YouTube has Changed (me)',
            description: "Right now, you're reading a YouTube video's description. But what was the first YouTube video description ever written? ",
            youtubeId: 'ppH2tdpwUGY'
        },
        {
            title: 'My Worst Injury',
            description: 'I’m never playing pool volleyball again',
            youtubeId: 'oAx-YpG9PHk'
        },
        {
            title: 'Animation vs. Sonic The Hedgehog',
            description: 'Check out our metal poster!  ► https://alanbecker.shop/products/squa... ',
            youtubeId: 'Kyhr9mNSQUk'
        },
        {
            title: 'Talking about my cat again',
            description: 'totada cat my beloved',
            youtubeId: 'sI1f_fqQc8U'
            
        },
        {
            title: 'My family found my YouTube channel…',
            description: 'Everyone, please be nice to my parents in the comments\nShoutout to my dear friend@HonobreadYT‬, who motivated me to start making videos!!',
            youtubeId: '21kSOl8tWqI'
        },
        {
            title: "The Ultimate “Five Nights at Freddy's” Recap Cartoon",
            description: "Freddy Fazbear? Ur Ur Ur Ur..... The ultimate recap cartoon of Five Nights at Freddy's! Featuring: Foxy, Chica, Bonnie, Freddy and ... Memes... hehehe.. yeees.....",
            youtubeId: 'C1hExNT9KpQ'
        },
        {
            title: 'Markiplier Animated | YANDERE SIMULATOR',
            description: "Yandere Simulator has been animated by GrittySugar!",
            youtubeId: 'JlwCE7UHi88'
        },
        {
            title: 'I Remember Absolutely Everything',
            description: "No sponsors for these videos, just join the discord please",
            youtubeId: 'xZzKXaBoRhk'
        },
        {
            title: 'Growing Up POOR in AMERICA',
            description: "Growing up in a low-income household in America was an EXPERIENCE",
            youtubeId: 'cxDNOZ7F-cQ'
        },
        {
            title: 'I Might Be Horribly Addicted To This Game',
            description: "Arknights: Endfield is a 3D real-time strategy RPG on PlayStation 5, PC, and mobile. Version ‘Old Deep Water Dies, by Rising Tide It is Denied’ is live now. Click the link below to get started today!",
            youtubeId: '4s_S3h4BdXo'
        },
        {
            title: 'Something Is Very Wrong Inside Neptune',
            description: 'Despite its soft, blue look, Neptune is one of the scariest and most mysterious planets that we know of, and it may be much weirder than we thought. From oceans of fire and epic cloud canyons stretching for hundreds of kilometers, to its black ice core with a weird magnetic field that makes no sense at all, this planet might be hiding some of the greatest mysteries in our solar system!',
            youtubeId: 'or7HNFrK3Lg'
        },
        {
            title: 'How I Got Away With Ditching Class',
            description: 'So I ditched class and got away with it.....This..is my story CHUN CHUN noise from that one show',
            youtubeId: 'sivhlOxPJDA'
        },
        {
            title: 'Most Dangerous Times I Almost Died!',
            description: 'Stories of the times i died..... almost',
            youtubeId: 'vfdfz2Gf4Kg'
        },
        {
            title: "Don't Skip in High School",
            description: "Story of how I skipped class to avoid taking a test and well... yeah. Things didn't go as planned.",
            youtubeId: 'nCPIKP_84qs'
        },
        {
            title: 'MOVE!',
            description: "I'm touring America with some friends! Get your tix at https://scribbleshowdown.com/ http://domics.spreadshirt.com/",
            youtubeId: 'MG5ktOZGTyA'
        },
        {
            title: 'The Stuggle of an AI Animator (No AI)',
            description: "No AI is used in making of this video except the Obvious AI slop made by that one youtuber lol",
            youtubeId: 'nnA1nJ0DGMY'
        },
        {
            title: 'my crush found my youtube channel',
            description: "animated story about the time my CRUSH discovered my YOUTUBE CHANNEL?",
            youtubeId: 'UzpIw24isSg'
        },
        {
            title: 'I  Animated the BEYOND THE SPIDER-VERSE Trailer!!',
            description: "I animated some of the BEYOND THE SPIDER-VERSE TRAILER in just 5 days, I hope u guys enjoy! I worked hard on this",
            youtubeId: 'iwxHhhsE7Bc'
        },
        {
            title: 'My first animation video (Click Me!)',
            description: "This is my very first video! More awesomeness is on the way!",
            youtubeId: 'ncoQeXfoPlY'
        }


    ];

    function showVideos() {
        if (videoGrid.childElementCount === 0) {
            videos.forEach((video) => {
                const card = document.createElement('article');
                card.className = 'video-card';

                let player;
                if (video.youtubeId) {
                    player = document.createElement('iframe');
                    player.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}`;
                    player.title = video.title;
                    player.loading = 'lazy';
                    player.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
                    player.allowFullscreen = true;
                } else {
                    player = document.createElement('video');
                    player.controls = true;
                    player.preload = 'none';
                    player.src = new URL(video.source, document.baseURI).href;
                    player.setAttribute('aria-label', video.title);
                    player.addEventListener('error', () => {
                        const error = document.createElement('p');
                        error.className = 'video-error';
                        error.textContent = 'This video could not be loaded. Check that the file exists and is a supported video format.';
                        card.append(error);
                    }, { once: true });
                }

                const title = document.createElement('h3');
                title.textContent = video.title;

                const description = document.createElement('p');
                description.textContent = video.description;

                const actions = document.createElement('div');
                actions.className = 'video-actions';

                const likeButton = document.createElement('button');
                likeButton.type = 'button';
                likeButton.textContent = 'Like';
                likeButton.setAttribute('aria-pressed', 'false');
                likeButton.addEventListener('click', () => {
                    const liked = likeButton.getAttribute('aria-pressed') !== 'true';
                    likeButton.setAttribute('aria-pressed', String(liked));
                    likeButton.textContent = liked ? 'Liked' : 'Like';
                });

                const subscribeButton = document.createElement('button');
                subscribeButton.type = 'button';
                subscribeButton.textContent = 'Subscribe';
                subscribeButton.setAttribute('aria-pressed', 'false');
                subscribeButton.addEventListener('click', () => {
                    const subscribed = subscribeButton.getAttribute('aria-pressed') !== 'true';
                    subscribeButton.setAttribute('aria-pressed', String(subscribed));
                    subscribeButton.textContent = subscribed ? 'Subscribed' : 'Subscribe';
                });

                const downloadButton = document.createElement('button');
                downloadButton.type = 'button';
                downloadButton.textContent = 'Download';
                let downloadUrl = null;
                if (video.source) {
                    const sourceUrl = new URL(video.source, document.baseURI);
                    if (sourceUrl.origin === window.location.origin) {
                        downloadUrl = sourceUrl;
                    }
                }

                downloadButton.disabled = !downloadUrl;
                if (downloadUrl) {
                    downloadButton.addEventListener('click', () => {
                        const link = document.createElement('a');
                        link.href = downloadUrl.href;
                        link.download = downloadUrl.pathname.split('/').pop() || 'video';
                        link.click();
                    });
                } else {
                    downloadButton.title = 'Downloads are available for locally hosted videos only.';
                    downloadButton.setAttribute('aria-label', 'Download unavailable for this video');
                }

                actions.append(likeButton, downloadButton, subscribeButton);
                card.append(player, title, description, actions);
                videoGrid.append(card);
            });
        }

        videoGallery.hidden = false;
        videoGallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    showVideosButton.addEventListener('click', showVideos);

    themeSelect.addEventListener('change', () => {
        document.documentElement.dataset.theme = themeSelect.value;
    });

    signupToggle.addEventListener('click', () => {
        const isExpanded = signupToggle.getAttribute('aria-expanded') === 'true';
        signupToggle.setAttribute('aria-expanded', String(!isExpanded));
        signupForm.hidden = isExpanded;

        if (!isExpanded) {
            signupUsername.focus();
        }
    });

    signupForm.addEventListener('submit', (event) => {
        event.preventDefault();
        signupStatus.textContent = `Demo account created for ${signupUsername.value}. Your details were not saved.`;
        signupPassword.value = '';
    });

    document.addEventListener('keydown', (event) => {
        if (event.code !== 'Space' || event.repeat) {
            return;
        }

        const target = event.target;
        if (target instanceof Element && target.closest('button, a, input, textarea, select, video, [contenteditable="true"]')) {
            return;
        }

        event.preventDefault();
        showVideos();
    });
});
