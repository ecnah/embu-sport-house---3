/**
 * Embu Sports House - Global Sidebar Filter Engine
 * Activates left-side navigation filtering for .min-grid cards.
 */

document.addEventListener("DOMContentLoaded", () => {
    const grid = document.querySelector('.min-grid');
    if (!grid) return;
    
    const cards = Array.from(document.querySelectorAll('.min-card'));
    if (!cards.length) return;

    // --- State ---
    const filterState = {
        gender: 'unisex',
        minPrice: 0,
        maxPrice: Infinity,
        color: null
    };

    // --- Initialization: Pre-seed mock data tags if missing ---
    cards.forEach(card => {
        // Parse actual price from text
        const priceText = card.querySelector('.min-card-price').innerText;
        const priceVal = parseInt(priceText.replace(/[^0-9]/g, ''), 10) || 0;
        card.setAttribute('data-price', priceVal);

        // Mock Gender
        if (!card.hasAttribute('data-gender')) {
            const r = Math.random();
            const g = r < 0.33 ? 'men' : (r < 0.66 ? 'women' : 'unisex');
            card.setAttribute('data-gender', g);
        }

        // Mock Color (based on standard CSS named colors we use)
        if (!card.hasAttribute('data-color')) {
            const colors = ['#000', '#fff', '#e11d48', '#2563eb', '#16a34a', '#f59e0b', '#db2777', '#f97316'];
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            card.setAttribute('data-color', randomColor);
        }
    });

    // --- Core Filter Engine ---
    function applyFilters() {
        let visibleCount = 0;
        
        cards.forEach(card => {
            const cGender = card.getAttribute('data-gender');
            const cPrice = parseInt(card.getAttribute('data-price'), 10);
            const cColor = card.getAttribute('data-color');
            
            let show = true;

            // Gender Filter
            if (filterState.gender && filterState.gender !== 'unisex') {
                if (cGender !== filterState.gender && cGender !== 'unisex') {
                    show = false;
                }
            }

            // Price Filter
            if (cPrice < filterState.minPrice || cPrice > filterState.maxPrice) {
                show = false;
            }

            // Color Filter
            if (filterState.color && cColor !== filterState.color) {
                show = false;
            }

            // Apply Display
            if (show) {
                card.style.display = 'block';
                // Add a small retrigger animation
                card.style.animation = 'none';
                card.offsetHeight; // trigger reflow
                card.style.animation = 'fadeUp 0.3s ease-out forwards';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });
        
        // Update product count in sidebar
        const countHeader = document.querySelector('.min-sidebar-top');
        if (countHeader) {
            countHeader.innerHTML = `PRODUCTS: ${visibleCount}`;
        }
    }

    // --- UI Interactions ---

    // 1. Accordion Toggles
    document.querySelectorAll('.min-acc-header').forEach(header => {
        header.style.cursor = 'pointer';
        header.addEventListener('click', () => {
            const icon = header.querySelector('i');
            const body = header.nextElementSibling;
            
            // Check if it's an accordion body (some headers have direct ul or grid next)
            if (body && (body.classList.contains('min-acc-body') || body.tagName === 'UL' || body.style.display === 'grid' || body.classList.contains('min-radio-list'))) {
                const isHidden = window.getComputedStyle(body).display === 'none';
                if (isHidden) {
                    body.style.display = 'block';
                    if (icon) { icon.classList.remove('fa-plus'); icon.classList.add('fa-minus'); }
                } else {
                    body.style.display = 'none';
                    if (icon) { icon.classList.remove('fa-minus'); icon.classList.add('fa-plus'); }
                }
            }
        });
    });

    // 2. Clear Filters Button
    const clearBtn = document.querySelector('.min-clear-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            window.location.reload(); // Hard reset
        });
    }

    // 3. Gender List
    const genderHeaders = document.querySelectorAll('.min-acc-header');
    let genderUl = null;
    genderHeaders.forEach(h => {
        if(h.innerText.includes('Gender')) {
            genderUl = h.nextElementSibling;
            if(!genderUl || genderUl.tagName !== 'UL') {
                genderUl = h.nextElementSibling.querySelector('ul.min-radio-list');
            }
        }
    });

    if (genderUl) {
        const lis = genderUl.querySelectorAll('li');
        lis.forEach(li => {
            li.style.cursor = 'pointer';
            li.addEventListener('click', () => {
                lis.forEach(el => el.classList.remove('active'));
                li.classList.add('active');
                
                const text = li.innerText.toLowerCase().trim();
                filterState.gender = text;
                applyFilters();
            });
        });
    }

    // 4. Price Inputs
    const priceApplyBtn = document.querySelector('.min-apply-btn');
    const priceInputs = document.querySelectorAll('.min-price-inputs input');
    if (priceApplyBtn && priceInputs.length >= 2) {
        priceApplyBtn.addEventListener('click', () => {
            const minV = parseInt(priceInputs[0].value, 10);
            const maxV = parseInt(priceInputs[1].value, 10);
            
            filterState.minPrice = isNaN(minV) ? 0 : minV;
            filterState.maxPrice = isNaN(maxV) ? Infinity : maxV;
            
            applyFilters();
        });
    }

    // 5. Color Swatches
    const colorHeader = Array.from(document.querySelectorAll('.min-acc-header')).find(h => h.innerText.includes('Color'));
    if (colorHeader) {
        const colorGrid = colorHeader.nextElementSibling;
        if (colorGrid) {
            const swatches = colorGrid.querySelectorAll('div');
            swatches.forEach(swatch => {
                swatch.style.cursor = 'pointer';
                swatch.style.transition = 'transform 0.2s';
                
                swatch.addEventListener('click', () => {
                    // Reset others
                    swatches.forEach(s => {
                        s.style.transform = 'scale(1)';
                        s.style.outline = 'none';
                    });
                    
                    // Set active
                    swatch.style.transform = 'scale(1.2)';
                    swatch.style.outline = '2px solid #0f172a';
                    swatch.style.outlineOffset = '2px';
                    
                    // extract color
                    const chosenColor = swatch.style.background || swatch.style.backgroundColor;
                    filterState.color = chosenColor.replace(/ /g, '');
                    applyFilters();
                });
            });
        }
    }
});
