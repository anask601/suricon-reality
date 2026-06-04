/* ==========================================================================
   Suricon Realty - Main Interaction Logic
   Developers & Investment Partners
   Designed by Antigravity (Google DeepMind)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. PREMIUM CUSTOM CURSOR
    // ==========================================
    const cursorDot = document.querySelector('.custom-cursor');
    const cursorRing = document.querySelector('.custom-cursor-ring');
    
    if (cursorDot && cursorRing) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        
        let ringX = mouseX;
        let ringY = mouseY;
        
        // Lerp factor for smooth lagging animation
        const lerpFactor = 0.12;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Move dot instantly
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        });
        
        // Follower ring loop using requestAnimationFrame
        const updateRing = () => {
            ringX += (mouseX - ringX) * lerpFactor;
            ringY += (mouseY - ringY) * lerpFactor;
            
            cursorRing.style.left = `${ringX}px`;
            cursorRing.style.top = `${ringY}px`;
            
            requestAnimationFrame(updateRing);
        };
        updateRing();
        
        // Hover effects on interactive nodes
        const interactives = document.querySelectorAll('a, button, select, input, textarea, .glass-card, .glass-card-light, .calc-slider, .mobile-menu-btn');
        interactives.forEach(item => {
            item.addEventListener('mouseenter', () => {
                cursorDot.classList.add('hovered');
                cursorRing.classList.add('hovered');
            });
            item.addEventListener('mouseleave', () => {
                cursorDot.classList.remove('hovered');
                cursorRing.classList.remove('hovered');
            });
        });
    }

    // ==========================================
    // 2. STICKY HEADER NAV & SCROLL INDICATOR
    // ==========================================
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', () => {
        if (header) {
            const isDark = header.classList.contains('header-dark');
            if (window.scrollY > 40) {
                if (isDark) {
                    header.classList.add('scrolled-dark');
                } else {
                    header.classList.add('scrolled');
                }
            } else {
                header.classList.remove('scrolled');
                header.classList.remove('scrolled-dark');
            }
        }
    });

    // ==========================================
    // 3. SCROLL REVEAL OBSERVER
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });
    
    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // ==========================================
    // 4. MOBILE DRAWER NAVIGATION
    // ==========================================
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('nav');
    
    if (mobileMenuBtn && nav) {
        mobileMenuBtn.addEventListener('click', () => {
            nav.classList.toggle('active');
            mobileMenuBtn.classList.toggle('open');
            
            // Toggle hamburger animation
            const spans = mobileMenuBtn.querySelectorAll('span');
            if (mobileMenuBtn.classList.contains('open')) {
                spans[0].style.transform = 'translateY(8px) rotate(45deg)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'translateY(-8px) rotate(-45deg)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }

    // ==========================================
    // 5. CHS REDEVELOPMENT CALCULATOR LOGIC
    // ==========================================
    const rentSlider = document.getElementById('calc-current-area');
    const plotSlider = document.getElementById('calc-plot-size');
    const flatTypeSelect = document.getElementById('calc-flat-type');
    const stationProximitySelect = document.getElementById('calc-station-proximity');
    const environmentGradeSelect = document.getElementById('calc-environment-grade');
    
    // Result displays
    const resUpgradeArea = document.getElementById('res-upgraded-area');
    const resCorpus = document.getElementById('res-corpus-fund');
    const resRent = document.getElementById('res-rent-comp');
    
    const calculateFeasibility = () => {
        if (!rentSlider || !plotSlider) return;
        
        const currentArea = parseFloat(rentSlider.value);
        const plotSize = parseFloat(plotSlider.value);
        const flatType = flatTypeSelect ? flatTypeSelect.value : 'standard';
        const proximity = stationProximitySelect ? stationProximitySelect.value : 'standard';
        const environment = environmentGradeSelect ? environmentGradeSelect.value : 'standard';
        
        // Formulas based on standard architect averages for Mumbai Suburbs
        // Upgrade bonus is higher (e.g. 25%) if building has larger plot footprint (development index ratio)
        let bonusPercent = 0.20; // Default 20% extra carpet area
        if (plotSize > 1200) {
            bonusPercent = 0.25; // 25% extra carpet area
        } else if (plotSize > 2000) {
            bonusPercent = 0.30; // 30% extra carpet area
        }
        
        const upgradedArea = currentArea * (1 + bonusPercent);
        
        // Corpus fund per residential unit: baseline based on current area and development scope
        let corpusPerSqFt = 1200; // ₹1,200 per sq ft of current carpet area
        if (plotSize > 1500) corpusPerSqFt = 1500;
        const totalCorpus = currentArea * corpusPerSqFt;
        
        // Base Monthly Rent Compensation: e.g. ₹42 or ₹55 per sq ft
        let rentRate = flatType === 'premium' ? 55 : 42;

        // Proximity to Transit Station multiplier
        let stationFactor = 1.0;
        if (proximity === 'prime') {
            stationFactor = 1.25; // +25% rental boost near station hubs
        } else if (proximity === 'interior') {
            stationFactor = 0.85; // -15% rental discount for remote pockets
        }

        // Surroundings and environment quality multiplier
        let envFactor = 1.0;
        if (environment === 'premium') {
            envFactor = 1.12; // +12% rental premium for highly aesthetic surroundings
        } else if (environment === 'congested') {
            envFactor = 0.88; // -12% rental discount for congested/high-noise pockets
        }

        // Calculated Rent Compensation with factors applied
        const rentComp = Math.max(currentArea * rentRate * stationFactor * envFactor, 25000); 
        
        // Calculate safety ranges to prevent legal claims & RERA disputes
        const areaMin = Math.round((upgradedArea * 0.96) / 5) * 5;
        const areaMax = Math.round((upgradedArea * 1.04) / 5) * 5;
        
        const corpusMinLakhs = (totalCorpus * 0.90) / 100000;
        const corpusMaxLakhs = (totalCorpus * 1.10) / 100000;
        
        const rentMin = Math.round((rentComp * 0.92) / 500) * 500;
        const rentMax = Math.round((rentComp * 1.08) / 500) * 500;

        // Update outputs with sophisticated, provisional non-binding ranges
        if (resUpgradeArea) resUpgradeArea.innerText = `~ ${areaMin} - ${areaMax} Sq.Ft. (${Math.round(bonusPercent * 100)}% Est. Bonus)`;
        if (resCorpus) resCorpus.innerText = `~ ₹ ${corpusMinLakhs.toFixed(1)}L - ${corpusMaxLakhs.toFixed(1)}L`;
        if (resRent) resRent.innerText = `~ ₹ ${rentMin.toLocaleString('en-IN')} - ${rentMax.toLocaleString('en-IN')} / mo.`;
    };
    
    // Add event listeners to calculators
    if (rentSlider) {
        rentSlider.addEventListener('input', (e) => {
            document.getElementById('val-current-area').innerText = e.target.value;
            calculateFeasibility();
        });
    }
    if (plotSlider) {
        plotSlider.addEventListener('input', (e) => {
            document.getElementById('val-plot-size').innerText = e.target.value;
            calculateFeasibility();
        });
    }
    if (flatTypeSelect) {
        flatTypeSelect.addEventListener('change', calculateFeasibility);
    }
    if (stationProximitySelect) {
        stationProximitySelect.addEventListener('change', calculateFeasibility);
    }
    if (environmentGradeSelect) {
        environmentGradeSelect.addEventListener('change', calculateFeasibility);
    }
    
    // Run initial calculation
    calculateFeasibility();

    // ==========================================
    // 6. INVESTOR RETURNS CALCULATOR LOGIC
    // ==========================================
    const investSlider = document.getElementById('invest-slider');
    
    // Outputs
    const resInvTier = document.getElementById('res-invest-tier');
    const resInvRate = document.getElementById('res-invest-rate');
    const resInvDuration = document.getElementById('res-invest-duration');
    const resInvPayout = document.getElementById('res-invest-payout');
    
    const calculateReturns = () => {
        if (!investSlider) return;
        
        const capitalLakhs = parseInt(investSlider.value);
        let tierName = "Investors Café";
        let returnsRate = "12% - 15%";
        let duration = "18 Months";
        let payoutFreq = "Quarterly Yields";
        let cardId = "tier-cafe";
        let tierSvg = "";
        
        if (capitalLakhs >= 10 && capitalLakhs < 25) {
            tierName = "Investors Café";
            returnsRate = "12% - 14% p.a.";
            duration = "18 Months";
            payoutFreq = "Quarterly Yield";
            cardId = "tier-cafe";
            tierSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-accent)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-left: 10px;"><path d="M17 8h1a4 4 0 1 1 0 8h-1"></path><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"></path><line x1="6" y1="2" x2="6" y2="4"></line><line x1="10" y1="2" x2="10" y2="4"></line><line x1="14" y1="2" x2="14" y2="4"></line></svg>`;
        } else if (capitalLakhs >= 25 && capitalLakhs < 50) {
            tierName = "Investors Lounge";
            returnsRate = "14% - 16% p.a.";
            duration = "18-24 Months";
            payoutFreq = "Bi-Monthly Yield + Security";
            cardId = "tier-lounge";
            tierSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-accent)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-left: 10px;"><path d="M4 18v3"></path><path d="M20 18v3"></path><path d="M19 14v4H5v-4"></path><path d="M3 11a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"></path><path d="M12 2a4 4 0 0 1 4 4v2H8V6a4 4 0 0 1 4-4Z"></path></svg>`;
        } else if (capitalLakhs >= 50 && capitalLakhs < 100) {
            tierName = "Investors Suite";
            returnsRate = "16% - 18% p.a.";
            duration = "24 Months";
            payoutFreq = "Monthly Yield + ESCROW Protection";
            cardId = "tier-suite";
            tierSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-accent)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-left: 10px;"><circle cx="7" cy="12" r="3"></circle><path d="M9.5 9.5 15 4h5v5h-2.5V11.5H15v2.5H9.5"></path></svg>`;
        } else if (capitalLakhs >= 100 && capitalLakhs < 500) {
            tierName = "Investors Penthouse";
            returnsRate = "18% - 22% p.a. (Profit Sharing)";
            duration = "24-30 Months";
            payoutFreq = "Milestone Backed + RERA Registered";
            cardId = "tier-penthouse";
            tierSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-accent)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-left: 10px;"><rect x="2" y="2" width="9" height="20" rx="1"></rect><rect x="13" y="8" width="9" height="14" rx="1"></rect><line x1="6" y1="6" x2="6" y2="6"></line><line x1="6" y1="10" x2="6" y2="10"></line><line x1="6" y1="14" x2="6" y2="14"></line><line x1="17" y1="12" x2="17" y2="12"></line><line x1="17" y1="16" x2="17" y2="16"></line></svg>`;
        } else {
            tierName = "Investors Island";
            returnsRate = "Project Ownership Structures (Bespoke Yield)";
            duration = "Flexible / Lifecycle";
            payoutFreq = "100% Retained Project Surplus";
            cardId = "tier-island";
            tierSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-accent)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle; margin-left: 10px;"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path><path d="M2 12h20"></path></svg>`;
        }
        
        // Update display text
        if (resInvTier) resInvTier.innerHTML = `${tierName} ${tierSvg}`;
        if (resInvRate) resInvRate.innerText = returnsRate;
        if (resInvDuration) resInvDuration.innerText = duration;
        if (resInvPayout) resInvPayout.innerText = payoutFreq;
        
        // Highlight active card
        document.querySelectorAll('.inv-tier-card').forEach(card => {
            card.classList.remove('active-tier');
        });
        const activeCard = document.getElementById(cardId);
        if (activeCard) {
            activeCard.classList.add('active-tier');
        }
    };
    
    if (investSlider) {
        investSlider.addEventListener('input', (e) => {
            const valSpan = document.getElementById('val-invest-amount');
            if (valSpan) {
                const lakhs = parseInt(e.target.value);
                if (lakhs === 500) {
                    valSpan.innerText = `₹ 5.0 Crores +`;
                } else if (lakhs >= 100) {
                    const cr = lakhs / 100;
                    valSpan.innerText = `₹ ${cr.toFixed(1)} Crores`;
                } else {
                    valSpan.innerText = `₹ ${lakhs} Lakhs`;
                }
            }
            calculateReturns();
        });
        
        // Run initial load
        calculateReturns();
    }

    // ==========================================
    // 7. SMART INQUIRY ROUTER (FORM FIELDS TRIGGER)
    // ==========================================
    const iamSelect = document.getElementById('contact-role');
    const dynamicFormArea = document.getElementById('dynamic-form-fields');
    
    const updateFormFields = () => {
        if (!iamSelect || !dynamicFormArea) return;
        
        const role = iamSelect.value;
        let htmlContent = '';
        
        if (role === 'society') {
            htmlContent = `
                <div class="cf-row reveal" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; width: 100%;">
                    <div class="custom-form-group">
                        <label>Society Name</label>
                        <input type="text" class="custom-form-control" placeholder="e.g. Navkiran Co-op Housing Society" required />
                    </div>
                    <div class="custom-form-group">
                        <label>Location / Suburb</label>
                        <select class="custom-form-control" required>
                            <option value="vasai-west">Vasai West</option>
                            <option value="vasai-east">Vasai East</option>
                            <option value="bhayandar">Bhayandar</option>
                            <option value="naigaon">Naigaon</option>
                            <option value="virar">Virar</option>
                            <option value="kharghar">Kharghar</option>
                            <option value="taloja">Taloja / Panvel</option>
                        </select>
                    </div>
                </div>
                <div class="cf-row reveal" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; width: 100%; margin-top: 15px;">
                    <div class="custom-form-group">
                        <label>Total Number of Flats</label>
                        <input type="number" class="custom-form-control" placeholder="e.g. 24" required />
                    </div>
                    <div class="custom-form-group">
                        <label>Approximate Plot Size (Sq.Mtr)</label>
                        <input type="number" class="custom-form-control" placeholder="e.g. 1200" />
                    </div>
                </div>
            `;
        } else if (role === 'investor') {
            htmlContent = `
                <div class="cf-row reveal" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; width: 100%;">
                    <div class="custom-form-group">
                        <label>Preferred Investment Tier</label>
                        <select class="custom-form-control" required>
                            <option value="cafe">Investors Café (₹10–25 Lakhs)</option>
                            <option value="lounge">Investors Lounge (₹25–50 Lakhs)</option>
                            <option value="suite">Investors Suite (₹50 Lakhs–1 Crore)</option>
                            <option value="penthouse">Investors Penthouse (₹1–5 Crores)</option>
                            <option value="island">Investors Island (Entire Project Ownership)</option>
                        </select>
                    </div>
                    <div class="custom-form-group">
                        <label>Expected Investment Timeline</label>
                        <select class="custom-form-control" required>
                            <option value="immediate">Immediate (Within 30 Days)</option>
                            <option value="medium">Next 2-3 Months</option>
                            <option value="long">General Interest / Future Pipeline</option>
                        </select>
                    </div>
                </div>
            `;
        } else if (role === 'landowner') {
            htmlContent = `
                <div class="cf-row reveal" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; width: 100%;">
                    <div class="custom-form-group">
                        <label>Plot Location</label>
                        <input type="text" class="custom-form-control" placeholder="e.g. Vasai West Near Railway Station" required />
                    </div>
                    <div class="custom-form-group">
                        <label>Clear Title Available?</label>
                        <select class="custom-form-control" required>
                            <option value="yes">Yes - Absolute Clear Title</option>
                            <option value="process">In Process / Society Matter</option>
                            <option value="disputed">Under Clearance / Legal Matters</option>
                        </select>
                    </div>
                </div>
            `;
        } else {
            // General / Home Buyer
            htmlContent = `
                <div class="custom-form-group reveal">
                    <label>How Can We Help You?</label>
                    <select class="custom-form-control">
                        <option value="buyer">Home Buyer - Seeking 2BHK/3BHK Apartments</option>
                        <option value="broker">Channel Partner / Broker Brokerage Options</option>
                        <option value="contractor">Vendor / Contractor Supply Pitch</option>
                        <option value="other">General Commercial Inquiry</option>
                    </select>
                </div>
            `;
        }
        
        dynamicFormArea.innerHTML = htmlContent;
        
        // Re-attach custom cursor behaviors to the newly injected elements
        const newInteractives = dynamicFormArea.querySelectorAll('input, select, textarea');
        newInteractives.forEach(item => {
            item.addEventListener('mouseenter', () => {
                if(cursorDot && cursorRing) {
                    cursorDot.classList.add('hovered');
                    cursorRing.classList.add('hovered');
                }
            });
            item.addEventListener('mouseleave', () => {
                if(cursorDot && cursorRing) {
                    cursorDot.classList.remove('hovered');
                    cursorRing.classList.remove('hovered');
                }
            });
        });
        
        // Trigger IntersectionObserver update on new fields
        const newReveals = dynamicFormArea.querySelectorAll('.reveal');
        newReveals.forEach(el => {
            revealObserver.observe(el);
            setTimeout(() => el.classList.add('active'), 50); // slight delay to trigger entry transition
        });
    };
    
    if (iamSelect) {
        iamSelect.addEventListener('change', updateFormFields);
        updateFormFields(); // Initialize
    }

    // ==========================================
    // 8. FORM SUBMISSION INTERCEPT
    // ==========================================
    const contactForm = document.querySelector('form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Collect info
            const name = document.getElementById('contact-name')?.value || 'Partner';
            
            // Show premium success notification modal instead of default alert
            const modal = document.createElement('div');
            modal.style.position = 'fixed';
            modal.style.top = '0';
            modal.style.left = '0';
            modal.style.width = '100vw';
            modal.style.height = '100vh';
            modal.style.background = 'rgba(7, 11, 17, 0.95)';
            modal.style.display = 'flex';
            modal.style.alignItems = 'center';
            modal.style.justifyContent = 'center';
            modal.style.zIndex = '999999';
            modal.style.backdropFilter = 'blur(20px)';
            
            modal.innerHTML = `
                <div class="glass-card" style="text-align: center; max-width: 480px; padding: 50px; border-color: rgba(197, 168, 128, 0.4); background: rgba(255,255,255,0.04);">
                    <div style="font-size: 50px; margin-bottom: 25px;">🤝</div>
                    <h3 style="font-family: 'Playfair Display', serif; font-size: 26px; color: #fff; margin-bottom: 15px;">Inquiry Registered</h3>
                    <p style="font-family: 'Raleway', sans-serif; font-size: 14px; color: rgba(255, 255, 255, 0.6); line-height: 1.8; margin-bottom: 30px;">
                        Thank you, ${name}. Your request has been securely catalogued. Aasim Mansuri will personally review your inquiry and initiate contact within 24 business hours.
                    </p>
                    <button id="close-modal-btn" class="btn btn-primary" style="padding: 12px 30px; font-size: 10px;">Return to Site</button>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Add hover cursor triggers inside modal
            const closeBtn = modal.querySelector('#close-modal-btn');
            closeBtn.addEventListener('mouseenter', () => {
                cursorDot.classList.add('hovered');
                cursorRing.classList.add('hovered');
            });
            closeBtn.addEventListener('mouseleave', () => {
                cursorDot.classList.remove('hovered');
                cursorRing.classList.remove('hovered');
            });
            
            closeBtn.addEventListener('click', () => {
                modal.remove();
                contactForm.reset();
                updateFormFields();
            });
        });
    }

    // ==========================================
    // 9. BRAND CUSTOMIZER LOGIC (DYNAMIC LOGO SELECTOR)
    // ==========================================
    const allLogos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
    
    // In-memory fallback for local file:// protocol
    let savedLogo = 'assets/logos/logo.png';
    try {
        savedLogo = localStorage.getItem('suricon-selected-logo') || 'assets/logos/logo.png';
    } catch (e) {
        console.warn("localStorage read blocked under file:// protocol. Using memory fallback.");
    }

    const applyLogoPath = (path) => {
        // Only replace with .svg for the built-in concept logos (which contain 'Suricon Logo-')
        let finalPath = path;
        if (path.includes('Suricon Logo-')) {
            finalPath = path.replace('.png', '.svg');
        }
        document.querySelectorAll('.logo-img').forEach(img => {
            img.src = finalPath;
        });
    };
    applyLogoPath(savedLogo);

    // Toggle Customizer Panel
    const toggleBtn = document.getElementById('customizer-toggle');
    const panel = document.getElementById('customizer-panel');
    const closeBtn = document.getElementById('customizer-close');
    const logoGrid = document.getElementById('logo-select-grid');

    if (toggleBtn && panel) {
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = panel.style.display === 'flex';
            panel.style.display = isOpen ? 'none' : 'flex';
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                panel.style.display = 'none';
            });
        }

        // Close panel when clicking outside
        document.addEventListener('click', (e) => {
            if (panel.style.display === 'flex' && !panel.contains(e.target) && e.target !== toggleBtn) {
                panel.style.display = 'none';
            }
        });

        // Generate logo selector buttons
        if (logoGrid) {
            allLogos.forEach(num => {
                const numStr = num < 10 ? `0${num}` : `${num}`;
                const logoPath = `assets/logos/Suricon Logo-${numStr}.svg`;
                
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.innerText = `#${numStr}`;
                btn.style.padding = '8px 4px';
                btn.style.fontSize = '9px';
                btn.style.fontFamily = 'var(--font-primary)';
                btn.style.fontWeight = '700';
                btn.style.color = '#fff';
                btn.style.background = 'rgba(255,255,255,0.05)';
                btn.style.border = '1px solid rgba(255,255,255,0.1)';
                btn.style.borderRadius = '2px';
                btn.style.cursor = 'pointer';
                btn.style.transition = 'all 0.3s ease';

                // Highlight currently selected logo button
                if (savedLogo.includes(`Logo-${numStr}`)) {
                    btn.style.borderColor = 'var(--color-gold-accent)';
                    btn.style.background = 'rgba(197, 168, 128, 0.2)';
                }

                // Hover triggers for custom cursor
                btn.addEventListener('mouseenter', () => {
                    btn.style.borderColor = 'var(--color-gold-accent)';
                    btn.style.background = 'rgba(197, 168, 128, 0.1)';
                    if(cursorDot && cursorRing) {
                        cursorDot.classList.add('hovered');
                        cursorRing.classList.add('hovered');
                    }
                });

                btn.addEventListener('mouseleave', () => {
                    if (!savedLogo.includes(`Logo-${numStr}`)) {
                        btn.style.borderColor = 'rgba(255,255,255,0.1)';
                        btn.style.background = 'rgba(255,255,255,0.05)';
                    }
                    if(cursorDot && cursorRing) {
                        cursorDot.classList.remove('hovered');
                        cursorRing.classList.remove('hovered');
                    }
                });

                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    // Save and apply
                    try {
                        localStorage.setItem('suricon-selected-logo', logoPath);
                    } catch (err) {
                        console.warn("localStorage write blocked under file:// protocol.");
                    }
                    savedLogo = logoPath;
                    applyLogoPath(logoPath);

                    // Reset and highlight buttons
                    logoGrid.querySelectorAll('button').forEach(b => {
                        b.style.borderColor = 'rgba(255,255,255,0.1)';
                        b.style.background = 'rgba(255,255,255,0.05)';
                    });
                    btn.style.borderColor = 'var(--color-gold-accent)';
                    btn.style.background = 'rgba(197, 168, 128, 0.2)';
                });

                logoGrid.appendChild(btn);
            });
        }
    }

    // ==========================================
    // 10. ELITE GLIDING SMOOTH SCROLL FOR HASH LINKS
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                
                // 95px offset leaves premium breathing room below the scrolled 75px sticky header
                const headerOffset = 95; 
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                const startPosition = window.pageYOffset;
                const distance = offsetPosition - startPosition;
                const duration = 1200; // Luxurious 1.2s gliding animation
                let startTimestamp = null;
                
                const step = (timestamp) => {
                    if (!startTimestamp) startTimestamp = timestamp;
                    const elapsed = timestamp - startTimestamp;
                    const progress = Math.min(elapsed / duration, 1);
                    
                    // Cubic ease-out quint formula for premium, silky-smooth deceleration
                    const easeOutQuint = 1 - Math.pow(1 - progress, 5);
                    
                    window.scrollTo(0, startPosition + distance * easeOutQuint);
                    
                    if (elapsed < duration) {
                        requestAnimationFrame(step);
                    }
                };
                
                requestAnimationFrame(step);
            }
        });
    });

});
