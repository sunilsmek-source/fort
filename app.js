// MOCK MODEL PORTFOLIO PERFORMANCE DATABASE
const PORTFOLIO_PERFORMANCE_DATA = [
    {
        name: "Tactical Growth Strategy",
        category: "Growth",
        inceptionYear: "2021",
        riskLevel: "Moderate",
        oneYearReturn: "+31.2%",
        threeYearReturn: "+24.6%",
        inceptionReturn: "+26.8%",
        benchmarkName: "Nifty Midcap 100",
        benchmarkReturn: "+18.2%",
        alphaValue: "+8.6%"
    },
    {
        name: "Compounding Alpha Portfolio",
        category: "Alpha",
        inceptionYear: "2020",
        riskLevel: "Low to Moderate",
        oneYearReturn: "+25.4%",
        threeYearReturn: "+21.8%",
        inceptionReturn: "+23.1%",
        benchmarkName: "Nifty 50 Index",
        benchmarkReturn: "+15.4%",
        alphaValue: "+7.7%"
    },
    {
        name: "Dynamic Asset Allocation",
        category: "Tactical",
        inceptionYear: "2022",
        riskLevel: "Low",
        oneYearReturn: "+16.8%",
        threeYearReturn: "+14.2%",
        inceptionReturn: "+15.3%",
        benchmarkName: "Nifty Hybrid Composite 50:50",
        benchmarkReturn: "+11.8%",
        alphaValue: "+3.5%"
    }
];


// RISK PROFILER SURVEY WIZARD DATABASE
const QUIZ_QUESTIONS = [
    {
        question: "What is your primary investment objective?",
        options: [
            { text: "Capital preservation & steady inflation protection (Low Risk)", weight: 1 },
            { text: "Steady growth over several years with moderate changes (Moderate Risk)", weight: 2 },
            { text: "Maximum capital compounding over the medium-to-long term (High Growth)", weight: 3 }
        ]
    },
    {
        question: "Select your age group category:",
        options: [
            { text: "Under 30 years (High growth window)", weight: 3 },
            { text: "30 to 50 years (Balanced wealth building)", weight: 2 },
            { text: "Above 50 years (Stable asset preservation)", weight: 1 }
        ]
    },
    {
        question: "If your portfolio value fluctuates by 10% in a month due to market movements, how would you respond?",
        options: [
            { text: "I would feel very uncomfortable and prefer to switch to secure debt assets.", weight: 1 },
            { text: "I would treat it as regular volatility and hold my portfolio allocations.", weight: 2 },
            { text: "I would consider it a buying opportunity to add equity allocations.", weight: 3 }
        ]
    },
    {
        question: "What is your preferred minimum investment holding timeframe?",
        options: [
            { text: "Short term / Under 1 year (Tactical rebalancing)", weight: 2 },
            { text: "Medium term / 1 to 3 years (Compounding cycle)", weight: 1 },
            { text: "Long term / 3+ years (Strategic long-term asset building)", weight: 3 }
        ]
    }
];

// STATE VARIABLES
let activePortfolioFilter = "ALL";
let quizCurrentStep = 0;
let quizScores = [];

// DOM INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {
    // Initialise Disclaimer Modal Check
    initDisclaimerPopup();



    // Load Portfolio Performance grid
    renderPerformanceTable();
    setupTableFilters();

    // Mobile Navigation Toggle
    setupMobileDrawer();

    // Interactive Suitability Quiz
    setupRiskProfiler();

    // Form Validators
    setupContactForm();

    // Count Up Animations for dashboard counters
    animateMetricsCounters();

    // Set Current Date
    updateLiveWidgetDate();
});

/* 1. REGULATORY DISCLAIMER POPUP MODAL */
function initDisclaimerPopup() {
    const modal = document.getElementById("sebi-disclaimer-modal");
    const acceptBtn = document.getElementById("accept-disclaimer-btn");
    const declineBtn = document.getElementById("decline-disclaimer-btn");
    const openFooterBtn = document.getElementById("open-disclaimer-footer-btn");
    const readDisclaimerLink = document.getElementById("form-read-disclaimer-link");

    // Retrieve previous acceptance from SessionStorage
    const isAccepted = sessionStorage.getItem("fortcapital_disclaimer_accepted");
    if (isAccepted === "true") {
        modal.classList.remove("active");
    } else {
        modal.classList.add("active");
    }

    acceptBtn.addEventListener("click", () => {
        sessionStorage.setItem("fortcapital_disclaimer_accepted", "true");
        modal.classList.remove("active");
        showToast("Disclaimer accepted. Welcome to Fort Capital.", "success");
    });

    declineBtn.addEventListener("click", () => {
        alert("Access Denied: You must read and accept the risk disclaimer declaration to view our investment portfolio research.");
        window.location.href = "https://www.google.com";
    });

    openFooterBtn.addEventListener("click", (e) => {
        e.preventDefault();
        modal.classList.add("active");
    });

    if (readDisclaimerLink) {
        readDisclaimerLink.addEventListener("click", (e) => {
            e.preventDefault();
            modal.classList.add("active");
        });
    }
}

/* 2. MOBILE DRAWER */
function setupMobileDrawer() {
    const toggleBtn = document.getElementById("mobile-toggle");
    const closeBtn = document.getElementById("close-drawer");
    const drawer = document.getElementById("mobile-drawer");
    const overlay = document.getElementById("drawer-overlay");
    const drawerLinks = document.querySelectorAll(".drawer-link");

    function openDrawer() {
        drawer.classList.add("active");
        overlay.classList.add("active");
    }

    function closeDrawer() {
        drawer.classList.remove("active");
        overlay.classList.remove("active");
    }

    toggleBtn.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);

    drawerLinks.forEach(link => {
        link.addEventListener("click", closeDrawer);
    });
}


/* 4. HISTORICAL PERFORMANCE TABLE POPULATOR */
function renderPerformanceTable() {
    const tableBody = document.getElementById("performance-table-body");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    const filteredData = PORTFOLIO_PERFORMANCE_DATA.filter(item => {
        return activePortfolioFilter === "ALL" || item.category === activePortfolioFilter;
    });

    if (filteredData.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; color: var(--text-muted); padding: 40px;">
                    No portfolios match selection.
                </td>
            </tr>
        `;
        return;
    }

    filteredData.forEach(item => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <div class="stock-cell">${item.name}</div>
            </td>
            <td>${item.inceptionYear}</td>
            <td><span class="badge ${item.riskLevel.includes('Low') ? 'badge-success' : 'badge-active'}">${item.riskLevel}</span></td>
            <td class="txt-bold-green">${item.oneYearReturn}</td>
            <td class="txt-bold-green">${item.threeYearReturn}</td>
            <td class="txt-bold-green" style="font-size: 1.05rem;">${item.inceptionReturn}</td>
            <td>${item.benchmarkName}</td>
            <td>${item.benchmarkReturn}</td>
            <td><span class="badge badge-success" style="font-weight: 700;">${item.alphaValue} Alpha</span></td>
        `;

        tableBody.appendChild(row);
    });
}

function setupTableFilters() {
    const buttons = document.querySelectorAll(".filter-btn");

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activePortfolioFilter = btn.getAttribute("data-category");
            renderPerformanceTable();
        });
    });
}

/* 5. RISK PROFILER WIZARD */
function setupRiskProfiler() {
    const startBtn = document.getElementById("start-profiler-btn");
    const introDiv = document.getElementById("risk-intro");
    const quizDiv = document.getElementById("risk-quiz");
    const resultDiv = document.getElementById("risk-result");
    const restartBtn = document.getElementById("restart-quiz-btn");
    const applyCta = document.getElementById("apply-profile-cta");

    if (!startBtn) return;

    startBtn.addEventListener("click", () => {
        introDiv.classList.add("hidden");
        quizDiv.classList.remove("hidden");
        quizCurrentStep = 0;
        quizScores = [];
        showQuestion();
    });

    restartBtn.addEventListener("click", () => {
        resultDiv.classList.add("hidden");
        quizDiv.classList.remove("hidden");
        quizCurrentStep = 0;
        quizScores = [];
        showQuestion();
    });

    applyCta.addEventListener("click", () => {
        const recommendedPlan = document.getElementById("recommended-plan-name").innerText;
        const selectPlanDropdown = document.getElementById("form-plan");
        const formMessage = document.getElementById("form-message");
        const userProfileType = document.getElementById("user-profile-type").innerText;

        if (selectPlanDropdown) {
            selectPlanDropdown.value = recommendedPlan;
        }

        if (formMessage) {
            formMessage.value = `Risk Profile Assessment Result: ${userProfileType}. I am interested in subscribing to this strategy based on my score. Please schedule a portfolio onboarding suitability call.`;
        }

        const contactSection = document.getElementById("contact");
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: "smooth" });
        }

        showToast(`Risk profile auto-filled into form! (${recommendedPlan})`, "success");
    });
}

function showQuestion() {
    const questionContainer = document.getElementById("quiz-question-container");
    const progress = document.getElementById("quiz-progress");
    const counter = document.getElementById("quiz-step-counter");

    if (!questionContainer) return;

    const currentQuestion = QUIZ_QUESTIONS[quizCurrentStep];
    const progressPct = ((quizCurrentStep + 1) / QUIZ_QUESTIONS.length) * 100;
    
    progress.style.width = `${progressPct}%`;
    counter.innerText = `Question ${quizCurrentStep + 1} of ${QUIZ_QUESTIONS.length}`;

    let optionsHtml = currentQuestion.options.map((opt, index) => {
        return `<button class="quiz-option-btn" data-weight="${opt.weight}">${opt.text}</button>`;
    }).join("");

    questionContainer.innerHTML = `
        <h4>${currentQuestion.question}</h4>
        <div class="quiz-options-list">
            ${optionsHtml}
        </div>
    `;

    const optionButtons = questionContainer.querySelectorAll(".quiz-option-btn");
    optionButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const weight = parseInt(btn.getAttribute("data-weight"));
            quizScores.push(weight);
            
            if (quizCurrentStep < QUIZ_QUESTIONS.length - 1) {
                quizCurrentStep++;
                showQuestion();
            } else {
                calculateRiskResult();
            }
        });
    });
}

function calculateRiskResult() {
    const quizDiv = document.getElementById("risk-quiz");
    const resultDiv = document.getElementById("risk-result");
    const profileTypeLabel = document.getElementById("user-profile-type");
    const profileDesc = document.getElementById("user-profile-desc");
    const planNameLabel = document.getElementById("recommended-plan-name");
    const planDesc = document.getElementById("recommended-plan-desc");

    const totalScore = quizScores.reduce((sum, score) => sum + score, 0);

    quizDiv.classList.add("hidden");
    resultDiv.classList.remove("hidden");

    // Total score ranges from 4 to 12
    if (totalScore <= 6) {
        profileTypeLabel.innerText = "Conservative Asset Builder";
        profileDesc.innerText = "You focus primarily on preservation of capital, seeking inflation protection with very minimal volatility. You prefer dynamic allocation models dividing assets between bluechip stocks, debt funds, and hedge gold.";
        planNameLabel.innerText = "Dynamic Asset Allocation";
        planDesc.innerText = "Multi-asset strategy shifting allocations dynamically between equity, debt funds, and gold. Very stable and low risk.";
    } else if (totalScore <= 10) {
        profileTypeLabel.innerText = "Balanced Growth Investor";
        profileDesc.innerText = "You seek compound long-term growth and are comfortable accepting moderate market cycles. You prefer established compounders and structural leaders with robust balance sheets.";
        planNameLabel.innerText = "Compounding Alpha Portfolio";
        planDesc.innerText = "A collection of 12-15 long-term compounding stocks and market leaders. Very low churn with strict capital preservation focus.";
    } else {
        profileTypeLabel.innerText = "Tactical Growth Opportunist";
        profileDesc.innerText = "You seek high long-term capital compounding and have a deep capacity to withstand volatility cycles. You prefer tactical midcap growth stocks and sector rotations.";
        planNameLabel.innerText = "Tactical Growth Strategy";
        planDesc.innerText = "A high-conviction growth strategy focusing on capturing strong sector tailwinds and momentum setups with monthly adjustments.";
    }
}

/* 6. FORM VALIDATORS */
function setupContactForm() {
    const form = document.getElementById("lead-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Clear previous error styles
        const inputs = form.querySelectorAll("input, select, textarea");
        inputs.forEach(input => {
            const grp = input.closest(".form-group");
            if (grp) grp.classList.remove("invalid");
        });
        document.getElementById("error-consent").style.display = "none";

        let isValid = true;

        // Name Validation
        const nameField = document.getElementById("form-name");
        if (nameField.value.trim().length < 3) {
            nameField.closest(".form-group").classList.add("invalid");
            isValid = false;
        }

        // Email Validation
        const emailField = document.getElementById("form-email");
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value.trim())) {
            emailField.closest(".form-group").classList.add("invalid");
            isValid = false;
        }

        // Phone Validation
        const phoneField = document.getElementById("form-phone");
        const phoneRegex = /^[6-9]\d{9}$/; // Indian 10-digit mobile
        if (!phoneRegex.test(phoneField.value.trim())) {
            phoneField.closest(".form-group").classList.add("invalid");
            isValid = false;
        }

        // Strategy Select Validation
        const planField = document.getElementById("form-plan");
        if (planField.value === "") {
            planField.closest(".form-group").classList.add("invalid");
            isValid = false;
        }

        // Consent Checkbox
        const consentCheckbox = document.getElementById("form-consent-disclaimer");
        if (!consentCheckbox.checked) {
            document.getElementById("error-consent").style.display = "block";
            isValid = false;
        }

        if (!isValid) {
            showToast("Please fix the validation errors before submitting.", "danger");
            return;
        }

        // Simulated Submission Progress
        const submitBtn = document.getElementById("form-submit-btn");
        const originalText = submitBtn.innerHTML;
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18" class="animate-spin" style="margin-right:8px; display:inline;">
                <circle cx="12" cy="12" r="10" opacity="0.25"/>
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
            <span>Logging Suitability Check...</span>
        `;

        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;

            const clientName = nameField.value.trim();
            const selectedPlan = planField.value;
            showToast(`Thank you ${clientName}! Your interest in '${selectedPlan}' has been logged. Our advisory desk will contact you shortly.`, "success");

            form.reset();
        }, 1500);
    });
}

/* 7. TOAST FEEDBACKS */
function showToast(message, type = "primary") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type === 'success' ? 'toast-success' : type === 'danger' ? 'toast-danger' : ''}`;
    
    toast.innerHTML = `
        <div class="toast-content">${message}</div>
        <button class="toast-close-btn">&times;</button>
    `;

    container.appendChild(toast);

    toast.querySelector(".toast-close-btn").addEventListener("click", () => {
        toast.remove();
    });

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(10px)";
        toast.style.transition = "all 0.3s ease";
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4500);
}

/* 8. DYNAMIC ANCILLARIES */
function animateMetricsCounters() {
    const counters = document.querySelectorAll(".metric-number");
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const targetText = counter.innerText;
                
                if (!counter.classList.contains("counted")) {
                    counter.classList.add("counted");
                    const targetVal = parseFloat(counter.getAttribute("data-target"));
                    let current = 0;
                    const duration = 1200; // ms
                    const increment = targetVal / (duration / 16);

                    const updateCount = () => {
                        current += increment;
                        if (current >= targetVal) {
                            counter.innerText = targetText; 
                        } else {
                            if (targetText.includes("₹")) {
                                counter.innerText = `₹${Math.round(current)}Cr+`;
                            } else if (targetText.includes(",")) {
                                counter.innerText = `${Math.floor(current).toLocaleString('en-IN')}+`;
                            } else if (targetText.includes("%")) {
                                counter.innerText = `${Math.round(current)}%`;
                            } else {
                                counter.innerText = `${Math.round(current)}+`;
                            }
                            requestAnimationFrame(updateCount);
                        }
                    };
                    requestAnimationFrame(updateCount);
                }
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function updateLiveWidgetDate() {
    const label = document.getElementById("live-time");
    if (!label) return;

    const date = new Date();
    label.innerText = `${date.getFullYear()}`;
}
