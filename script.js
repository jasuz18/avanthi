// Login Credentials
const STUDENT_USER = "avanthi";
const STUDENT_PASS = "1234";

const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

// Google Web App URL (Apps Script Backend)
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzGXBT9rW3Xp4daCSN23ItP_bu1ucBuVynkQBCtgM9oZXVfK04CO8wE38515KMMyHAGag/exec";

let currentUserRole = null; // 'student' or 'admin'

let campusReports = [
    {
        receiptId: "#APCB-1042",
        type: "Lost",
        itemName: "Casio Scientific Calculator (fx-991EX)",
        category: "Electronics",
        location: "ECE Block - Room 204",
        student: "Sai Charan (ECE 3rd Year)",
        contact: "9876543210",
        desc: "Black color calculator with name sticker on back."
    },
    {
        receiptId: "#APCB-1045",
        type: "Found",
        itemName: "College ID Card & Bike Key",
        category: "ID Card / Documents",
        location: "College Canteen",
        student: "Divya (CME 2nd Year)",
        contact: "9123456780",
        desc: "Found near the billing counter, submitted at Admin Office."
    }
];

const welcomeSection = document.getElementById('welcomeSection');
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const errorMsg = document.getElementById('errorMsg');
const complaintForm = document.getElementById('complaintForm');
const complaintsList = document.getElementById('complaintsList');

// Format phone number with India +91 prefix
function formatWhatsAppPhone(rawPhone) {
    const digits = String(rawPhone || '').replace(/\D/g, '');
    return digits.length === 10 ? '91' + digits : digits;
}

// Build WhatsApp URL for Receipt (Lost/Found Registration)
function buildReceiptWhatsAppURL(data) {
    const phone = formatWhatsAppPhone(data.contact);
    const text = encodeURIComponent(
        `*AVANTHI POLYTECHNIC COLLEGE - LOST & FOUND*\n` +
        `------------------------------------\n` +
        `*Receipt ID:* ${data.receiptId}\n` +
        `*Status:* ${data.type.toUpperCase()} ITEM\n` +
        `*Item:* ${data.itemName} (${data.category})\n` +
        `*Location:* ${data.location}\n` +
        `*Reported By:* ${data.student}\n` +
        `*Details:* ${data.desc}\n` +
        `------------------------------------\n` +
        `Your complaint is officially registered in Avanthi Smart Campus Portal.`
    );
    return `https://wa.me/${phone}?text=${text}`;
}

// Build WhatsApp URL when Admin marks a Lost item as Founded
function buildItemFoundedWhatsAppURL(data) {
    const phone = formatWhatsAppPhone(data.contact);
    const text = encodeURIComponent(
        `*🎉 GOOD NEWS - AVANTHI POLYTECHNIC COLLEGE*\n` +
        `------------------------------------\n` +
        `Hello *${data.student}*,\n` +
        `Your lost item has been *FOUND*!\n\n` +
        `*Receipt ID:* ${data.receiptId}\n` +
        `*Item Name:* ${data.itemName} (${data.category})\n` +
        `*Reported Location:* ${data.location}\n` +
        `------------------------------------\n` +
        `Please visit the *Admin Office / Security Desk* with your College ID Card to collect your item.`
    );
    return `https://wa.me/${phone}?text=${text}`;
}

// Step 1 -> Step 2: Open Login Screen
function openLoginScreen() {
    welcomeSection.style.display = 'none';
    loginSection.style.display = 'block';
}

// Switch between Student & Admin Login
function switchPortalRole() {
    dashboardSection.style.display = 'none';
    loginSection.style.display = 'block';
    loginForm.reset();
    errorMsg.style.display = 'none';
}

// Configure Dashboard UI based on Student vs Admin role
function configureRoleUI() {
    const roleBadge = document.getElementById('activeRoleBadge');
    const leftTitle = document.getElementById('leftPanelTitle');
    const leftSub = document.getElementById('leftPanelSub');
    const leftHeader = document.getElementById('leftPanelHeader');
    const reportTypeSelect = document.getElementById('reportType');
    const personLabel = document.getElementById('personLabel');
    const submitReportBtn = document.getElementById('submitReportBtn');
    const switchRoleBtn = document.getElementById('switchRoleBtn');

    if (currentUserRole === 'admin') {
        roleBadge.textContent = "🛡️ Admin Mode";
        roleBadge.style.background = "#f59e0b";
        leftHeader.style.background = "linear-gradient(90deg, #059669 0%, #10b981 100%)";
        leftTitle.textContent = "✅ Register Founded Item";
        leftSub.textContent = "Post items recovered & submitted to Admin Office";
        reportTypeSelect.value = "Found";
        reportTypeSelect.disabled = true;
        personLabel.textContent = "Admin / Staff Name & Dept";
        submitReportBtn.textContent = "Publish Founded Item";
        switchRoleBtn.textContent = "🎓 Switch to Student Login";
    } else {
        roleBadge.textContent = "🎓 Student Mode";
        roleBadge.style.background = "#4f46e5";
        leftHeader.style.background = "linear-gradient(90deg, #4f46e5 0%, #7c3aed 100%)";
        leftTitle.textContent = "📝 Register Lost Complaint";
        leftSub.textContent = "Students can register lost item complaints below";
        reportTypeSelect.value = "Lost";
        reportTypeSelect.disabled = true;
        personLabel.textContent = "Your Name & Branch / Roll No";
        submitReportBtn.textContent = "Submit Lost Complaint";
        switchRoleBtn.textContent = "🛡️ Switch to Admin Login";
    }
}

// Render all reports in Right Panel
function renderAllReports() {
    complaintsList.innerHTML = "";
    campusReports.forEach((data, index) => {
        const isFound = data.type === 'Found';
        const card = document.createElement('div');
        card.className = isFound ? 'complaint-card found' : 'complaint-card';
        const badgeClass = isFound ? 'badge-found' : 'badge-lost';

        let adminActionHTML = "";
        if (currentUserRole === 'admin' && !isFound) {
            adminActionHTML = `
                <button type="button" class="mark-found-btn" onclick="markItemAsFounded(${index})">
                    ✓ Mark as Item Founded (Notify Student on WhatsApp)
                </button>
            `;
        }

        card.innerHTML = `
            <span class="badge ${badgeClass}">${data.type} - ${data.category} (${data.receiptId})</span>
            <h4>${data.itemName}</h4>
            <p><strong>Location:</strong> ${data.location}</p>
            <p><strong>Reported By:</strong> ${data.student} | 📞 ${data.contact}</p>
            <p><strong>Details:</strong> ${data.desc}</p>
            ${adminActionHTML}
        `;
        complaintsList.appendChild(card);
    });
}

// Admin Action: Mark Lost item as "Found" + Send Instant WhatsApp Notification to Student
async function markItemAsFounded(index) {
    if (currentUserRole !== 'admin') return;

    const targetItem = campusReports[index];
    targetItem.type = 'Found';
    renderAllReports();

    // 1. Open WhatsApp immediately with "Item Found" alert to student's number
    const waFoundURL = buildItemFoundedWhatsAppURL(targetItem);
    window.open(waFoundURL, '_blank');

    // 2. Sync status update to Google Sheet backend
    if (SCRIPT_URL.startsWith("http")) {
        try {
            await fetch(SCRIPT_URL, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({
                    action: "MARK_FOUND",
                    receiptId: targetItem.receiptId,
                    type: "Found",
                    itemName: targetItem.itemName,
                    category: targetItem.category,
                    location: targetItem.location,
                    student: targetItem.student,
                    contact: targetItem.contact,
                    desc: targetItem.desc + " [Verified Found by Admin]"
                })
            });
        } catch (err) {
            console.log("Synced locally; offline or script update pending.");
        }
    }
}

// Load Live Complaints from Google Sheet Database
async function loadCampusReports() {
    renderAllReports();
    if (!SCRIPT_URL.startsWith("http")) return;
    try {
        const res = await fetch(SCRIPT_URL);
        const reports = await res.json();
        if (Array.isArray(reports) && reports.length > 0) {
            campusReports = reports;
            renderAllReports();
        }
    } catch (err) {
        console.log("Offline mode or invalid URL");
    }
}

// Welcome Screen Transition Animation
function showWelcomeAnimation(roleTitle, callback) {
    const welcomeOverlay = document.createElement('div');
    welcomeOverlay.style.cssText = `
        position: fixed; inset: 0;
        background: linear-gradient(135deg, #0f0c29 0%, #991b1b 50%, #1a2a6c 100%);
        display: flex; flex-direction: column; justify-content: center;
        align-items: center; z-index: 99999; color: #ffffff;
        font-family: 'Poppins', 'Segoe UI', sans-serif; text-align: center;
        padding: 20px; opacity: 0; transition: opacity 0.4s ease;
    `;
    welcomeOverlay.innerHTML = `
        <div>
            <div style="font-size: 42px; margin-bottom: 12px;">${currentUserRole === 'admin' ? '🛡️' : '🎓'}</div>
            <div style="font-size: 13px; letter-spacing: 2px; color: #fef08a; font-weight: 600;">AUTHENTICATION SUCCESSFUL</div>
            <h1 style="font-size: 28px; font-weight: 700; margin: 8px 0;">${roleTitle}</h1>
            <p style="font-size: 14px; color: #e2e8f0;">Loading Live Campus Database...</p>
        </div>
    `;
    document.body.appendChild(welcomeOverlay);
    requestAnimationFrame(() => welcomeOverlay.style.opacity = '1');

    setTimeout(() => {
        welcomeOverlay.style.opacity = '0';
        setTimeout(() => { welcomeOverlay.remove(); callback(); }, 400);
    }, 1500);
}

// Thank You Goodbye Page
function showThankYouPage(callback) {
    const byeOverlay = document.createElement('div');
    byeOverlay.style.cssText = `
        position: fixed; inset: 0;
        background: linear-gradient(135deg, #1a2a6c 0%, #991b1b 50%, #0f0c29 100%);
        display: flex; flex-direction: column; justify-content: center;
        align-items: center; z-index: 99999; color: #ffffff;
        font-family: 'Poppins', 'Segoe UI', sans-serif; text-align: center;
        padding: 20px; opacity: 0; transition: opacity 0.4s ease;
    `;
    byeOverlay.innerHTML = `
        <div>
            <div style="font-size: 44px; margin-bottom: 12px;">👋</div>
            <h1 style="font-size: 30px; font-weight: 700; margin-bottom: 8px;">Thank You for Visiting!</h1>
            <h2 style="font-size: 20px; color: #a7f3d0;">Have a Nice Day ✨</h2>
        </div>
    `;
    document.body.appendChild(byeOverlay);
    requestAnimationFrame(() => byeOverlay.style.opacity = '1');

    setTimeout(() => {
        byeOverlay.style.opacity = '0';
        setTimeout(() => { byeOverlay.remove(); callback(); }, 400);
    }, 1700);
}

// Login Handler
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const enteredUser = document.getElementById('username').value.trim();
    const enteredPass = document.getElementById('password').value.trim();

    if (enteredUser === STUDENT_USER && enteredPass === STUDENT_PASS) {
        currentUserRole = 'student';
        errorMsg.style.display = 'none';
        loginSection.style.display = 'none';
        configureRoleUI();
        loadCampusReports();
        showWelcomeAnimation("Welcome to Student Lost & Found Portal", () => {
            dashboardSection.style.display = 'block';
        });
    } else if (enteredUser === ADMIN_USER && enteredPass === ADMIN_PASS) {
        currentUserRole = 'admin';
        errorMsg.style.display = 'none';
        loginSection.style.display = 'none';
        configureRoleUI();
        loadCampusReports();
        showWelcomeAnimation("Welcome to Admin Control Panel", () => {
            dashboardSection.style.display = 'block';
        });
    } else {
        errorMsg.style.display = 'block';
    }
});

// Logout Handler
function logout() {
    currentUserRole = null;
    dashboardSection.style.display = 'none';
    showThankYouPage(() => {
        welcomeSection.style.display = 'block';
        loginForm.reset();
    });
}

// Official Receipt Popup with Direct WhatsApp Button
function showOfficialReceipt(data) {
    const existing = document.getElementById('officialReceiptOverlay');
    if (existing) existing.remove();

    const waLink = buildReceiptWhatsAppURL(data);

    const overlay = document.createElement('div');
    overlay.id = 'officialReceiptOverlay';
    overlay.style.cssText = `
        position: fixed; inset: 0; background: rgba(15, 23, 42, 0.8);
        backdrop-filter: blur(6px); display: flex; justify-content: center;
        align-items: center; z-index: 9999; padding: 16px;
        font-family: 'Poppins', 'Segoe UI', sans-serif;
    `;

    overlay.innerHTML = `
        <div style="background: #fffdf9; width: 100%; max-width: 440px; border-radius: 16px; box-shadow: 0 25px 50px rgba(0,0,0,0.5); overflow: hidden; border: 2px solid #e2e8f0;">
            <div style="background: linear-gradient(135deg, #991b1b 0%, #dc2626 100%); color: #fff; padding: 20px; text-align: center; border-bottom: 4px solid #facc15;">
                <div style="font-size: 11px; letter-spacing: 1.5px; color: #fef08a; font-weight: 600;">OFFICIAL ACKNOWLEDGEMENT</div>
                <h2 style="margin: 4px 0; font-size: 19px;">AVANTHI POLYTECHNIC COLLEGE</h2>
                <div style="font-size: 12px;">Smart Campus Lost & Found Cell</div>
            </div>
            <div style="background: #f8fafc; padding: 10px 20px; display: flex; justify-content: space-between; border-bottom: 2px dashed #cbd5e1; font-size: 12px;">
                <span>Ref No: <strong style="color: #991b1b;">${data.receiptId}</strong></span>
                <span>Date: <strong>${data.dateTime}</strong></span>
            </div>
            <div style="padding: 18px 22px; font-size: 13px;">
                <p style="margin-bottom: 6px;"><strong>Status:</strong> ${data.type.toUpperCase()} ITEM</p>
                <p style="margin-bottom: 6px;"><strong>Item:</strong> ${data.itemName} (${data.category})</p>
                <p style="margin-bottom: 6px;"><strong>Location:</strong> ${data.location}</p>
                <p style="margin-bottom: 6px;"><strong>Reported By:</strong> ${data.student}</p>
                <p style="margin-bottom: 6px;"><strong>Contact:</strong> ${data.contact}</p>
                <p style="margin-bottom: 12px;"><strong>Note:</strong> ${data.desc}</p>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 11px; color: #64748b; max-width: 210px;">Saved to College Database & WhatsApp Ready.</span>
                    <div style="border: 2.5px solid #15803d; color: #15803d; padding: 5px 10px; border-radius: 8px; transform: rotate(-6deg); font-weight: 800; font-size: 12px;">✓ APPROVED</div>
                </div>
            </div>
            <div style="background: #f1f5f9; padding: 12px 20px; display: flex; gap: 8px; flex-wrap: wrap;">
                <a href="${waLink}" target="_blank" style="flex: 1; text-align: center; text-decoration: none; padding: 10px; background: #16a34a; color: #fff; border-radius: 8px; font-weight: 600; font-size: 13px;">📲 WhatsApp</a>
                <button onclick="window.print()" style="flex: 1; padding: 10px; background: #1e3a8a; color: #fff; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">🖨️ Print</button>
                <button onclick="document.getElementById('officialReceiptOverlay').remove()" style="flex: 1; padding: 10px; background: #dc2626; color: #fff; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">Done</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}

// Submit Complaint -> Save to Google Sheet + Show Receipt + Auto-Open WhatsApp
complaintForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const submitBtn = complaintForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = "Submitting to Server...";
    submitBtn.disabled = true;

    const enforcedType = currentUserRole === 'admin' ? 'Found' : 'Lost';

    const now = new Date();
    const payload = {
        receiptId: `#APCB-${Math.floor(1000 + Math.random() * 9000)}`,
        dateTime: now.toLocaleDateString('en-IN') + ' • ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: enforcedType,
        itemName: document.getElementById('itemName').value.trim(),
        category: document.getElementById('category').value,
        location: document.getElementById('location').value.trim(),
        student: document.getElementById('studentDetails').value.trim(),
        contact: document.getElementById('contact').value.trim(),
        desc: document.getElementById('description').value.trim()
    };

    // Open WhatsApp Receipt immediately to the entered mobile number
    const waURL = buildReceiptWhatsAppURL(payload);
    window.open(waURL, '_blank');

    // Send data to Backend (Google Sheet)
    if (SCRIPT_URL.startsWith("http")) {
        try {
            await fetch(SCRIPT_URL, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(payload)
            });
        } catch (err) {
            console.error("Backend error:", err);
        }
    }

    campusReports.unshift(payload);
    renderAllReports();
    showOfficialReceipt(payload);

    complaintForm.reset();
    configureRoleUI();
    submitBtn.textContent = originalBtnText;
    submitBtn.disabled = false;
});