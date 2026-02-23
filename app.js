import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Populated by init() after fetching /api/config
let auth, db;
let CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET;

// --- STATE MANAGEMENT ---
let appState = {
    currentUser: null,
    userDoc: null, // local copy of firestore doc
    allUsersPreview: [] // for admin
};

// Return total items in the template
const getTotalItemsCount = () => {
    let count = 0;
    window.checklistTemplate.sections.forEach(sec => {
        if (sec.items) count += sec.items.length;
        if (sec.subsections) {
            sec.subsections.forEach(sub => {
                count += sub.items.length;
            });
        }
    });
    return count;
};

const formatDate = (ds) => new Date(ds).toLocaleDateString();

const appDiv = document.getElementById('app');

const renderNav = () => {
    if (!appState.currentUser) return '';
    const isAdmin = appState.currentUser.email === 'admin@lossfunk.com';
    return `
        <nav>
            <div class="logo">
                <i class="ri-checkbox-multiple-line"></i>
                Lossfunk Checklists
            </div>
            <div class="nav-actions">
                <span>${appState.currentUser.email.split('@')[0]}</span>
                ${isAdmin ?
            `<button class="btn btn-outline" onclick="window.renderAdminDashboard()">Admin Dash</button>` :
            `<button class="btn btn-outline" onclick="window.renderUserDashboard()">My Dash</button>`
        }
                <button class="btn btn-outline" onclick="window.logout()">Logout</button>
            </div>
        </nav>
    `;
};

// --- AUTH & INIT ---
async function init() {
    try {
        const res = await fetch('/api/config');
        if (!res.ok) throw new Error(`Config endpoint returned ${res.status}`);
        const { firebaseConfig, cloudinaryCloudName, cloudinaryUploadPreset } = await res.json();

        const app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
        CLOUDINARY_CLOUD_NAME = cloudinaryCloudName;
        CLOUDINARY_UPLOAD_PRESET = cloudinaryUploadPreset;

        onAuthStateChanged(auth, async (user) => {
            if (user) {
                appState.currentUser = user;
                const isAdmin = user.email === 'admin@lossfunk.com';

                if (isAdmin) {
                    await fetchAllUsersForAdmin();
                    window.renderAdminDashboard();
                } else {
                    await loadUserDoc(user.uid, user.email);
                    window.renderUserDashboard();
                }
            } else {
                appState.currentUser = null;
                appState.userDoc = null;
                window.activeClRef = { uid: null, clId: null, isReadOnly: false };
                window.renderLogin();
            }
        });
    } catch (err) {
        console.error('Initialization failed:', err);
        document.getElementById('app').innerHTML = `
            <div style="display:flex; justify-content:center; align-items:center; height:100vh; font-family:sans-serif; color:#666;">
                <div style="text-align:center;">
                    <p>Failed to initialize app. Please refresh the page.</p>
                    <p style="font-size:0.8em; margin-top:0.5rem;">${err.message}</p>
                </div>
            </div>`;
    }
}

init();

const loadUserDoc = async (uid, email) => {
    try {
        const dRef = doc(db, "users", uid);
        const snap = await getDoc(dRef);
        if (!snap.exists()) {
            const newData = { email: email, role: 'user', checklists: [] };
            await setDoc(dRef, newData);
            appState.userDoc = newData;
        } else {
            appState.userDoc = snap.data();
        }
    } catch (err) {
        console.error("Error loading user doc:", err);
        alert("Failed to load user data from database: " + err.message);
    }
};

const fetchAllUsersForAdmin = async () => {
    appState.allUsersPreview = [];
    const querySnapshot = await getDocs(collection(db, "users"));
    querySnapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.role !== 'admin') {
            appState.allUsersPreview.push({ uid: docSnap.id, ...d });
        }
    });
};

window.login = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.innerHTML = 'Connecting...';
    btn.disabled = true;

    // Use dummy email suffix to keep username simple visually
    let username = document.getElementById('username').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const email = username + '@lossfunk.com';

    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
            try {
                await createUserWithEmailAndPassword(auth, email, password);
            } catch (err) {
                alert(err.message);
                btn.innerHTML = 'Continue';
                btn.disabled = false;
            }
        } else {
            alert(error.message);
            btn.innerHTML = 'Continue';
            btn.disabled = false;
        }
    }
};

window.logout = () => {
    signOut(auth);
};

window.renderLogin = () => {
    appDiv.innerHTML = `
        <div class="login-screen fade-in">
            <div class="login-box glass">
                <h1>Sign In</h1>
                <p>Login or auto-register securely with Firebase.</p>
                <form onsubmit="window.login(event)">
                    <div class="input-group">
                        <label for="username">Username</label>
                        <input type="text" id="username" placeholder="e.g. your_name" required autocomplete="username">
                    </div>
                    <div class="input-group">
                        <label for="password">Password</label>
                        <input type="password" id="password" placeholder="••••••••" required autocomplete="current-password">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center;">Continue</button>
                    <div style="margin-top:20px; font-size: 0.8em; color: var(--text-muted);">
                        Admin account: login with user 'admin'
                    </div>
                </form>
            </div>
        </div>
    `;
};

// --- ADMIN DASHBOARD ---
window.renderAdminDashboard = () => {
    let content = renderNav() + `<div class="container fade-in">
        <div class="dashboard-header">
            <div>
                <h1>Admin Dashboard (Live)</h1>
                <p>Overview of all user checklists across the team from Firestore.</p>
            </div>
            <button class="btn btn-outline" onclick="window.refreshAdmin()">Refresh Data</button>
        </div>
        <div class="grid">`;

    let totalChecklists = 0;

    appState.allUsersPreview.forEach(u => {
        const uname = u.email.split('@')[0];
        if (u.checklists && u.checklists.length > 0) {
            u.checklists.forEach(cl => {
                totalChecklists++;
                const progPct = Math.round((cl.completedCount / getTotalItemsCount()) * 100) || 0;
                let reviewBadge = '';
                if (cl.reviewStatus === 'pending') {
                    reviewBadge = `<span style="background:var(--primary); color:white; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem; margin-left: auto;">Review Requested</span>`;
                } else if (cl.reviewStatus === 'reviewed') {
                    reviewBadge = `<span style="background:var(--success, #10b981); color:white; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem; margin-left: auto;">Reviewed</span>`;
                }

                content += `
                    <div class="card glass" onclick="window.viewUserChecklist('${u.uid}', '${cl.id}', '${uname}')">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.25rem;">
                            <div style="color: var(--text-muted); font-size: 0.85rem; font-weight:500;">User: ${uname}</div>
                            ${reviewBadge}
                        </div>
                        <div class="card-title">${cl.name}</div>
                        <div class="card-meta">
                            <span>Started: ${formatDate(cl.createdAt)}</span>
                            <span>${progPct}%</span>
                        </div>
                        <div class="progress-container">
                            <div class="progress-bar" style="width: ${progPct}%"></div>
                        </div>
                    </div>
                `;
            });
        }
    });

    if (totalChecklists === 0) {
        content += `<p style="color:var(--text-muted); grid-column: 1/-1;">No users have created checklists yet.</p>`;
    }

    content += `</div></div>`;
    appDiv.innerHTML = content;
};

window.refreshAdmin = async () => {
    await fetchAllUsersForAdmin();
    window.renderAdminDashboard();
};

// --- USER DASHBOARD ---
window.renderUserDashboard = () => {
    if (!appState.userDoc) return;
    const checklists = appState.userDoc.checklists || [];

    let content = renderNav() + `<div class="container fade-in">
        <div class="dashboard-header">
            <div>
                <h1>My Checklists</h1>
                <p>Manage your active paper publication processes.</p>
            </div>
            <button class="btn btn-primary" onclick="window.createNewChecklist()">New Checklist</button>
        </div>
        <div class="grid">`;

    if (checklists.length === 0) {
        content += `<div class="card glass" style="grid-column: 1/-1; text-align:center; padding: 3rem 2rem; align-items:center;">
            <i class="ri-file-list-3-line" style="font-size:2.5rem; color:var(--text-muted); margin-bottom:0.5rem;"></i>
            <h3>No Checklists Yet</h3>
            <p style="color:var(--text-muted); margin-bottom:1rem; font-size: 0.9rem;">Create your first paper publication checklist to get started.</p>
            <button class="btn btn-primary" onclick="window.createNewChecklist()">Create Checklist</button>
        </div>`;
    } else {
        checklists.forEach(cl => {
            const progPct = Math.round((cl.completedCount / getTotalItemsCount()) * 100) || 0;
            let reviewBadge = '';
            if (cl.reviewStatus === 'pending') {
                reviewBadge = `<span style="background:var(--primary); color:white; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem;">Pending Review</span>`;
            } else if (cl.reviewStatus === 'reviewed') {
                reviewBadge = `<span style="background:var(--success, #10b981); color:white; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem;">Reviewed by Admin</span>`;
            }

            content += `
                <div class="card glass" onclick="window.openMyChecklist('${cl.id}')">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div class="card-title">${cl.name}</div>
                        ${reviewBadge}
                    </div>
                    <div class="card-meta">
                        <span>Started: ${formatDate(cl.createdAt)}</span>
                        <span>${progPct}% Complete</span>
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" style="width: ${progPct}%"></div>
                    </div>
                </div>
            `;
        });
    }
    content += `</div></div>`;
    appDiv.innerHTML = content;
};

// --- CHECKLIST CORE ---
window.createNewChecklist = async () => {
    const name = prompt("Enter a name for this paper checklist (e.g. 'ACL 2026'):");
    if (!name) return;

    document.body.style.cursor = 'wait';
    try {
        const newCl = {
            id: 'cl_' + Date.now().toString(36),
            name: name,
            createdAt: new Date().toISOString(),
            completedCount: 0,
            itemState: {}
        };

        if (!appState.userDoc.checklists) {
            appState.userDoc.checklists = [];
        }

        appState.userDoc.checklists.push(newCl);
        await setDoc(doc(db, "users", appState.currentUser.uid), appState.userDoc);
        document.body.style.cursor = 'default';
        window.renderUserDashboard();
    } catch (err) {
        document.body.style.cursor = 'default';
        console.error("Error saving new checklist:", err);
        alert("Failed to create checklist in database: " + err.message);
    }
};

window.activeClRef = { uid: null, clId: null, isReadOnly: false, displayUsername: '' };

window.viewUserChecklist = async (uid, clId, displayUsername) => {
    window.activeClRef = { uid, clId, isReadOnly: true, displayUsername };
    appDiv.innerHTML = '<div class="container" style="text-align:center; padding: 5rem;">Loading data from Firestore...</div>';

    const snap = await getDoc(doc(db, "users", uid));
    if (snap.exists()) {
        const d = snap.data();
        const cl = d.checklists.find(c => c.id === clId);
        window.activeClRef.loadedData = cl;
        renderChecklistView();
    }
};

window.openMyChecklist = (clId) => {
    window.activeClRef = { uid: appState.currentUser.uid, clId, isReadOnly: false };
    renderChecklistView();
};

const getActiveChecklist = () => {
    if (window.activeClRef.isReadOnly) {
        return window.activeClRef.loadedData;
    }
    return appState.userDoc.checklists.find(c => c.id === window.activeClRef.clId);
};

window.setFilter = (filter) => {
    window.activeClRef.filter = filter;
    renderChecklistView();
};

const renderChecklistView = () => {
    const cl = getActiveChecklist();
    if (!cl) return window.renderUserDashboard();

    const isReadOnly = window.activeClRef.isReadOnly;
    const currentFilter = window.activeClRef.filter || 'all';

    let actionButton = '';
    if (!isReadOnly) {
        if (cl.reviewStatus === 'pending') {
            actionButton = `<button class="btn btn-primary" style="opacity:0.7; cursor:not-allowed;" disabled>Review Pending...</button>`;
        } else {
            actionButton = `<button class="btn btn-primary" onclick="window.requestReview()">Request Admin Review</button>`;
        }
    } else if (appState.currentUser.email === 'admin@lossfunk.com') {
        if (cl.reviewStatus === 'pending') {
            actionButton = `<button class="btn btn-primary" style="background:var(--success, #10b981); border-color:var(--success, #10b981);" onclick="window.finishReview()">Finish Admin Review</button>`;
        }
    }

    let content = renderNav() + `<div class="container fade-in">
        <div class="checklist-header">
            <button class="btn btn-outline" style="margin-bottom:1.5rem;" onclick="${isReadOnly ? 'window.renderAdminDashboard()' : 'window.renderUserDashboard()'}"><i class="ri-arrow-left-line"></i> Back</button>
            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem;">
                <div>
                    <h1>${cl.name}</h1>
                    <p style="color:var(--text-muted); font-size:0.95rem;">Checklist Progress: ${Math.round((cl.completedCount / getTotalItemsCount()) * 100) || 0}%</p>
                    ${isReadOnly ? `<p style="color:var(--text-muted); font-size: 0.85rem; margin-top:5px;"><i class="ri-eye-line"></i> Viewing ${window.activeClRef.displayUsername}'s checklist</p>` : ''}
                </div>
                <div>${actionButton}</div>
            </div>
            
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                <button class="btn ${currentFilter === 'all' ? 'btn-primary' : 'btn-outline'}" style="padding:4px 12px; font-size:0.85rem;" onclick="window.setFilter('all')">All</button>
                <button class="btn ${currentFilter === 'incomplete' ? 'btn-primary' : 'btn-outline'}" style="padding:4px 12px; font-size:0.85rem;" onclick="window.setFilter('incomplete')">Incomplete</button>
                <button class="btn ${currentFilter === 'complete' ? 'btn-primary' : 'btn-outline'}" style="padding:4px 12px; font-size:0.85rem;" onclick="window.setFilter('complete')">Complete</button>
                <button class="btn ${currentFilter === 'skipped' ? 'btn-primary' : 'btn-outline'}" style="padding:4px 12px; font-size:0.85rem;" onclick="window.setFilter('skipped')">Will Not Do</button>
            </div>
        </div>
    `;

    window.checklistTemplate.sections.forEach(sec => {
        content += `<div class="checklist-section"><h2 class="section-title">${sec.title}</h2>`;
        if (sec.items) {
            sec.items.forEach(item => content += renderItem(item, cl.itemState[item.id], isReadOnly));
        }
        if (sec.subsections) {
            sec.subsections.forEach(sub => {
                content += `<h3 class="subsection-title">${sub.title}</h3>`;
                sub.items.forEach(item => content += renderItem(item, cl.itemState[item.id], isReadOnly));
            });
        }
        content += `</div>`;
    });

    content += `</div>`;
    appDiv.innerHTML = content;
};

const renderItem = (item, state = {}, isReadOnly) => {
    const status = state.status || (state.checked ? 'complete' : 'incomplete'); // backwards compat
    const currentFilter = window.activeClRef.filter || 'all';

    if (currentFilter !== 'all' && status !== currentFilter) {
        return ''; // Hide item due to filter
    }

    const isComplete = status === 'complete';
    const isSkipped = status === 'skipped';

    const checkedStr = isComplete ? 'checked' : '';
    const completedCls = isComplete || isSkipped ? 'completed' : '';
    let refsHtml = '';

    if (item.references && item.references.length > 0) {
        refsHtml = `<div class="task-references">`;
        item.references.forEach(r => {
            refsHtml += `<a href="${r.url}" target="_blank" class="ref-tag"><i class="ri-link"></i> ${r.text}</a>`;
        });
        refsHtml += `</div>`;
    }

    let inputHtml = '';
    if (item.type.includes('text')) {
        const textVal = state.text || '';
        inputHtml += `<textarea placeholder="Paste links, drafts or details here..." 
            ${isReadOnly ? 'disabled' : ''} 
            onchange="window.updateItemState('${item.id}', 'text', this.value)">${textVal}</textarea>`;
    }

    if (item.type.includes('media')) {
        const mediaVal = state.mediaUrl || '';
        const isUploading = state.isUploading;

        if (isUploading) {
            inputHtml += `<div style="padding: 1rem; text-align:center; border: 1px dashed var(--border); margin-top:0.5rem; color:var(--text-muted)">Uploading to Storage...</div>`;
        } else if (mediaVal) {
            const isPdf = state.mediaType === 'application/pdf' || mediaVal.includes('.pdf');
            if (isPdf) {
                // If it's a Cloudinary raw file, it downloads automatically sometimes instead of viewing, 
                // but adding `fl_attachment:false` or just using the raw secure_url is best
                inputHtml += `
                <div class="media-preview-container" style="margin-top:0.5rem; display:block;">
                    <a href="${mediaVal}" target="_blank" class="btn btn-outline" style="text-decoration:none;"><i class="ri-file-pdf-line"></i> View PDF Document</a>
                    ${!isReadOnly ? `<button class="remove-media" onclick="window.removeMedia('${item.id}', '${mediaVal}')"><i class="ri-close-line"></i></button>` : ''}
                </div>`;
            } else {
                inputHtml += `
                <div class="media-preview-container">
                    <img src="${mediaVal}" class="media-preview" style="max-height:200px; cursor:zoom-in;" onclick="window.openImageModal('${mediaVal}')">
                    ${!isReadOnly ? `<button class="remove-media" onclick="window.removeMedia('${item.id}', '${mediaVal}')"><i class="ri-close-line"></i></button>` : ''}
                </div>`;
            }
        } else if (!isReadOnly) {
            inputHtml += `
            <label class="media-upload">
                <i class="ri-upload-cloud-2-line"></i>
                <div>Click to attach file proof (PDF, Image, GIF)</div>
                <input type="file" accept="image/*,application/pdf" style="display:none;" onchange="window.handleFileUpload(event, '${item.id}')">
            </label>`;
        }
    }

    let skipBtnHtml = '';
    if (!isReadOnly) {
        if (isSkipped) {
            skipBtnHtml = `<button class="btn btn-outline" style="padding:2px 8px; font-size:0.75rem; color:var(--text-muted)" onclick="window.setSkipped('${item.id}', false)">Undo "Will Not Do"</button>`;
        } else {
            skipBtnHtml = `<button class="btn btn-outline" style="padding:2px 8px; font-size:0.75rem; color:var(--text-muted); border:none;" onclick="window.setSkipped('${item.id}', true)">Mark as "Will Not Do"</button>`;
        }
    } else if (isSkipped) {
        skipBtnHtml = `<span style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Marked as Will Not Do</span>`;
    }

    let commentIconHtml = '';
    let adminFeedbackHtml = '';
    const feedbackText = state.adminFeedback || '';
    const hasComment = feedbackText.trim().length > 0;

    if (appState.currentUser && appState.currentUser.email === 'admin@lossfunk.com') {
        const iconClass = hasComment ? 'ri-chat-3-fill' : 'ri-chat-3-line';
        const btnStyle = hasComment
            ? 'padding:2px 8px; font-size:1.1rem; color: var(--primary); border: 1px solid var(--primary);'
            : 'padding:2px 8px; font-size:1.1rem; color: var(--primary); border: 1px solid var(--border);';

        commentIconHtml = `<button class="btn btn-outline" style="${btnStyle}" onclick="window.toggleComment('${item.id}')" title="Add/Edit Admin Feedback"><i class="${iconClass}"></i></button>`;

        // Admin view - they can type feedback
        adminFeedbackHtml = `
            <div id="comment-box-${item.id}" style="display:none; margin-top:1rem; padding:1rem; background:rgba(0,0,0,0.02); border-left: 3px solid var(--primary); border-radius:4px; animation: fadeIn 0.2s ease forwards;">
                <div style="font-size:0.8rem; font-weight:600; color:var(--primary); margin-bottom:0.5rem;"><i class="ri-admin-line"></i> Admin Feedback</div>
                <textarea placeholder="Leave constructive feedback for the user on this specific item..." 
                    onchange="window.updateAdminFeedback('${item.id}', this.value)" 
                    style="min-height: 60px; font-size: 0.9rem;">${feedbackText}</textarea>
            </div>
        `;
    } else if (hasComment) {
        commentIconHtml = `<button class="btn btn-outline" style="padding:2px 8px; font-size:1.1rem; color: var(--primary); border:none;" onclick="window.toggleComment('${item.id}')" title="View Admin Feedback"><i class="ri-chat-3-fill"></i></button>`;

        // User view - they can only read the feedback
        adminFeedbackHtml = `
            <div id="comment-box-${item.id}" style="display:none; margin-top:1rem; padding:1rem; background:rgba(0,0,0,0.02); border-left: 3px solid var(--primary); border-radius:4px; animation: fadeIn 0.2s ease forwards;">
                <div style="font-size:0.8rem; font-weight:600; color:var(--primary); margin-bottom:0.5rem;"><i class="ri-admin-line"></i> Admin Feedback</div>
                <div style="font-size: 0.9rem; color: var(--text-color); white-space: pre-wrap;">${feedbackText}</div>
            </div>
        `;
    }

    return `
        <div class="task-item ${completedCls}" id="task-${item.id}">
            <div class="task-header">
                <div class="checkbox-wrapper" ${isReadOnly || isSkipped ? 'style="opacity:0.6;"' : ''}>
                    <input type="checkbox" ${isReadOnly || isSkipped ? 'disabled' : ''} onchange="window.toggleCheck('${item.id}', this.checked)" ${checkedStr}>
                    <div class="checkmark"><i class="ri-check-line"></i></div>
                </div>
                <div class="task-content">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap: 1rem;">
                        <div class="task-title" style="${isSkipped ? 'text-decoration:line-through; color:var(--text-muted)' : ''}">${item.title}</div>
                        <div style="display:flex; gap:0.25rem; align-items:center;">
                            ${commentIconHtml}
                            ${skipBtnHtml}
                        </div>
                    </div>
                    ${item.task ? `<div class="task-desc">${item.task}</div>` : ''}
                    ${refsHtml}
                    ${!isSkipped ? inputHtml : ''}
                    ${adminFeedbackHtml}
                </div>
            </div>
        </div>
    `;
};

// Sync updates to firestore
const syncStateToDB = async () => {
    await updateDoc(doc(db, "users", appState.currentUser.uid), {
        checklists: appState.userDoc.checklists
    });
};

window.requestReview = async () => {
    const cl = getActiveChecklist();
    cl.reviewStatus = 'pending';
    await syncStateToDB();
    renderChecklistView();
};

window.finishReview = async () => {
    const cl = getActiveChecklist();
    cl.reviewStatus = 'reviewed';

    // Save to target user's document
    const targetUid = window.activeClRef.uid;
    const dRef = doc(db, "users", targetUid);
    const snap = await getDoc(dRef);
    if (snap.exists()) {
        const d = snap.data();
        const idx = d.checklists.findIndex(c => c.id === cl.id);
        if (idx !== -1) {
            d.checklists[idx] = cl;
            await updateDoc(dRef, { checklists: d.checklists });
        }
    }
    renderChecklistView();
};

window.toggleComment = (itemId) => {
    const el = document.getElementById(`comment-box-${itemId}`);
    if (el) {
        el.style.display = el.style.display === 'none' ? 'block' : 'none';
    }
};

window.updateAdminFeedback = async (itemId, text) => {
    const cl = getActiveChecklist();
    if (!cl.itemState[itemId]) cl.itemState[itemId] = {};
    cl.itemState[itemId].adminFeedback = text;

    const targetUid = window.activeClRef.uid;
    const dRef = doc(db, "users", targetUid);
    const snap = await getDoc(dRef);
    if (snap.exists()) {
        const d = snap.data();
        const idx = d.checklists.findIndex(c => c.id === cl.id);
        if (idx !== -1) {
            d.checklists[idx] = cl; // Replace the whole checklist with updated feedback
            await updateDoc(dRef, { checklists: d.checklists });
        }
    }
};

window.updateItemState = async (itemId, key, value) => {
    const cl = getActiveChecklist();
    if (!cl.itemState[itemId]) cl.itemState[itemId] = {};
    cl.itemState[itemId][key] = value;
    await syncStateToDB();
};

window.toggleCheck = async (itemId, isChecked) => {
    const cl = getActiveChecklist();
    if (!cl.itemState[itemId]) cl.itemState[itemId] = {};

    // Validation before checking
    if (isChecked) {
        let itemDef = null;
        for (const sec of window.checklistTemplate.sections) {
            if (sec.items) itemDef = sec.items.find(i => i.id === itemId);
            if (!itemDef && sec.subsections) {
                for (const sub of sec.subsections) {
                    if (sub.items) itemDef = sub.items.find(i => i.id === itemId);
                    if (itemDef) break;
                }
            }
            if (itemDef) break;
        }

        if (itemDef) {
            const needsText = itemDef.type.includes('text');
            const needsMedia = itemDef.type.includes('media');
            const hasText = !!cl.itemState[itemId].text?.trim();
            const hasMedia = !!cl.itemState[itemId].mediaUrl;

            if ((needsText && !hasText) || (needsMedia && !hasMedia)) {
                alert("Please add the required content (text or file upload) before checking this item off.");
                renderChecklistView(); // reset UI to unchecked
                return;
            }
        }
    }

    const oldStatus = cl.itemState[itemId].status || (cl.itemState[itemId].checked ? 'complete' : 'incomplete');
    const newStatus = isChecked ? 'complete' : 'incomplete';
    cl.itemState[itemId].status = newStatus;
    cl.itemState[itemId].checked = isChecked;

    const wasCounted = oldStatus === 'complete' || oldStatus === 'skipped';
    const isCounted = newStatus === 'complete' || newStatus === 'skipped';

    if (isCounted && !wasCounted) cl.completedCount++;
    else if (!isCounted && wasCounted) cl.completedCount--;

    renderChecklistView();
    await syncStateToDB(); // fire and forget
};

window.setSkipped = async (itemId, shouldSkip) => {
    const cl = getActiveChecklist();
    if (!cl.itemState[itemId]) cl.itemState[itemId] = {};

    const oldStatus = cl.itemState[itemId].status || (cl.itemState[itemId].checked ? 'complete' : 'incomplete');
    const newStatus = shouldSkip ? 'skipped' : 'incomplete';

    cl.itemState[itemId].status = newStatus;
    cl.itemState[itemId].checked = false;

    const wasCounted = oldStatus === 'complete' || oldStatus === 'skipped';
    const isCounted = newStatus === 'complete' || newStatus === 'skipped';

    if (isCounted && !wasCounted) cl.completedCount++;
    else if (!isCounted && wasCounted) cl.completedCount--;

    renderChecklistView();
    await syncStateToDB();
};

// --- CLOUDINARY STORAGE ---
window.handleFileUpload = async (event, itemId) => {
    const file = event.target.files[0];
    if (!file) return;

    // Set UI to uploading state
    const cl = getActiveChecklist();
    if (!cl.itemState[itemId]) cl.itemState[itemId] = {};
    cl.itemState[itemId].isUploading = true;
    renderChecklistView();

    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

        // PDFs need to be uploaded as 'raw' or 'image' depending on Cloudinary settings.
        // Usually, 'image/upload' works for PDF if we want Cloudinary to generate image previews.
        // BUT if it's corrupting the source PDF, we must force it to 'raw' or explicitly upload as 'raw'.
        const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
        const resourceType = isPdf ? 'raw' : 'image';

        let endpointUrl = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;

        const response = await fetch(endpointUrl, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`Cloudinary upload failed: ${response.statusText} - ${errBody}`);
        }

        const data = await response.json();
        let downloadUrl = data.secure_url;
        const publicId = data.public_id;

        // If Cloudinary processed a PDF but assigned it to the /image/ endpoint (due to the preset),
        // we must append the `fl_attachment:false` flag to the URL so the browser opens it natively 
        // as a PDF document rather than trying to render it as a picture.
        if (isPdf && downloadUrl.includes('/image/upload/')) {
            downloadUrl = downloadUrl.replace('/image/upload/', '/image/upload/fl_attachment:false/');
        }

        cl.itemState[itemId].isUploading = false;
        cl.itemState[itemId].mediaUrl = downloadUrl;
        cl.itemState[itemId].storagePath = publicId; // save public_id instead of firebase path
        cl.itemState[itemId].mediaType = file.type;

        await syncStateToDB();
        renderChecklistView();
    } catch (err) {
        console.error("Storage Error:", err);
        alert("Upload failed! Error: " + err.message);
        cl.itemState[itemId].isUploading = false;
        renderChecklistView();
    }
};

window.removeMedia = async (itemId, url) => {
    const cl = getActiveChecklist();

    // Clear UI immediately
    cl.itemState[itemId].mediaUrl = null;
    cl.itemState[itemId].storagePath = null;
    renderChecklistView();
    await syncStateToDB();

    // Note: Deleting from Cloudinary directly via the frontend is not secure 
    // because it requires the API Secret. In a production app, this would ping 
    // a backend server. For now, we just sever the link in Firestore.
};

// --- IMAGE MODAL LOGIC ---
// --- IMAGE MODAL LOGIC ---
window.openImageModal = (url) => {
    let modal = document.getElementById('global-image-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'global-image-modal';
        // Force display:none inline to prevent CSS cache issues from breaking layout
        modal.style.display = 'none';
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100vw';
        modal.style.height = '100vh';
        modal.style.background = 'rgba(0, 0, 0, 0.85)';
        modal.style.zIndex = '99999';
        modal.style.justifyContent = 'center';
        modal.style.alignItems = 'center';

        modal.innerHTML = `
            <button class="image-modal-close" onclick="window.closeImageModal()" style="position:absolute; top:20px; right:30px; color:white; font-size:2rem; cursor:pointer; background:none; border:none; padding:10px;"><i class="ri-close-line"></i></button>
            <img id="global-modal-img" src="" alt="View Image" style="max-width:90vw; max-height:90vh; border-radius:4px; box-shadow:0 10px 30px rgba(0,0,0,0.5);">
        `;
        document.body.appendChild(modal);

        // Close on click outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) window.closeImageModal();
        });
    }

    document.getElementById('global-modal-img').src = url;
    // Override 'none' with 'flex' to show it
    modal.style.display = 'flex';
};

window.closeImageModal = () => {
    const modal = document.getElementById('global-image-modal');
    if (modal) {
        modal.style.display = 'none';
    }
};
