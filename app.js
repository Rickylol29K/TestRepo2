const STORAGE_KEY = "bluebird-state-v1";
const CHARACTER_LIMIT = 280;

const state = {
    data: loadData(),
    route: "home",
    profileViewUserId: null,
    profileTab: "tweets",
    exploreTab: "top",
    selectedConversationId: null,
    threadRootId: null,
    searchQuery: "",
    modals: {
        name: null,
        payload: null
    }
};

document.addEventListener("DOMContentLoaded", () => {
    renderApp();
    attachGlobalListeners();
    ensureSignedInUser();
});

function loadData() {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
        const seed = createSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
    }
    try {
        return JSON.parse(serialized);
    } catch (error) {
        console.warn("Failed to parse saved state, resetting.", error);
        const seed = createSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
    }
}

function persistData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
}

function createSeedState() {
    const now = new Date();
    const users = [
        {
            id: "u1",
            username: "rick",
            displayName: "Rick Peters",
            bio: "Frontend tinkerer. Building web experiences and exploring the fediverse.",
            location: "San Francisco, CA",
            website: "https://example.com",
            joinedAt: new Date(now.getFullYear() - 3, 3, 10).toISOString(),
            avatarSeed: "RP",
            bannerColor: "#0ea5e9",
            followers: ["u2", "u3"],
            following: ["u2", "u3"],
            likes: [],
            bookmarks: ["t6"]
        },
        {
            id: "u2",
            username: "jenny",
            displayName: "Jenny Sparks",
            bio: "Designing delightful interfaces. Coffee believer.",
            location: "New York, NY",
            website: "https://dribbble.com",
            joinedAt: new Date(now.getFullYear() - 1, 9, 4).toISOString(),
            avatarSeed: "JS",
            bannerColor: "#9333ea",
            followers: ["u1"],
            following: ["u1", "u3"],
            likes: ["t1", "t4"],
            bookmarks: []
        },
        {
            id: "u3",
            username: "devon",
            displayName: "Devon Lane",
            bio: "JavaScript + Rust. Tweets about engineering leadership.",
            location: "Remote",
            website: "",
            joinedAt: new Date(now.getFullYear() - 5, 1, 18).toISOString(),
            avatarSeed: "DL",
            bannerColor: "#f97316",
            followers: ["u1", "u2"],
            following: ["u1"],
            likes: ["t3"],
            bookmarks: ["t2"]
        }
    ];

    const tweets = [
        {
            id: "t1",
            authorId: "u1",
            text: "Just finished wiring up a complete Twitter-style mock UI in vanilla web tech. Building little worlds is fun! #frontend #webdev",
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 4).toISOString(),
            likes: ["u2"],
            retweets: ["u3"],
            replyTo: null,
            replies: ["t4", "t5"],
            mediaUrl: ""
        },
        {
            id: "t2",
            authorId: "u2",
            text: "Design tip: pick one accent color and let your whitespace breathe. It instantly calms noisy layouts.",
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 8).toISOString(),
            likes: [],
            retweets: ["u1"],
            replyTo: null,
            replies: [],
            mediaUrl: ""
        },
        {
            id: "t3",
            authorId: "u3",
            text: "Rust has completely changed the way I approach systems challenges. The ownership model is brilliant.",
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(),
            likes: ["u3"],
            retweets: [],
            replyTo: null,
            replies: [],
            mediaUrl: ""
        },
        {
            id: "t4",
            authorId: "u2",
            text: "@rick Love the energy! Can't wait to try it.",
            createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 3).toISOString(),
            likes: ["u1"],
            retweets: [],
            replyTo: "t1",
            replies: [],
            mediaUrl: ""
        },
        {
            id: "t5",
            authorId: "u3",
            text: "@rick This would be a fantastic starter project for students. Nicely done!",
            createdAt: new Date(now.getTime() - 1000 * 60 * 45).toISOString(),
            likes: [],
            retweets: [],
            replyTo: "t1",
            replies: [],
            mediaUrl: ""
        },
        {
            id: "t6",
            authorId: "u1",
            text: "If you're curious: the mock handles tweets, likes, retweets, replies, profiles, search, notifications, messages, bookmarks, and more. All offline.",
            createdAt: new Date(now.getTime() - 1000 * 60 * 25).toISOString(),
            likes: ["u2"],
            retweets: [],
            replyTo: null,
            replies: [],
            mediaUrl: ""
        }
    ];

    const notifications = [
        {
            id: "n1",
            userId: "u1",
            type: "retweet",
            fromUserId: "u3",
            tweetId: "t1",
            createdAt: new Date(now.getTime() - 1000 * 60 * 50).toISOString(),
            read: false
        },
        {
            id: "n2",
            userId: "u1",
            type: "reply",
            fromUserId: "u2",
            tweetId: "t4",
            createdAt: new Date(now.getTime() - 1000 * 60 * 40).toISOString(),
            read: false
        },
        {
            id: "n3",
            userId: "u2",
            type: "follow",
            fromUserId: "u3",
            tweetId: null,
            createdAt: new Date(now.getTime() - 1000 * 60 * 180).toISOString(),
            read: true
        }
    ];

    const conversations = [
        {
            id: "c1",
            participants: ["u1", "u2"],
            messages: [
                {
                    id: "m1",
                    senderId: "u2",
                    text: "👋 Just saw your latest project drop. Nicely polished!",
                    createdAt: new Date(now.getTime() - 1000 * 60 * 120).toISOString()
                },
                {
                    id: "m2",
                    senderId: "u1",
                    text: "Thanks Jenny! Trying to make the most of vanilla JS before reaching for frameworks.",
                    createdAt: new Date(now.getTime() - 1000 * 60 * 90).toISOString()
                }
            ],
            unreadBy: { u1: 0, u2: 0 }
        }
    ];

    return {
        users: {
            byId: Object.fromEntries(users.map((u) => [u.id, u])),
            allIds: users.map((u) => u.id)
        },
        tweets: {
            byId: Object.fromEntries(tweets.map((t) => [t.id, t])),
            allIds: tweets.map((t) => t.id)
        },
        notifications,
        conversations,
        session: {
            currentUserId: "u1"
        },
        counters: {
            tweet: tweets.length + 1,
            user: users.length + 1,
            notification: notifications.length + 1,
            conversation: conversations.length + 1,
            message: 3
        }
    };
}

function attachGlobalListeners() {
    document.body.addEventListener("click", handleClick);
    document.body.addEventListener("submit", handleSubmit);
    document.body.addEventListener("input", handleInput);
}

function ensureSignedInUser() {
    if (!state.data.session.currentUserId) {
        openModal("account-switcher");
    }
}

function handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) {
        return;
    }

    const action = target.dataset.action;
    const payload = target.dataset;

    switch (action) {
        case "navigate":
            setRoute(payload.route);
            break;
        case "open-modal":
            openModal(payload.name, payload);
            break;
        case "close-modal":
            closeModal();
            break;
        case "switch-account":
            switchAccount(payload.userId);
            break;
        case "like":
            toggleLike(payload.tweetId);
            break;
        case "retweet":
            toggleRetweet(payload.tweetId);
            break;
        case "bookmark":
            toggleBookmark(payload.tweetId);
            break;
        case "open-profile":
            openProfile(payload.userId);
            break;
        case "follow":
            toggleFollow(payload.userId);
            break;
        case "reply":
            toggleReplyComposer(payload.tweetId);
            break;
        case "view-thread":
            openThread(payload.tweetId);
            break;
        case "set-profile-tab":
            setProfileTab(payload.tab);
            break;
        case "set-explore-tab":
            setExploreTab(payload.tab);
            break;
        case "mark-notifications-read":
            markNotificationsRead();
            break;
        case "open-conversation":
            openConversation(payload.conversationId);
            break;
        case "start-message":
            openModal("new-message", payload);
            break;
        case "delete-bookmark":
            toggleBookmark(payload.tweetId);
            break;
        case "start-new-tweet":
            openModal("composer");
            break;
        case "logout":
            logoutUser();
            break;
        case "set-search":
            state.searchQuery = payload.tag.startsWith("#") ? payload.tag : `#${payload.tag}`;
            setRoute("explore");
            break;
        case "fill-dm-username":
            {
                const input = document.getElementById("dm-username");
                if (input) {
                    input.value = payload.username;
                    const suggestions = document.getElementById("dm-suggestions");
                    if (suggestions) {
                        suggestions.innerHTML = "";
                    }
                }
            }
            break;
        default:
            break;
    }
}

function handleSubmit(event) {
    const form = event.target;
    if (!form.dataset.form) {
        return;
    }
    event.preventDefault();

    switch (form.dataset.form) {
        case "tweet-composer":
            submitTweet(form);
            break;
        case "reply-composer":
            submitReply(form);
            break;
        case "create-account":
            submitCreateAccount(form);
            break;
        case "update-profile":
            submitProfileUpdate(form);
            break;
        case "message-composer":
            submitMessage(form);
            break;
        case "modal-composer":
            submitModalTweet(form);
            break;
        case "modal-message":
            submitModalMessage(form);
            break;
        default:
            break;
    }
}

function handleInput(event) {
    const target = event.target;
    if (target.dataset.input === "search") {
        state.searchQuery = target.value;
        renderApp();
    } else if (target.dataset.input === "modal-autocomplete") {
        renderNewMessageResults(target.value);
    }
}

function setRoute(route) {
    state.route = route;
    if (route === "notifications") {
        markNotificationsRead();
    }
    if (route === "profile") {
        state.profileViewUserId = getCurrentUserId();
    }
    renderApp();
}

function openProfile(userId) {
    state.route = "profile";
    state.profileViewUserId = userId;
    state.profileTab = "tweets";
    renderApp();
}

function setProfileTab(tab) {
    state.profileTab = tab;
    renderMainColumn();
}

function setExploreTab(tab) {
    state.exploreTab = tab;
    renderMainColumn();
}

function openThread(tweetId) {
    state.route = "thread";
    state.threadRootId = tweetId;
    renderApp();
}

function openConversation(conversationId) {
    state.route = "messages";
    state.selectedConversationId = conversationId;
    markConversationRead(conversationId);
    renderApp();
}

function openModal(name, payload = null) {
    state.modals = { name, payload };
    renderModals();
}

function closeModal() {
    state.modals = { name: null, payload: null };
    renderModals();
}

function getCurrentUserId() {
    return state.data.session.currentUserId;
}

function getCurrentUser() {
    return state.data.users.byId[getCurrentUserId()];
}

function switchAccount(userId) {
    if (!state.data.users.byId[userId]) {
        return;
    }
    state.data.session.currentUserId = userId;
    state.profileViewUserId = userId;
    persistData();
    closeModal();
    renderApp();
    toast(`Signed in as @${state.data.users.byId[userId].username}`);
}

function logoutUser() {
    state.data.session.currentUserId = null;
    persistData();
    renderApp();
    ensureSignedInUser();
}

function submitTweet(form) {
    const textarea = form.querySelector("textarea");
    const text = textarea.value.trim();
    if (!text) {
        return;
    }
    createTweet({
        authorId: getCurrentUserId(),
        text,
        replyTo: null,
        mediaUrl: ""
    });
    textarea.value = "";
    renderApp();
    toast("Tweet posted");
}

function submitModalTweet(form) {
    const textarea = form.querySelector("textarea");
    const text = textarea.value.trim();
    if (!text) {
        return;
    }
    createTweet({
        authorId: getCurrentUserId(),
        text,
        replyTo: null,
        mediaUrl: ""
    });
    closeModal();
    renderApp();
    toast("Tweet posted");
}

function createTweet({ authorId, text, replyTo, mediaUrl }) {
    const id = `t${state.data.counters.tweet++}`;
    const createdAt = new Date().toISOString();
    const tweet = {
        id,
        authorId,
        text,
        createdAt,
        likes: [],
        retweets: [],
        replyTo,
        replies: [],
        mediaUrl
    };

    state.data.tweets.byId[id] = tweet;
    state.data.tweets.allIds.unshift(id);

    if (replyTo) {
        const parent = state.data.tweets.byId[replyTo];
        if (parent && !parent.replies.includes(id)) {
            parent.replies.unshift(id);
        }
        createNotification(parent.authorId, "reply", authorId, id);
    } else {
        notifyFollowers(authorId, id);
    }

    persistData();
    return tweet;
}

function submitReply(form) {
    const textarea = form.querySelector("textarea");
    const tweetId = form.dataset.tweetId;
    const text = textarea.value.trim();
    if (!text) {
        return;
    }
    createTweet({
        authorId: getCurrentUserId(),
        text,
        replyTo: tweetId,
        mediaUrl: ""
    });
    textarea.value = "";
    renderApp();
}

function submitCreateAccount(form) {
    const data = new FormData(form);
    const username = data.get("username").trim().toLowerCase();
    const displayName = data.get("displayName").trim();
    const bio = data.get("bio").trim();
    const location = data.get("location").trim();
    const website = data.get("website").trim();

    if (!username) {
        return;
    }
    const safeDisplayName = displayName || username;
    if (Object.values(state.data.users.byId).some((user) => user.username === username)) {
        toast("Username already taken");
        return;
    }

    const id = `u${state.data.counters.user++}`;
    const newUser = {
        id,
        username,
        displayName: safeDisplayName,
        bio,
        location,
        website,
        joinedAt: new Date().toISOString(),
        avatarSeed: safeDisplayName.slice(0, 2).toUpperCase(),
        bannerColor: randomBannerColor(),
        followers: [],
        following: [],
        likes: [],
        bookmarks: []
    };

    state.data.users.byId[id] = newUser;
    state.data.users.allIds.push(id);
    state.data.session.currentUserId = id;
    persistData();
    closeModal();
    renderApp();
    toast(`Welcome to Bluebird, ${displayName}!`);
}

function submitProfileUpdate(form) {
    const data = new FormData(form);
    const currentUser = getCurrentUser();

    currentUser.displayName = data.get("displayName").trim() || currentUser.displayName;
    currentUser.bio = data.get("bio").trim();
    currentUser.location = data.get("location").trim();
    currentUser.website = data.get("website").trim();
    currentUser.bannerColor = data.get("bannerColor") || currentUser.bannerColor;

    persistData();
    renderApp();
    toast("Profile updated");
}

function submitMessage(form) {
    const textarea = form.querySelector("textarea");
    const text = textarea.value.trim();
    if (!text) {
        return;
    }
    const conversationId = form.dataset.conversationId;
    appendMessage(conversationId, getCurrentUserId(), text);
    textarea.value = "";
    renderApp();
}

function submitModalMessage(form) {
    const data = new FormData(form);
    const username = data.get("username").trim().toLowerCase();
    const text = data.get("message").trim();
    if (!username || !text) {
        return;
    }
    const user = Object.values(state.data.users.byId).find((u) => u.username === username);
    if (!user) {
        toast("User not found");
        return;
    }
    const conversation = ensureConversation(getCurrentUserId(), user.id);
    appendMessage(conversation.id, getCurrentUserId(), text);
    state.selectedConversationId = conversation.id;
    closeModal();
    state.route = "messages";
    renderApp();
}

function appendMessage(conversationId, senderId, text) {
    const conversation = state.data.conversations.find((c) => c.id === conversationId);
    if (!conversation) {
        return;
    }
    const message = {
        id: `m${state.data.counters.message++}`,
        senderId,
        text,
        createdAt: new Date().toISOString()
    };
    conversation.messages.push(message);
    conversation.unreadBy = conversation.unreadBy || {};
    for (const participant of conversation.participants) {
        if (participant === senderId) {
            continue;
        }
        conversation.unreadBy[participant] = (conversation.unreadBy[participant] || 0) + 1;
    }
    createNotificationForMessage(conversation, senderId);
    persistData();
}

function ensureConversation(userA, userB) {
    let convo = state.data.conversations.find(
        (c) =>
            c.participants.includes(userA) &&
            c.participants.includes(userB) &&
            c.participants.length === 2
    );
    if (!convo) {
        convo = {
            id: `c${state.data.counters.conversation++}`,
            participants: [userA, userB],
            messages: [],
            unreadBy: { [userA]: 0, [userB]: 0 }
        };
        state.data.conversations.push(convo);
    }
    return convo;
}

function toggleLike(tweetId) {
    const tweet = state.data.tweets.byId[tweetId];
    if (!tweet) return;
    const userId = getCurrentUserId();
    const likes = new Set(tweet.likes);
    if (likes.has(userId)) {
        likes.delete(userId);
    } else {
        likes.add(userId);
        if (tweet.authorId !== userId) {
            createNotification(tweet.authorId, "like", userId, tweetId);
        }
    }
    tweet.likes = Array.from(likes);

    const user = getCurrentUser();
    const personalLikes = new Set(user.likes);
    if (personalLikes.has(tweetId)) {
        personalLikes.delete(tweetId);
    } else {
        personalLikes.add(tweetId);
    }
    user.likes = Array.from(personalLikes);

    persistData();
    renderApp();
}

function toggleRetweet(tweetId) {
    const tweet = state.data.tweets.byId[tweetId];
    if (!tweet) return;
    const userId = getCurrentUserId();
    const retweets = new Set(tweet.retweets);
    if (retweets.has(userId)) {
        retweets.delete(userId);
    } else {
        retweets.add(userId);
        if (tweet.authorId !== userId) {
            createNotification(tweet.authorId, "retweet", userId, tweetId);
        }
    }
    tweet.retweets = Array.from(retweets);
    persistData();
    renderApp();
}

function toggleBookmark(tweetId) {
    const user = getCurrentUser();
    const bookmarks = new Set(user.bookmarks || []);
    if (bookmarks.has(tweetId)) {
        bookmarks.delete(tweetId);
        toast("Removed from bookmarks");
    } else {
        bookmarks.add(tweetId);
        toast("Saved to bookmarks");
    }
    user.bookmarks = Array.from(bookmarks);
    persistData();
    renderApp();
}

function toggleFollow(targetId) {
    const currentUser = getCurrentUser();
    const targetUser = state.data.users.byId[targetId];
    if (!targetUser || currentUser.id === targetId) return;

    const currentFollowing = new Set(currentUser.following || []);
    const targetFollowers = new Set(targetUser.followers || []);

    if (currentFollowing.has(targetId)) {
        currentFollowing.delete(targetId);
        targetFollowers.delete(currentUser.id);
        toast(`Unfollowed @${targetUser.username}`);
    } else {
        currentFollowing.add(targetId);
        targetFollowers.add(currentUser.id);
        createNotification(targetId, "follow", currentUser.id, null);
        toast(`Following @${targetUser.username}`);
    }

    currentUser.following = Array.from(currentFollowing);
    targetUser.followers = Array.from(targetFollowers);

    persistData();
    renderApp();
}

function toggleReplyComposer(tweetId) {
    const element = document.querySelector(`[data-reply-box="${tweetId}"]`);
    if (element) {
        element.classList.toggle("hidden");
        const textarea = element.querySelector("textarea");
        if (textarea) {
            textarea.focus();
        }
    }
}

function markNotificationsRead() {
    const currentUserId = getCurrentUserId();
    let changed = false;
    for (const notification of state.data.notifications) {
        if (notification.userId === currentUserId && !notification.read) {
            notification.read = true;
            changed = true;
        }
    }
    if (changed) {
        persistData();
        renderSidebar();
        renderInfoColumn();
    }
}

function createNotification(userId, type, fromUserId, tweetId) {
    if (!userId || userId === fromUserId) return;
    const notification = {
        id: `n${state.data.counters.notification++}`,
        userId,
        type,
        fromUserId,
        tweetId: tweetId || null,
        createdAt: new Date().toISOString(),
        read: false
    };
    state.data.notifications.unshift(notification);
    persistData();
}

function createNotificationForMessage(conversation, senderId) {
    for (const participant of conversation.participants) {
        if (participant === senderId) continue;
        createNotification(participant, "message", senderId, null);
    }
}

function notifyFollowers(authorId, tweetId) {
    const author = state.data.users.byId[authorId];
    if (!author) return;
    for (const followerId of author.followers || []) {
        createNotification(followerId, "tweet", authorId, tweetId);
    }
}

function markConversationRead(conversationId) {
    if (!conversationId) return;
    const conversation = state.data.conversations.find((c) => c.id === conversationId);
    if (!conversation) return;
    const userId = getCurrentUserId();
    if (!conversation.unreadBy) {
        conversation.unreadBy = {};
    }
    if (conversation.unreadBy[userId]) {
        conversation.unreadBy[userId] = 0;
        persistData();
    }
}

function renderApp() {
    renderSidebar();
    renderMainColumn();
    renderInfoColumn();
    renderModals();
}

function renderSidebar() {
    const container = document.getElementById("sidebar");
    if (!container) return;
    const currentUser = getCurrentUser();
    const unreadNotifications = state.data.notifications.filter(
        (n) => n.userId === getCurrentUserId() && !n.read
    ).length;
    const unreadMessages = state.data.conversations.reduce((sum, convo) => {
        if (!convo.unreadBy) return sum;
        return sum + (convo.unreadBy[getCurrentUserId()] || 0);
    }, 0);

    const navItems = [
        { route: "home", icon: "🏠", label: "Home" },
        { route: "explore", icon: "🔍", label: "Explore" },
        {
            route: "notifications",
            icon: "🔔",
            label: "Notifications",
            badge: unreadNotifications
        },
        { route: "messages", icon: "💬", label: "Messages", badge: unreadMessages },
        { route: "bookmarks", icon: "🔖", label: "Bookmarks" },
        { route: "profile", icon: "👤", label: "Profile" },
        { route: "settings", icon: "⚙️", label: "Settings" }
    ];

    container.innerHTML = `
        <div class="sidebar-logo">
            <span style="font-size:1.6rem">🐦</span> Bluebird
        </div>
        <nav class="sidebar-nav">
            ${navItems
                .map((item) => {
                    const active = state.route === item.route ? "active" : "";
                    const badge =
                        item.badge && item.badge > 0
                            ? `<span class="badge">${item.badge}</span>`
                            : "";
                    return `
                        <button class="${active}" data-action="navigate" data-route="${item.route}">
                            <span>${item.icon}</span>
                            <span>${item.label}</span>
                            ${badge}
                        </button>
                    `;
                })
                .join("")}
        </nav>
        <button class="tweet-button" data-action="start-new-tweet">
            <span>Tweet</span> ✏️
        </button>
        ${
            currentUser
                ? `
                <div class="current-user-card" data-action="open-modal" data-name="account-switcher">
                    <img class="avatar" src="${getAvatarUrl(currentUser)}" alt="${escapeHtml(
                      currentUser.displayName
                  )}">
                    <div>
                        <div style="font-weight:600">${escapeHtml(currentUser.displayName)}</div>
                        <div style="color:var(--text-muted)">@${escapeHtml(currentUser.username)}</div>
                    </div>
                </div>`
                : `<button class="tweet-button" data-action="open-modal" data-name="account-switcher">
                        Sign in
                  </button>`
        }
    `;
}

function renderMainColumn() {
    const container = document.getElementById("main");
    if (!container) return;
    switch (state.route) {
        case "home":
            container.innerHTML = renderHome();
            break;
        case "explore":
            container.innerHTML = renderExplore();
            break;
        case "notifications":
            container.innerHTML = renderNotifications();
            break;
        case "messages":
            container.innerHTML = renderMessages();
            break;
        case "bookmarks":
            container.innerHTML = renderBookmarks();
            break;
        case "profile":
            container.innerHTML = renderProfile();
            break;
        case "thread":
            container.innerHTML = renderThread();
            break;
        case "settings":
            container.innerHTML = renderSettings();
            break;
        default:
            container.innerHTML = renderHome();
            break;
    }
}

function renderInfoColumn() {
    const container = document.getElementById("info-panel");
    if (!container) return;
    const trends = computeTrendingHashtags();
    const suggestions = computeWhoToFollow().slice(0, 3);
    const unreadNotifications = state.data.notifications.filter(
        (n) => n.userId === getCurrentUserId() && !n.read
    );

    container.innerHTML = `
        <div class="search-bar">
            <input type="search" placeholder="Search Bluebird" value="${escapeHtml(
                state.searchQuery
            )}" data-input="search">
        </div>
        <div class="panel">
            <h3>Trends for you</h3>
            ${
                trends.length
                    ? trends
                          .map(
                              (trend) => `
                <div class="trend-item">
                    <div>
                        <div style="font-weight:600">#${escapeHtml(trend.tag)}</div>
                        <span>${trend.count} tweets</span>
                    </div>
                    <button class="pill-button" data-action="set-search" data-tag="${escapeHtml(trend.tag)}">See</button>
                </div>
            `
                          )
                          .join("")
                    : `<div class="empty-state">No trending hashtags yet.</div>`
            }
        </div>
        <div class="panel">
            <h3>Who to follow</h3>
            ${
                suggestions.length
                    ? suggestions
                          .map(
                              (user) => `
                <div class="who-to-follow-item">
                    <div style="display:flex; gap:0.6rem; align-items:center;">
                        <img class="avatar" src="${getAvatarUrl(user)}" alt="${escapeHtml(
                                  user.displayName
                              )}">
                        <div>
                            <div style="font-weight:600">${escapeHtml(user.displayName)}</div>
                            <div style="color:var(--text-muted)">@${escapeHtml(user.username)}</div>
                        </div>
                    </div>
                    <button data-action="follow" data-user-id="${user.id}">Follow</button>
                </div>
            `
                          )
                          .join("")
                    : `<div class="empty-state">You follow everyone!</div>`
            }
        </div>
        <div class="panel">
            <h3>Latest notifications</h3>
            ${
                unreadNotifications.length
                    ? unreadNotifications
                          .slice(0, 4)
                          .map((notification) => renderNotificationItem(notification))
                          .join("")
                    : `<div class="empty-state">You're all caught up.</div>`
            }
        </div>
    `;

}

function renderHome() {
    const currentUser = getCurrentUser();
    const timelineTweets = computeTimelineTweets();

    return `
        <div class="column-header">Home</div>
        <section>
            ${currentUser ? renderComposer(currentUser) : ""}
            <div class="timeline">
                ${
                    timelineTweets.length
                        ? timelineTweets.map(renderTweetCard).join("")
                        : `<div class="empty-state">No tweets yet. Follow someone or share your thoughts!</div>`
                }
            </div>
        </section>
    `;
}

function renderComposer(user) {
    return `
        <form class="composer" data-form="tweet-composer">
            <img class="avatar" src="${getAvatarUrl(user)}" alt="${escapeHtml(user.displayName)}">
            <div style="flex:1;">
                <textarea name="tweet" rows="3" maxlength="${CHARACTER_LIMIT}" placeholder="What's happening?"></textarea>
                <div class="composer-footer">
                    <div class="composer-actions">
                        <span>🖼️</span>
                        <span>😊</span>
                        <span>📍</span>
                    </div>
                    <button class="tweet-button" type="submit">Tweet</button>
                </div>
            </div>
        </form>
    `;
}

function renderTweetCard(tweet) {
    const author = state.data.users.byId[tweet.authorId];
    const currentUserId = getCurrentUserId();
    const liked = tweet.likes.includes(currentUserId);
    const retweeted = tweet.retweets.includes(currentUserId);
    const currentUser = getCurrentUser();
    const bookmarked = currentUser?.bookmarks?.includes(tweet.id);

    return `
        <article class="tweet-card" data-tweet-id="${tweet.id}">
            <img class="avatar" src="${getAvatarUrl(author)}" alt="${escapeHtml(author.displayName)}" data-action="open-profile" data-user-id="${author.id}">
            <div>
                <div class="tweet-main" data-action="view-thread" data-tweet-id="${tweet.id}">
                    <div class="tweet-meta">
                        <span data-action="open-profile" data-user-id="${author.id}" style="font-weight:600; color:inherit;">${escapeHtml(
                            author.displayName
                        )}</span>
                        <span style="color:var(--text-muted);">@${escapeHtml(author.username)}</span>
                        <span>•</span>
                        <span title="${formatTimestamp(tweet.createdAt)}">${timeAgo(tweet.createdAt)}</span>
                    </div>
                    <div class="tweet-content">
                        ${linkifyTweet(tweet.text)}
                    </div>
                    ${
                        tweet.mediaUrl
                            ? `<div><img src="${tweet.mediaUrl}" alt="" style="width:100%; border-radius:16px; margin-top:0.6rem;"></div>`
                            : ""
                    }
                </div>
                <div class="tweet-actions">
                    <button data-action="reply" data-tweet-id="${tweet.id}">
                        💬 <span>${tweet.replies.length}</span>
                    </button>
                    <button data-action="retweet" data-tweet-id="${tweet.id}" class="${retweeted ? "activated" : ""}">
                        🔁 <span>${tweet.retweets.length}</span>
                    </button>
                    <button data-action="like" data-tweet-id="${tweet.id}" class="${liked ? "activated" : ""}">
                        ❤️ <span>${tweet.likes.length}</span>
                    </button>
                    <button data-action="bookmark" data-tweet-id="${tweet.id}" class="${bookmarked ? "activated" : ""}">
                        🔖
                    </button>
                </div>
                ${
                    tweet.replies.length
                        ? `<div class="reply-thread">
                            ${tweet.replies
                                .map((replyId) => {
                                    const reply = state.data.tweets.byId[replyId];
                                    if (!reply) return "";
                                    const replyAuthor = state.data.users.byId[reply.authorId];
                                    return `
                                        <div class="reply-card">
                                            <img class="avatar" src="${getAvatarUrl(replyAuthor)}" alt="${escapeHtml(
                                        replyAuthor.displayName
                                    )}" data-action="open-profile" data-user-id="${replyAuthor.id}">
                                            <div>
                                                <div class="tweet-meta">
                                                    <span data-action="open-profile" data-user-id="${replyAuthor.id}" style="font-weight:600;">${escapeHtml(
                                                        replyAuthor.displayName
                                                    )}</span>
                                                    <span>@${escapeHtml(replyAuthor.username)}</span>
                                                    <span>•</span>
                                                    <span>${timeAgo(reply.createdAt)}</span>
                                                </div>
                                                <div class="tweet-content">
                                                    ${linkifyTweet(reply.text)}
                                                </div>
                                            </div>
                                        </div>
                                    `;
                                })
                                .join("")}
                          </div>`
                        : ""
                }
                <div class="reply-form hidden" data-reply-box="${tweet.id}">
                    ${
                        currentUser
                            ? `<img class="avatar" src="${getAvatarUrl(currentUser)}" alt="">`
                            : ""
                    }
                    <form data-form="reply-composer" data-tweet-id="${tweet.id}" style="flex:1;">
                        <textarea name="reply" rows="2" placeholder="Tweet your reply"></textarea>
                        <div style="display:flex; justify-content:flex-end; margin-top:0.4rem;">
                            <button class="tweet-button" type="submit" style="padding:0.4rem 1.2rem;">Reply</button>
                        </div>
                    </form>
                </div>
            </div>
        </article>
    `;
}

function renderExplore() {
    const matches = searchTweets(state.searchQuery);
    const people = searchUsers(state.searchQuery);

    return `
        <div class="column-header">Explore</div>
        <div class="tab-bar">
            <button data-action="set-explore-tab" data-tab="top" class="${state.exploreTab === "top" ? "active" : ""}">Top</button>
            <button data-action="set-explore-tab" data-tab="people" class="${state.exploreTab === "people" ? "active" : ""}">People</button>
        </div>
        <section class="timeline">
            ${
                state.exploreTab === "people"
                    ? people.length
                        ? people
                              .map(
                                  (user) => `
                        <div class="tweet-card" style="grid-template-columns:64px 1fr; cursor:default;">
                            <img class="avatar" src="${getAvatarUrl(user)}" alt="${escapeHtml(user.displayName)}">
                            <div>
                                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                                    <div>
                                        <div style="font-weight:600;" data-action="open-profile" data-user-id="${user.id}">
                                            ${escapeHtml(user.displayName)}
                                        </div>
                                        <div style="color:var(--text-muted);">@${escapeHtml(user.username)}</div>
                                    </div>
                                    <button class="pill-button" data-action="follow" data-user-id="${user.id}">
                                        ${getCurrentUser().following.includes(user.id) ? "Following" : "Follow"}
                                    </button>
                                </div>
                                <p style="margin-top:0.6rem;">${escapeHtml(user.bio || "")}</p>
                                <div style="color:var(--text-muted); font-size:0.9rem; margin-top:0.4rem;">
                                    ${user.followers.length} followers • ${user.following.length} following
                                </div>
                            </div>
                        </div>
                    `
                              )
                              .join("")
                        : `<div class="empty-state">No people match your search yet.</div>`
                    : matches.length
                    ? matches.map(renderTweetCard).join("")
                    : `<div class="empty-state">Try searching for keywords, hashtags, or @usernames.</div>`
            }
        </section>
    `;
}

function renderNotifications() {
    const currentUserId = getCurrentUserId();
    const list = state.data.notifications.filter((n) => n.userId === currentUserId);
    return `
        <div class="column-header">Notifications</div>
        <section class="timeline">
            ${
                list.length
                    ? list
                          .map((notification) => renderNotificationCard(notification))
                          .join("")
                    : `<div class="empty-state">No notifications yet. Interact with others to get the conversation started.</div>`
            }
        </section>
    `;
}

function renderNotificationCard(notification) {
    const fromUser = state.data.users.byId[notification.fromUserId];
    const tweet = notification.tweetId ? state.data.tweets.byId[notification.tweetId] : null;
    const icon = {
        like: "❤️",
        retweet: "🔁",
        reply: "💬",
        follow: "➕",
        tweet: "🐦",
        message: "💬"
    }[notification.type];

    const actionText = {
        like: "liked your tweet",
        retweet: "re-tweeted you",
        reply: "replied to your tweet",
        follow: "followed you",
        tweet: "posted a new tweet",
        message: "sent you a message"
    }[notification.type];

    return `
        <div class="tweet-card" style="cursor:default;">
            <div style="font-size:1.3rem;">${icon || "🔔"}</div>
            <div>
                <div style="display:flex; justify-content:space-between;">
                    <div class="tweet-meta">
                        <span>${escapeHtml(fromUser.displayName)}</span>
                        <span>@${escapeHtml(fromUser.username)}</span>
                        <span>•</span>
                        <span>${timeAgo(notification.createdAt)}</span>
                    </div>
                    ${
                        !notification.read
                            ? `<span class="badge" style="background:var(--primary);">New</span>`
                            : ""
                    }
                </div>
                <div style="margin:0.4rem 0;">${actionText}</div>
                ${
                    tweet
                        ? `<blockquote style="border-left:4px solid var(--primary); padding-left:0.6rem; margin:0;">
                        ${escapeHtml(tweet.text.slice(0, 140))}${tweet.text.length > 140 ? "…" : ""}
                    </blockquote>`
                        : ""
                }
            </div>
        </div>
    `;
}

function renderNotificationItem(notification) {
    const fromUser = state.data.users.byId[notification.fromUserId];
    return `
        <div class="notification-item">
            <div>
                <div style="font-weight:600;">${escapeHtml(fromUser.displayName)}</div>
                <div style="color:var(--text-muted); font-size:0.9rem;">
                    ${notification.type.toUpperCase()} • ${timeAgo(notification.createdAt)}
                </div>
            </div>
            <button class="pill-button" data-action="open-profile" data-user-id="${fromUser.id}">View</button>
        </div>
    `;
}

function renderMessages() {
    const userId = getCurrentUserId();
    const conversations = state.data.conversations.filter((conversation) =>
        conversation.participants.includes(userId)
    );
    const selected =
        conversations.find((conversation) => conversation.id === state.selectedConversationId) ||
        conversations[0];
    if (selected && selected.id !== state.selectedConversationId) {
        state.selectedConversationId = selected.id;
        markConversationRead(selected.id);
    }

    return `
        <div class="column-header" style="display:flex; justify-content:space-between; align-items:center;">
            <span>Messages</span>
            <button class="pill-button" data-action="open-modal" data-name="new-message">New message</button>
        </div>
        <div style="display:grid; grid-template-columns: minmax(200px, 260px) 1fr; min-height: calc(100vh - 60px);">
            <div style="border-right:1px solid var(--border); padding:1rem;">
                <div class="conversation-list">
                    ${
                        conversations.length
                            ? conversations
                                  .map((conversation) => {
                                      const partner = getConversationPartner(conversation, userId);
                                      const unread = conversation.unreadBy?.[userId] || 0;
                                      const lastMessage =
                                          conversation.messages[conversation.messages.length - 1];
                                      return `
                                        <div class="conversation-item ${
                                            selected && selected.id === conversation.id ? "active" : ""
                                        }" data-action="open-conversation" data-conversation-id="${conversation.id}">
                                            <div>
                                                <div style="font-weight:600;">${escapeHtml(
                                                    partner.displayName
                                                )}</div>
                                                <div style="color:var(--text-muted); font-size:0.85rem;">
                                                    ${
                                                        lastMessage
                                                            ? `${escapeHtml(
                                                                  state.data.users.byId[
                                                                      lastMessage.senderId
                                                                  ].displayName
                                                              )}: ${escapeHtml(lastMessage.text.slice(0, 40))}${
                                                                  lastMessage.text.length > 40 ? "…" : ""
                                                              }`
                                                            : "No messages yet"
                                                    }
                                                </div>
                                            </div>
                                            ${
                                                unread
                                                    ? `<span class="badge" style="background:var(--primary);">${unread}</span>`
                                                    : ""
                                            }
                                        </div>
                                    `;
                                  })
                                  .join("")
                            : `<div class="empty-state">No conversations yet.</div>`
                    }
                </div>
            </div>
            <div style="padding:1.2rem;">
                ${
                    selected
                        ? renderConversation(selected)
                        : `<div class="empty-state">Select a conversation to view messages.</div>`
                }
            </div>
        </div>
    `;
}

function renderConversation(conversation) {
    const partner = getConversationPartner(conversation, getCurrentUserId());
    return `
        <div style="display:flex; flex-direction:column; gap:1rem; height:100%;">
            <div style="display:flex; align-items:center; gap:0.8rem;">
                <img class="avatar" src="${getAvatarUrl(partner)}" alt="${escapeHtml(partner.displayName)}">
                <div>
                    <div style="font-weight:700; font-size:1.1rem;">${escapeHtml(partner.displayName)}</div>
                    <div style="color:var(--text-muted);">@${escapeHtml(partner.username)}</div>
                </div>
            </div>
            <div class="message-thread">
                ${
                    conversation.messages.length
                        ? conversation.messages
                              .map((message) => {
                                  const outgoing = message.senderId === getCurrentUserId();
                                  return `
                                    <div class="message-bubble ${
                                        outgoing ? "outgoing" : "incoming"
                                    }" title="${formatTimestamp(message.createdAt)}">
                                        ${escapeHtml(message.text)}
                                        <div style="font-size:0.75rem; margin-top:0.4rem; opacity:0.75;">
                                            ${timeAgo(message.createdAt)}
                                        </div>
                                    </div>
                                `;
                              })
                              .join("")
                        : `<div class="empty-state" style="background:transparent; padding:0;">Say hello 👋</div>`
                }
            </div>
            <form class="message-composer" data-form="message-composer" data-conversation-id="${conversation.id}">
                <textarea name="message" placeholder="Start a message"></textarea>
                <button class="tweet-button" type="submit" style="padding:0 1.4rem;">Send</button>
            </form>
        </div>
    `;
}

function renderBookmarks() {
    const user = getCurrentUser();
    const bookmarks = (user.bookmarks || []).map((id) => state.data.tweets.byId[id]).filter(Boolean);
    return `
        <div class="column-header">Bookmarks</div>
        <section class="timeline">
            ${
                bookmarks.length
                    ? bookmarks
                          .map((tweet) => renderTweetCard(tweet))
                          .join("")
                    : `<div class="empty-state">No bookmarks saved. Keep track of tweets you love here.</div>`
            }
        </section>
    `;
}

function renderProfile() {
    const userId = state.profileViewUserId || getCurrentUserId();
    const user = state.data.users.byId[userId];
    if (!user) {
        return `<div class="column-header">Profile</div><div class="empty-state">Profile not found.</div>`;
    }
    const isCurrentUser = userId === getCurrentUserId();
    const tweets = state.data.tweets.allIds
        .map((id) => state.data.tweets.byId[id])
        .filter((tweet) => tweet.authorId === userId);
    const replies = tweets.filter((tweet) => tweet.replyTo);
    const media = tweets.filter((tweet) => tweet.mediaUrl);
    const likes = (user.likes || []).map((id) => state.data.tweets.byId[id]).filter(Boolean);

    let list = tweets;
    if (state.profileTab === "replies") {
        list = replies;
    } else if (state.profileTab === "media") {
        list = media;
    } else if (state.profileTab === "likes") {
        list = likes;
    }

    return `
        <div class="column-header">
            <div style="font-weight:700;">${escapeHtml(user.displayName)}</div>
            <div style="font-size:0.9rem; color:var(--text-muted);">${tweets.length} Tweets</div>
        </div>
        <div class="profile-header">
            <div class="profile-banner" style="background:${user.bannerColor || "#1d9bf0"};"></div>
            <img class="profile-avatar" src="${getAvatarUrl(user)}" alt="${escapeHtml(user.displayName)}">
            <div class="profile-actions">
                ${
                    isCurrentUser
                        ? `<button class="pill-button" data-action="navigate" data-route="settings">Edit profile</button>`
                        : `<button class="pill-button" data-action="follow" data-user-id="${user.id}">
                            ${getCurrentUser().following.includes(user.id) ? "Following" : "Follow"}
                        </button>`
                }
                ${
                    !isCurrentUser
                        ? `<button class="pill-button" data-action="start-message" data-user-id="${user.id}">Message</button>`
                        : ""
                }
            </div>
        </div>
        <div class="profile-meta">
            <span class="name">${escapeHtml(user.displayName)}</span>
            <span class="username">@${escapeHtml(user.username)}</span>
            <div class="bio">${escapeHtml(user.bio || "")}</div>
            <div style="display:flex; gap:1rem; color:var(--text-muted); font-size:0.95rem; margin-top:0.6rem;">
                ${user.location ? `<span>📍 ${escapeHtml(user.location)}</span>` : ""}
                ${user.website ? `<span>🔗 <a href="${user.website}" target="_blank" rel="noopener">${escapeHtml(user.website)}</a></span>` : ""}
                <span>📅 Joined ${new Date(user.joinedAt).toLocaleDateString()}</span>
            </div>
            <div class="profile-stats">
                <span><strong>${user.following.length}</strong> Following</span>
                <span><strong>${user.followers.length}</strong> Followers</span>
            </div>
        </div>
        <div class="tab-bar">
            <button data-action="set-profile-tab" data-tab="tweets" class="${state.profileTab === "tweets" ? "active" : ""}">Tweets</button>
            <button data-action="set-profile-tab" data-tab="replies" class="${state.profileTab === "replies" ? "active" : ""}">Replies</button>
            <button data-action="set-profile-tab" data-tab="media" class="${state.profileTab === "media" ? "active" : ""}">Media</button>
            <button data-action="set-profile-tab" data-tab="likes" class="${state.profileTab === "likes" ? "active" : ""}">Likes</button>
        </div>
        <section class="timeline">
            ${
                list.length
                    ? list.map(renderTweetCard).join("")
                    : `<div class="empty-state">${state.profileTab === "likes" ? "No likes yet." : "No tweets yet."}</div>`
            }
        </section>
    `;
}

function renderThread() {
    const tweet = state.data.tweets.byId[state.threadRootId];
    if (!tweet) {
        return `<div class="column-header">Tweet</div><div class="empty-state">Tweet not found.</div>`;
    }
    const ancestors = collectTweetAncestors(tweet);
    const descendants = collectThreadReplies(tweet);
    return `
        <div class="column-header">
            <button class="pill-button" data-action="navigate" data-route="home">Back</button>
        </div>
        <section class="timeline">
            ${ancestors.map(renderTweetCard).join("")}
            ${renderTweetCard(tweet)}
            ${descendants.map(renderTweetCard).join("")}
        </section>
    `;
}

function renderSettings() {
    const user = getCurrentUser();
    return `
        <div class="column-header">Settings</div>
        <div style="padding:1.5rem;">
            <form class="panel" data-form="update-profile">
                <h3>Edit profile</h3>
                <div class="form-field">
                    <label for="displayName">Display name</label>
                    <input type="text" id="displayName" name="displayName" value="${escapeHtml(user.displayName)}">
                </div>
                <div class="form-field">
                    <label for="bio">Bio</label>
                    <textarea id="bio" name="bio" rows="3">${escapeHtml(user.bio || "")}</textarea>
                </div>
                <div class="form-field">
                    <label for="location">Location</label>
                    <input type="text" id="location" name="location" value="${escapeHtml(user.location || "")}">
                </div>
                <div class="form-field">
                    <label for="website">Website</label>
                    <input type="url" id="website" name="website" value="${escapeHtml(user.website || "")}">
                </div>
                <div class="form-field">
                    <label for="bannerColor">Banner color</label>
                    <input type="color" id="bannerColor" name="bannerColor" value="${user.bannerColor || "#1d9bf0"}">
                </div>
                <div style="display:flex; justify-content:flex-end; gap:0.6rem;">
                    <button type="button" class="pill-button" data-action="navigate" data-route="profile">Cancel</button>
                    <button type="submit" class="tweet-button" style="padding:0.6rem 1.2rem;">Save</button>
                </div>
            </form>
            <div style="margin-top:1.4rem;">
                <button class="pill-button" data-action="logout">Log out</button>
            </div>
        </div>
    `;
}

function renderModals() {
    const root = document.getElementById("modal-root");
    if (!root) return;
    const { name } = state.modals;
    if (!name) {
        root.innerHTML = "";
        return;
    }
    let content = "";
    if (name === "account-switcher") {
        content = renderAccountSwitcherModal();
    } else if (name === "composer") {
        content = renderComposerModal();
    } else if (name === "new-message") {
        content = renderNewMessageModal(state.modals.payload);
    }
    root.innerHTML = `
        <div class="modal-backdrop" data-action="close-modal">
            <div class="modal" data-stop-propagation>
                ${content}
            </div>
        </div>
    `;
    root.querySelector(".modal-backdrop").addEventListener("click", (event) => {
        if (event.target.matches(".modal-backdrop")) {
            closeModal();
        }
    });
}

function renderAccountSwitcherModal() {
    const currentUserId = getCurrentUserId();
    const users = state.data.users.allIds.map((id) => state.data.users.byId[id]);
    return `
        <header>
            <h3>Choose an account</h3>
            <button class="pill-button" data-action="close-modal">Close</button>
        </header>
        <div class="modal-content">
            <div class="user-list">
                ${users
                    .map(
                        (user) => `
                            <div class="user-row" data-action="switch-account" data-user-id="${user.id}">
                                <img class="avatar" src="${getAvatarUrl(user)}" alt="${escapeHtml(user.displayName)}">
                                <div style="flex:1;">
                                    <div style="font-weight:600;">${escapeHtml(user.displayName)}</div>
                                    <div style="color:var(--text-muted);">@${escapeHtml(user.username)}</div>
                                </div>
                                ${
                                    user.id === currentUserId
                                        ? `<span class="badge" style="background:var(--primary);">Current</span>`
                                        : ""
                                }
                            </div>
                        `
                    )
                    .join("")}
            </div>
            <hr style="margin:1.2rem 0; border:none; border-top:1px solid var(--border);">
            <form data-form="create-account">
                <h4 style="margin-bottom:1rem;">Create a new account</h4>
                <div class="form-field">
                    <label for="new-username">Username</label>
                    <input id="new-username" name="username" placeholder="lowercase handle" required>
                </div>
                <div class="form-field">
                    <label for="new-display">Display name</label>
                    <input id="new-display" name="displayName" placeholder="What should we call you?" required>
                </div>
                <div class="form-field">
                    <label for="new-bio">Bio</label>
                    <textarea id="new-bio" name="bio" rows="2" placeholder="Optional bio"></textarea>
                </div>
                <div class="form-field">
                    <label for="new-location">Location</label>
                    <input id="new-location" name="location" placeholder="Optional location">
                </div>
                <div class="form-field">
                    <label for="new-website">Website</label>
                    <input id="new-website" name="website" type="url" placeholder="https://your-site.com">
                </div>
                <footer>
                    <button type="button" class="pill-button" data-action="close-modal">Cancel</button>
                    <button type="submit" class="tweet-button">Create & sign in</button>
                </footer>
            </form>
        </div>
    `;
}

function renderComposerModal() {
    return `
        <header>
            <h3>Tweet</h3>
            <button class="pill-button" data-action="close-modal">Close</button>
        </header>
        <div class="modal-content">
            <form data-form="modal-composer">
                <textarea name="tweet" rows="5" maxlength="${CHARACTER_LIMIT}" placeholder="What's happening?" style="width:100%; border:none; outline:none;"></textarea>
                <div style="display:flex; justify-content:flex-end; margin-top:1rem;">
                    <button class="tweet-button" type="submit">Tweet</button>
                </div>
            </form>
        </div>
    `;
}

function renderNewMessageModal(payload) {
    const prefill = payload?.userId
        ? state.data.users.byId[payload.userId]?.username ?? ""
        : "";
    return `
        <header>
            <h3>New message</h3>
            <button class="pill-button" data-action="close-modal">Close</button>
        </header>
        <div class="modal-content">
            <form data-form="modal-message">
                <div class="form-field">
                    <label for="dm-username">To</label>
                    <input id="dm-username" name="username" placeholder="@username" autocomplete="off" data-input="modal-autocomplete" value="${escapeHtml(prefill)}">
                    <div id="dm-suggestions"></div>
                </div>
                <div class="form-field">
                    <label for="dm-message">Message</label>
                    <textarea id="dm-message" name="message" rows="3" placeholder="Send a message"></textarea>
                </div>
                <footer>
                    <button type="button" class="pill-button" data-action="close-modal">Cancel</button>
                    <button type="submit" class="tweet-button">Send</button>
                </footer>
            </form>
        </div>
    `;
}

function renderNewMessageResults(query) {
    const suggestionsContainer = document.getElementById("dm-suggestions");
    if (!suggestionsContainer) return;
    const trimmed = query.trim().replace(/^@/, "");
    if (!trimmed) {
        suggestionsContainer.innerHTML = "";
        return;
    }
    const matches = state.data.users.allIds
        .map((id) => state.data.users.byId[id])
        .filter((user) => user.username.toLowerCase().includes(trimmed.toLowerCase()))
        .slice(0, 5);
    suggestionsContainer.innerHTML = matches
        .map(
            (user) => `
            <div class="user-row" data-action="fill-dm-username" data-username="${user.username}">
                <img class="avatar" src="${getAvatarUrl(user)}" alt="">
                <div>
                    <div style="font-weight:600">${escapeHtml(user.displayName)}</div>
                    <div style="color:var(--text-muted);">@${escapeHtml(user.username)}</div>
                </div>
            </div>
        `
        )
        .join("");
}

function renderNotificationItemCompact(notification) {
    const fromUser = state.data.users.byId[notification.fromUserId];
    return `
        <div style="display:flex; gap:0.6rem;">
            <span>•</span>
            <span><strong>${escapeHtml(fromUser.displayName)}</strong> ${notification.type}</span>
        </div>
    `;
}

function computeTimelineTweets() {
    const currentUser = getCurrentUser();
    if (!currentUser) return [];
    const visibleAuthors = new Set([currentUser.id, ...(currentUser.following || [])]);
    return state.data.tweets.allIds
        .map((id) => state.data.tweets.byId[id])
        .filter((tweet) => visibleAuthors.has(tweet.authorId))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function computeTrendingHashtags() {
    const counts = {};
    for (const tweetId of state.data.tweets.allIds) {
        const tweet = state.data.tweets.byId[tweetId];
        const tags = extractHashtags(tweet.text);
        for (const tag of tags) {
            counts[tag] = (counts[tag] || 0) + 1;
        }
    }
    return Object.entries(counts)
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);
}

function computeWhoToFollow() {
    const currentUser = getCurrentUser();
    if (!currentUser) return [];
    const following = new Set([currentUser.id, ...(currentUser.following || [])]);
    return state.data.users.allIds
        .map((id) => state.data.users.byId[id])
        .filter((user) => !following.has(user.id))
        .sort((a, b) => b.followers.length - a.followers.length);
}

function searchTweets(query) {
    if (!query) {
        return state.data.tweets.allIds
            .map((id) => state.data.tweets.byId[id])
            .slice(0, 20);
    }
    const normalized = query.trim().toLowerCase();
    return state.data.tweets.allIds
        .map((id) => state.data.tweets.byId[id])
        .filter((tweet) => {
            if (tweet.text.toLowerCase().includes(normalized)) {
                return true;
            }
            const author = state.data.users.byId[tweet.authorId];
            return (
                author.username.toLowerCase().includes(normalized) ||
                author.displayName.toLowerCase().includes(normalized)
            );
        });
}

function searchUsers(query) {
    if (!query) {
        return state.data.users.allIds.map((id) => state.data.users.byId[id]);
    }
    const normalized = query.trim().replace(/^@/, "").toLowerCase();
    return state.data.users.allIds
        .map((id) => state.data.users.byId[id])
        .filter(
            (user) =>
                user.username.toLowerCase().includes(normalized) ||
                user.displayName.toLowerCase().includes(normalized) ||
                (user.bio || "").toLowerCase().includes(normalized)
        );
}

function extractHashtags(text) {
    const matches = text.match(/#(\w+)/g);
    return matches ? matches.map((tag) => tag.slice(1).toLowerCase()) : [];
}

function collectTweetAncestors(tweet) {
    const sequence = [];
    let current = tweet;
    while (current.replyTo) {
        const parent = state.data.tweets.byId[current.replyTo];
        if (!parent) break;
        sequence.unshift(parent);
        current = parent;
    }
    return sequence;
}

function collectThreadReplies(tweet) {
    const results = [];
    function traverse(t) {
        for (const replyId of t.replies || []) {
            const reply = state.data.tweets.byId[replyId];
            if (reply) {
                results.push(reply);
                traverse(reply);
            }
        }
    }
    traverse(tweet);
    return results;
}

function getConversationPartner(conversation, userId) {
    const partnerId = conversation.participants.find((id) => id !== userId) || userId;
    return state.data.users.byId[partnerId];
}

function renderNotificationItemSmall(notification) {
    const fromUser = state.data.users.byId[notification.fromUserId];
    return `
        <div>
            <strong>${escapeHtml(fromUser.displayName)}</strong>
            <span style="color:var(--text-muted);"> ${notification.type}</span>
        </div>
    `;
}

function escapeHtml(str) {
    if (!str && str !== 0) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function linkifyTweet(text) {
    const escaped = escapeHtml(text);
    return escaped
        .replace(/(@\w+)/g, (match) => {
            const username = match.slice(1);
            const user = Object.values(state.data.users.byId).find(
                (user) => user.username.toLowerCase() === username.toLowerCase()
            );
            return user
                ? `<span data-action="open-profile" data-user-id="${user.id}" style="color:var(--primary); cursor:pointer;">${match}</span>`
                : match;
        })
        .replace(/(#\w+)/g, (match) => {
            return `<span style="color:var(--primary); cursor:pointer;" data-action="set-search" data-tag="${match.slice(
                1
            )}">${match}</span>`;
        })
        .replace(
            /(https?:\/\/[^\s]+)/g,
            (match) => `<a href="${match}" target="_blank" rel="noopener">${match}</a>`
        );
}

function timeAgo(dateString) {
    const now = new Date();
    const then = new Date(dateString);
    const diff = (now - then) / 1000;
    if (diff < 60) return `${Math.floor(diff)}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 3600 * 24) return `${Math.floor(diff / 3600)}h`;
    if (diff < 3600 * 24 * 7) return `${Math.floor(diff / 86400)}d`;
    return then.toLocaleDateString();
}

function formatTimestamp(dateString) {
    return new Date(dateString).toLocaleString();
}

function getAvatarUrl(user) {
    if (user.avatarUrl) {
        return user.avatarUrl;
    }
    const initials = (user.avatarSeed || user.displayName || user.username || "U")
        .slice(0, 2)
        .toUpperCase();
    const bg = user.bannerColor || randomBannerColor();
    return generateAvatarDataUri(initials, bg);
}

function generateAvatarDataUri(initials, background) {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">
            <rect width="128" height="128" rx="64" ry="64" fill="${background}"/>
            <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-size="56" font-family="Inter, sans-serif" fill="white">${initials}</text>
        </svg>
    `;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
}

function randomBannerColor() {
    const hues = [197, 204, 217, 320, 30];
    const hue = hues[Math.floor(Math.random() * hues.length)];
    return `hsl(${hue}, 82%, 54%)`;
}

const toastQueue = [];
let toastTimeout;

function toast(message) {
    toastQueue.push(message);
    if (toastQueue.length === 1) {
        showNextToast();
    }
}

function showNextToast() {
    if (!toastQueue.length) return;
    const container = document.getElementById("toast-container");
    if (!container) return;
    const message = toastQueue[0];
    container.innerHTML = `<div class="toast">${escapeHtml(message)}</div>`;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toastQueue.shift();
        container.innerHTML = "";
        showNextToast();
    }, 2200);
}
